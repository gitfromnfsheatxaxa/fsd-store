'use client';

import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import type { ColumnDef, SortOrder } from '@/src/features/data-table';

/**
 * The orders table, virtualised.
 *
 * Only mounted above `VIRTUALIZE_ABOVE` rows — below it the page uses the shared `<DataTable>`,
 * which is a real table with none of the caveats below. That threshold is the whole design: a
 * second renderer that costs nothing when it is not needed.
 *
 * **Why spacer rows and not absolutely-positioned ones.** The usual recipe positions each `<tr>`
 * absolutely inside a relative `<tbody>`, which forces `display: flex` onto rows and cells — and
 * a `display` override on a table element strips its implicit ARIA role in every engine. That
 * trades the thing `DataTable` exists to protect (real table semantics: "row 4 of 20, Status,
 * Delivered") for a scroll optimisation. Two spacer rows holding the height of the un-rendered
 * range above and below the window buy the same optimisation while every row stays an ordinary
 * `<tr>` in normal flow, so `<colgroup>` still governs the columns and the browser still builds
 * a table.
 *
 * **What virtualising does cost**, and the mitigation: only the windowed rows exist in the
 * accessibility tree, so the table's native row count and row positions would be wrong.
 * `aria-rowcount` on the table and `aria-rowindex` on each row restore both — a screen reader
 * reads "row 34 of 50" even though 15 rows are mounted.
 *
 * **The honest limit**: `PER_PAGE_OPTIONS` caps a page at 50 rows, so this saves ~35 DOM rows,
 * not 200. It is a real win but a modest one — the reason the pipeline holds all 208 orders in
 * memory (`/carts` cannot filter) is *not* a reason the DOM ever holds them.
 */

/** Below this, the plain `<DataTable>` is both simpler and strictly more accessible. */
export const VIRTUALIZE_ABOVE = 25;

const ROW_HEIGHT = 52;
const VIEWPORT_HEIGHT = 600;

interface VirtualOrdersTableProps<T> {
    rows: T[];
    columns: ColumnDef<T>[];
    rowKey: (row: T) => string | number;
    caption: string;
    sortField: string;
    sortOrder: SortOrder;
    onSort: (field: string) => void;
}

export function VirtualOrdersTable<T>({
    rows,
    columns,
    rowKey,
    caption,
    sortField,
    sortOrder,
    onSort,
}: VirtualOrdersTableProps<T>) {
    const scrollRef = useRef<HTMLDivElement>(null);

    const virtualizer = useVirtualizer({
        count: rows.length,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => ROW_HEIGHT,
        overscan: 6,
    });

    const items = virtualizer.getVirtualItems();
    const paddingTop = items.length > 0 ? items[0].start : 0;
    const paddingBottom =
        items.length > 0 ? virtualizer.getTotalSize() - items[items.length - 1].end : 0;

    return (
        <div
            ref={scrollRef}
            className="table-scroll overflow-auto"
            style={{ height: VIEWPORT_HEIGHT }}
        >
            {/* `border-separate`, unlike `DataTable`'s `border-collapse`: a collapsed table paints
                its borders itself rather than letting the cells do it, so the sticky header's rule
                stays behind while the header travels. Separated borders with zero spacing render
                identically here — only bottom edges are drawn, so nothing can double up. */}
            <table
                // Counts the header, which holds row 1 — `aria-rowindex` below is 1-based off it,
                // so `rows.length` alone would announce "row 51 of 50" on the last row of a page.
                aria-rowcount={rows.length + 1}
                className="w-full min-w-[52rem] table-fixed border-separate border-spacing-0 text-sm"
            >
                <caption className="sr-only">{caption}</caption>

                <colgroup>
                    {columns.map((column) => (
                        <col key={column.id} style={{ width: column.width }} />
                    ))}
                </colgroup>

                {/* Sticky, because a 600px window would otherwise scroll the headers away and
                    leave the reader guessing which column is which. */}
                <thead className="sticky top-0 z-10">
                    <tr aria-rowindex={1}>
                        {columns.map((column) => {
                            const field = column.sortField;
                            const active = field === sortField;

                            return (
                                <th
                                    key={column.id}
                                    scope="col"
                                    aria-sort={
                                        active
                                            ? sortOrder === 'asc'
                                                ? 'ascending'
                                                : 'descending'
                                            : undefined
                                    }
                                    className={cn(
                                        'border-b border-[var(--color-border)] bg-[var(--color-bg-card)]',
                                        'px-3 py-2.5 font-medium',
                                        column.align === 'end' ? 'text-right' : 'text-left',
                                    )}
                                >
                                    {field ? (
                                        <button
                                            type="button"
                                            onClick={() => onSort(field)}
                                            className={cn(
                                                'eyebrow inline-flex items-center gap-1 text-[0.6rem]',
                                                'rounded-[var(--radius-xs)] transition-colors',
                                                'hover:text-[var(--color-primary)]',
                                                'focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none',
                                                column.align === 'end' && 'flex-row-reverse',
                                                active && 'text-[var(--color-primary)]',
                                            )}
                                        >
                                            {column.header}
                                            {active ? (
                                                sortOrder === 'asc' ? (
                                                    <ArrowUp aria-hidden className="size-3" />
                                                ) : (
                                                    <ArrowDown aria-hidden className="size-3" />
                                                )
                                            ) : (
                                                <ChevronsUpDown aria-hidden className="size-3 opacity-40" />
                                            )}
                                        </button>
                                    ) : (
                                        <span className="eyebrow text-[0.6rem]">{column.header}</span>
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                </thead>

                <tbody>
                    {paddingTop > 0 && (
                        <tr aria-hidden>
                            <td colSpan={columns.length} style={{ height: paddingTop }} />
                        </tr>
                    )}

                    {items.map((item) => {
                        const row = rows[item.index];

                        return (
                            <tr
                                key={rowKey(row)}
                                // `measureElement` needs the index to attribute what it measured.
                                data-index={item.index}
                                ref={virtualizer.measureElement}
                                // +2: `aria-rowindex` is 1-based and the header holds row 1.
                                aria-rowindex={item.index + 2}
                                style={{ height: ROW_HEIGHT }}
                                className="transition-colors duration-100 hover:bg-[var(--color-bg-elevated)]"
                            >
                                {columns.map((column) => (
                                    <td
                                        key={column.id}
                                        className={cn(
                                            'truncate border-b border-[var(--color-border)]/60',
                                            'px-3 py-2.5 text-[var(--color-text-primary)]',
                                            column.align === 'end' && 'text-right',
                                        )}
                                    >
                                        {column.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        );
                    })}

                    {paddingBottom > 0 && (
                        <tr aria-hidden>
                            <td colSpan={columns.length} style={{ height: paddingBottom }} />
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
