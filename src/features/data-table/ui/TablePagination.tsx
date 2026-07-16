'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatNumber } from '@/src/shared/lib/format';
import { AdminButton } from '@/src/shared/ui/AdminButton';

export const PER_PAGE_OPTIONS = [10, 25, 50] as const;

interface TablePaginationProps {
    page: number;
    perPage: number;
    total: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
}

export function TablePagination({
    page,
    perPage,
    total,
    onPageChange,
    onPerPageChange,
}: TablePaginationProps) {
    const t = useTranslations('common');
    const pageCount = Math.max(1, Math.ceil(total / perPage));
    const from = total === 0 ? 0 : (page - 1) * perPage + 1;
    const to = Math.min(page * perPage, total);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] px-4 py-3">
            {/* `aria-live="polite"`: after paging, a screen-reader user gets no visual cue that
                the rows changed. Announcing the new range is that cue. */}
            <p aria-live="polite" className="tabular text-xs text-[var(--color-text-muted)]">
                {formatNumber(from)}–{formatNumber(to)} {t('of')} {formatNumber(total)} {t('rows')}
            </p>

            <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                    {t('perPage')}
                    <select
                        value={perPage}
                        onChange={(event) => onPerPageChange(Number(event.target.value))}
                        className="h-8 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-card)] px-1.5 text-xs text-[var(--color-text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none"
                    >
                        {PER_PAGE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="flex items-center gap-1">
                    <AdminButton
                        variant="outline"
                        size="icon-sm"
                        aria-label={t('previousPage')}
                        disabled={page <= 1}
                        onClick={() => onPageChange(page - 1)}
                    >
                        <ChevronLeft aria-hidden />
                    </AdminButton>

                    <span className="tabular px-2 text-xs text-[var(--color-text-muted)]">
                        {page} / {pageCount}
                    </span>

                    <AdminButton
                        variant="outline"
                        size="icon-sm"
                        aria-label={t('nextPage')}
                        disabled={page >= pageCount}
                        onClick={() => onPageChange(page + 1)}
                    >
                        <ChevronRight aria-hidden />
                    </AdminButton>
                </div>
            </div>
        </div>
    );
}
