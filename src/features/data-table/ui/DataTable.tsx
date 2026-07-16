'use client';

import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/src/shared/ui/states/QueryStates';
import type { ColumnDef, SortOrder } from '../model/types';

interface DataTableProps<T> {
    rows: T[];
    columns: ColumnDef<T>[];
    rowKey: (row: T) => string | number;
    caption: string;
    sortField?: string;
    sortOrder?: SortOrder;
    onSort?: (field: string) => void;
    /** Omit to disable row selection entirely. */
    selection?: {
        /**
         * Anything that can answer "is this row selected?". Typed by the question it is asked
         * rather than by the container that answers it, so the selection model stays free to
         * retain whatever it needs per row (it holds a `Map` of row objects, to keep selections
         * exportable after the page turns).
         */
        selected: { has: (key: string | number) => boolean };
        onToggle: (key: string | number) => void;
        onToggleAll: () => void;
    };
    onRowClick?: (row: T) => void;
}

/**
 * The table.
 *
 * A real `<table>`, not a grid of divs. Screen readers announce row and column position from
 * table semantics ("row 4 of 20, Status, Delivered"); an ARIA-decorated div soup reproduces
 * maybe half of that, and only if every attribute is right. The layout constraints that
 * usually push people to divs are solved here with `table-fixed` plus `<col>` widths.
 */
export function DataTable<T>({
    rows,
    columns,
    rowKey,
    caption,
    sortField,
    sortOrder,
    onSort,
    selection,
    onRowClick,
}: DataTableProps<T>) {
    const t = useTranslations('common');
    const allSelected = selection ? rows.length > 0 && rows.every((row) => selection.selected.has(rowKey(row))) : false;
    const someSelected = selection ? rows.some((row) => selection.selected.has(rowKey(row))) : false;

    return (
        <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[52rem] table-fixed border-collapse text-sm">
                <caption className="sr-only">{caption}</caption>

                <colgroup>
                    {selection && <col style={{ width: '2.75rem' }} />}
                    {columns.map((column) => (
                        <col key={column.id} style={{ width: column.width }} />
                    ))}
                </colgroup>

                <thead>
                    <tr className="border-b border-[var(--color-border)]">
                        {selection && (
                            <th scope="col" className="px-3 py-2.5">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    // The tri-state box: "some rows on this page are selected"
                                    // is a distinct state from checked/unchecked, and only the
                                    // DOM property can express it.
                                    ref={(node) => {
                                        if (node) node.indeterminate = !allSelected && someSelected;
                                    }}
                                    onChange={selection.onToggleAll}
                                    aria-label={t('selectAllRows')}
                                    className="size-3.5 cursor-pointer accent-[var(--color-primary)]"
                                />
                            </th>
                        )}

                        {columns.map((column) => {
                            const sortable = Boolean(column.sortField && onSort);
                            const active = column.sortField === sortField;

                            return (
                                <th
                                    key={column.id}
                                    scope="col"
                                    // `aria-sort` is what tells a screen reader the table is
                                    // ordered and which way — the arrow icon is only the sighted
                                    // half of that message.
                                    aria-sort={
                                        active ? (sortOrder === 'asc' ? 'ascending' : 'descending') : undefined
                                    }
                                    className={cn(
                                        'px-3 py-2.5 font-medium',
                                        column.align === 'end' ? 'text-right' : 'text-left',
                                    )}
                                >
                                    {sortable ? (
                                        <button
                                            type="button"
                                            onClick={() => onSort!(column.sortField!)}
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
                    {rows.map((row) => {
                        const key = rowKey(row);
                        const selected = selection?.selected.has(key) ?? false;

                        return (
                            <tr
                                key={key}
                                data-selected={selected || undefined}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                className={cn(
                                    'border-b border-[var(--color-border)]/60 transition-colors duration-100',
                                    'hover:bg-[var(--color-bg-elevated)]',
                                    selected && 'bg-[var(--color-accent)]/[0.07]',
                                    onRowClick && 'cursor-pointer',
                                )}
                            >
                                {selection && (
                                    <td className="px-3 py-2.5">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={() => selection.onToggle(key)}
                                            onClick={(event) => event.stopPropagation()}
                                            aria-label={t('selectRow', { row: key })}
                                            className="size-3.5 cursor-pointer accent-[var(--color-primary)]"
                                        />
                                    </td>
                                )}

                                {columns.map((column) => (
                                    <td
                                        key={column.id}
                                        className={cn(
                                            'truncate px-3 py-2.5 text-[var(--color-text-primary)]',
                                            column.align === 'end' && 'text-right',
                                        )}
                                    >
                                        {column.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/** A skeleton with the table's real column count, so the swap costs no layout shift. */
export function DataTableSkeleton({ columns, rows = 8 }: { columns: number; rows?: number }) {
    const label = useTranslations('common')('loadingTable');

    return (
        <div role="status" aria-busy="true" aria-label={label} className="divide-y divide-[var(--color-border)]/60">
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div key={rowIndex} className="flex items-center gap-3 px-3 py-3">
                    {Array.from({ length: columns }).map((_, columnIndex) => (
                        <Skeleton
                            key={columnIndex}
                            className={cn('h-3.5', columnIndex === 0 ? 'w-8' : 'flex-1')}
                        />
                    ))}
                </div>
            ))}
            <span className="sr-only">{label}</span>
        </div>
    );
}

export function TableFrame({ children }: { children: ReactNode }) {
    return <div className="min-w-0">{children}</div>;
}
