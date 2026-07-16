'use client';

import { useCallback, useMemo, useState } from 'react';

type Key = string | number;

/**
 * Multi-row selection (TZ: «Выбор нескольких строк»).
 *
 * Selection is local state, not URL state: it is a transient intent about *these* rows, and a
 * URL carrying 40 ids would be unshareable noise. It deliberately survives paging — a
 * moderator selecting rows across two pages expects both.
 *
 * Each selected row is retained *as an object*, keyed by its id, rather than as a bare id. A set
 * of ids can only ever be resolved back against the page currently in hand, so "export the eight
 * rows I ticked" would quietly hand back only the ones still on screen — the count would say
 * eight and the file would hold three. Keeping the row at the moment it is ticked is what makes
 * the promise in the paragraph above actually true.
 */
export function useTableSelection<T>(rows: T[], keyOf: (row: T) => Key) {
    const [selected, setSelected] = useState<Map<Key, T>>(new Map());

    const toggle = useCallback(
        (key: Key) => {
            setSelected((current) => {
                const next = new Map(current);
                if (next.has(key)) {
                    next.delete(key);
                    return next;
                }
                // A row can only be ticked while it is rendered, so it is always in `rows`.
                const row = rows.find((candidate) => keyOf(candidate) === key);
                if (row !== undefined) next.set(key, row);
                return next;
            });
        },
        [rows, keyOf],
    );

    /** Selects every row on the current page, or clears them if all are already selected. */
    const toggleAll = useCallback(() => {
        setSelected((current) => {
            const allOnPage = rows.length > 0 && rows.every((row) => current.has(keyOf(row)));

            const next = new Map(current);
            // Only the current page is affected either way — a "select all" that silently
            // dropped selections made on another page would lose the user's work.
            if (allOnPage) rows.forEach((row) => next.delete(keyOf(row)));
            else rows.forEach((row) => next.set(keyOf(row), row));
            return next;
        });
    }, [rows, keyOf]);

    const clear = useCallback(() => setSelected(new Map()), []);

    /** Every selected row, across every page it was selected on. */
    const selectedRows = useMemo(() => [...selected.values()], [selected]);

    return { selected, selectedRows, count: selected.size, toggle, toggleAll, clear };
}
