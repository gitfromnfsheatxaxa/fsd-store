'use client';

import { useMemo } from 'react';
import { useColumnStore } from './column-store';
import type { ColumnDef } from './types';

/**
 * Resolves a table's column set against the user's saved preferences.
 *
 * Returns the full list (for the column menu, which must render hidden ones as unchecked) and
 * the visible subset (for the table and the CSV export — an export that included columns the
 * user hid would ignore the thing they just asked for).
 */
export function useVisibleColumns<T>(tableId: string, columns: ColumnDef<T>[]) {
    const hiddenIds = useColumnStore((state) => state.hidden[tableId]);
    const toggle = useColumnStore((state) => state.toggle);

    const hidden = useMemo(() => {
        // First visit: seed from each column's `hiddenByDefault`. Once the user touches the
        // menu their choice is stored and wins outright — an empty array means "everything
        // visible, on purpose", which is why the check is for `undefined`, not falsy.
        if (hiddenIds === undefined) {
            return new Set(columns.filter((column) => column.hiddenByDefault).map((column) => column.id));
        }
        return new Set(hiddenIds);
    }, [hiddenIds, columns]);

    const visible = useMemo(
        () => columns.filter((column) => !hidden.has(column.id)),
        [columns, hidden],
    );

    return {
        all: columns,
        visible,
        hidden,
        onToggle: (columnId: string) => toggle(tableId, columnId),
    };
}
