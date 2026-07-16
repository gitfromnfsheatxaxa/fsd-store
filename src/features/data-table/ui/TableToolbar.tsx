'use client';

import { Download, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { SearchField } from '@/src/shared/ui/Field';
import { formatNumber } from '@/src/shared/lib/format';
import { ColumnMenu } from './ColumnMenu';
import type { ColumnDef } from '../model/types';

interface TableToolbarProps<T> {
    search: string;
    onSearchChange: (value: string) => void;
    searchLabel: string;
    /** Filter controls — rendered between the search box and the actions. */
    filters?: ReactNode;
    /** Present only when the table supports column configuration. */
    columns?: { all: ColumnDef<T>[]; hidden: Set<string>; onToggle: (id: string) => void };
    onExport?: () => void;
    selectedCount?: number;
    onClearSelection?: () => void;
    /** Enabled only when something differs from the defaults. */
    onReset?: () => void;
    isDirty?: boolean;
}

/**
 * The toolbar above every table.
 *
 * Ordered by frequency of use, left to right: search (constant), filters (often), actions
 * (occasional). The selection summary displaces the filters when rows are selected — a
 * moderator with 12 rows selected is in a different mode, and the controls that matter are the
 * ones acting on that selection, not the ones that would clear it.
 */
export function TableToolbar<T>({
    search,
    onSearchChange,
    searchLabel,
    filters,
    columns,
    onExport,
    selectedCount = 0,
    onClearSelection,
    onReset,
    isDirty = false,
}: TableToolbarProps<T>) {
    const t = useTranslations('common');
    const hasSelection = selectedCount > 0;

    return (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border)] px-4 py-3">
            <SearchField
                value={search}
                onChange={onSearchChange}
                label={searchLabel}
                className="w-full min-w-[12rem] sm:w-56"
            />

            {/* Selection count is announced: the checkbox click is the only other signal, and it
                does not carry the running total. The region ships on every render — empty when
                nothing is selected — because a live region inserted into the DOM already holding
                its text is not reliably spoken. Only text that changes inside a region the
                browser was already watching gets announced, so mounting it with the count is
                indistinguishable from having no region at all. */}
            <p aria-live="polite" className="sr-only">
                {hasSelection ? `${formatNumber(selectedCount)} ${t('selected')}` : ''}
            </p>

            {hasSelection ? (
                <div className="flex items-center gap-2 rounded-[var(--radius-xs)] bg-[var(--color-accent)]/10 px-2.5 py-1 text-xs text-[var(--color-accent-dark)]">
                    <span className="tabular font-medium">
                        {formatNumber(selectedCount)} {t('selected')}
                    </span>
                    {onClearSelection && (
                        <button
                            type="button"
                            onClick={onClearSelection}
                            className="underline underline-offset-2 hover:text-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none"
                        >
                            {t('clear')}
                        </button>
                    )}
                </div>
            ) : (
                filters
            )}

            <div className="ml-auto flex items-center gap-1.5">
                {onReset && (
                    <AdminButton
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        disabled={!isDirty}
                        title={t('reset')}
                    >
                        <RotateCcw aria-hidden />
                        <span className="hidden sm:inline">{t('reset')}</span>
                    </AdminButton>
                )}

                {columns && (
                    <ColumnMenu columns={columns.all} hidden={columns.hidden} onToggle={columns.onToggle} />
                )}

                {/* `aria-label` rather than relying on the span: below `sm` the label is
                    `display: none`, and hidden content is excluded from the accessible name
                    computation — on a phone the button would announce as just "button". The
                    label matches the visible text exactly, so Label in Name (2.5.3) still
                    holds once the span reappears. */}
                {onExport && (
                    <AdminButton variant="accent" size="sm" onClick={onExport} aria-label={t('export')}>
                        <Download aria-hidden />
                        <span className="hidden sm:inline">{t('export')}</span>
                    </AdminButton>
                )}
            </div>
        </div>
    );
}
