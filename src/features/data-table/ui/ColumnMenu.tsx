'use client';

import { Popover } from '@base-ui/react/popover';
import { Columns3 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import type { ColumnDef } from '../model/types';

interface ColumnMenuProps<T> {
    columns: ColumnDef<T>[];
    hidden: Set<string>;
    onToggle: (id: string) => void;
}

/**
 * Column visibility (TZ: «Настройку отображаемых колонок»).
 *
 * Locked columns are rendered as disabled rather than omitted: silently dropping them would
 * leave a reader wondering why "Name" is missing from the list. Showing it, checked and
 * disabled, answers the question before it is asked.
 */
export function ColumnMenu<T>({ columns, hidden, onToggle }: ColumnMenuProps<T>) {
    const t = useTranslations('common');

    return (
        <Popover.Root>
            <Popover.Trigger
                render={
                    // The label is `hidden sm:inline`, and `display: none` content is excluded
                    // from the accessible name — so on a phone this button announces as "button"
                    // and nothing else. The aria-label carries the name at every width; it repeats
                    // the visible text verbatim, which is what keeps Label in Name (2.5.3) true
                    // where the text is on screen.
                    <AdminButton variant="outline" size="sm" aria-label={t('columns')}>
                        <Columns3 aria-hidden />
                        <span className="hidden sm:inline">{t('columns')}</span>
                    </AdminButton>
                }
            />

            <Popover.Portal>
                <Popover.Positioner side="bottom" align="end" sideOffset={6}>
                    <Popover.Popup className="z-50 w-52 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-card)] p-1.5 shadow-[var(--shadow-lg)] transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                        <p className="eyebrow px-2 pb-1.5 pt-1 text-[0.55rem]">{t('columns')}</p>

                        <ul role="list" className="space-y-0.5">
                            {columns.map((column) => (
                                <li key={column.id}>
                                    <label
                                        className={`flex items-center gap-2 rounded-[var(--radius-xs)] px-2 py-1.5 text-xs ${
                                            column.locked
                                                ? 'cursor-not-allowed text-[var(--color-text-muted)]'
                                                : 'cursor-pointer text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)]'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={!hidden.has(column.id)}
                                            disabled={column.locked}
                                            onChange={() => onToggle(column.id)}
                                            className="size-3.5 accent-[var(--color-primary)]"
                                        />
                                        {column.header}
                                    </label>
                                </li>
                            ))}
                        </ul>
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    );
}
