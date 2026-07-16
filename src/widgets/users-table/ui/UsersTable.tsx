'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { cn } from '@/lib/utils';
import { USER_STATUSES, type User, type UserStatus } from '@/src/entities/user';
import {
    DataTable,
    DataTableSkeleton,
    downloadCsv,
    TablePagination,
    TableToolbar,
    toCsv,
    useTableSelection,
    useVisibleColumns,
} from '@/src/features/data-table';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { SelectField } from '@/src/shared/ui/Field';
import { Panel } from '@/src/shared/ui/Panel';
import { EmptyState, ErrorState, Skeleton } from '@/src/shared/ui/states/QueryStates';
import { useUserColumns } from '../model/columns';
import { DEFAULT_PER_PAGE, useUsersQuery } from '../model/use-users-query';

/** Module scope, so `useTableSelection`'s memoised callbacks are not rebuilt every render. */
const rowKey = (user: User) => user.id;

const STATUS_LABEL_KEYS: Record<UserStatus, string> = {
    active: 'statusActive',
    inactive: 'statusInactive',
    pending: 'statusPending',
};

/** Selection column + the eight columns of the users table — the fallback's shape. */
const COLUMN_COUNT = 9;

/**
 * The users page (TZ: «Страница пользователей»).
 *
 * Composition only: `useUsersQuery` owns the URL state and the data, `useUserColumns` owns what
 * a column is, and the `data-table` feature owns how a table behaves. What is left here is the
 * arrangement — toolbar, body, pagination — and the choice of which of the four states to show.
 */
export function UsersTable() {
    const t = useTranslations('users');
    const tc = useTranslations('common');

    const model = useUsersQuery();
    const columns = useUserColumns();
    const { all, visible, hidden, onToggle } = useVisibleColumns('users', columns);
    const selection = useTableSelection(model.users, rowKey);

    /**
     * Selection is an explicit narrowing of intent — someone who ticked six rows and pressed
     * Export asked for those six, not the page they happen to sit on. The filename says which
     * of the two they got, because a folder of identical `users.csv` files is unusable.
     */
    const exportCsv = useCallback(() => {
        const selectedOnly = selection.count > 0;
        const rows = selectedOnly ? selection.selectedRows : model.users;
        downloadCsv(selectedOnly ? 'users-selection.csv' : 'users.csv', toCsv(rows, visible));
    }, [selection.count, selection.selectedRows, model.users, visible]);

    const filters = (
        <div className="flex flex-wrap items-center gap-2">
            <SelectField
                label={t('status')}
                value={model.status}
                onChange={(event) => model.onStatusChange(event.target.value)}
                className="w-32"
            >
                <option value="all">{t('allStatuses')}</option>
                {USER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {t(STATUS_LABEL_KEYS[status])}
                    </option>
                ))}
            </SelectField>

            <SelectField
                label={t('country')}
                value={model.country}
                onChange={(event) => model.onCountryChange(event.target.value)}
                // The options are derived from the whole collection; until it lands there is
                // nothing to choose, and an enabled select holding one option would say
                // "one country" rather than "not loaded".
                disabled={model.countryOptions.length === 0}
                className="w-36"
            >
                <option value="all">{t('allCountries')}</option>
                {model.countryOptions.map((country) => (
                    <option key={country} value={country}>
                        {country}
                    </option>
                ))}
            </SelectField>
        </div>
    );

    function body() {
        // Error wins over stale rows: `placeholderData` keeps the previous page on screen, and a
        // table that silently keeps serving it after a failed refetch invites a decision on data
        // the panel already knows it cannot vouch for.
        if (model.error) {
            return <ErrorState error={model.error} onRetry={model.refetch} retrying={model.isFetching} />;
        }

        if (model.isLoading) {
            return <DataTableSkeleton columns={visible.length + 1} rows={model.perPage} />;
        }

        if (model.total === 0) {
            return (
                <EmptyState
                    title={tc('noResults')}
                    description={t('empty')}
                    action={
                        model.isDirty ? (
                            <AdminButton variant="outline" size="sm" onClick={model.reset}>
                                {tc('reset')}
                            </AdminButton>
                        ) : undefined
                    }
                />
            );
        }

        return (
            <div
                aria-busy={model.isPlaceholder || undefined}
                className={cn(
                    'transition-opacity duration-150 ease-[var(--ease-editorial)]',
                    // The rows on screen belong to the previous query. Dimming is the honest
                    // signal that they are about to be replaced.
                    model.isPlaceholder && 'opacity-55',
                )}
            >
                <DataTable
                    rows={model.users}
                    columns={visible}
                    rowKey={rowKey}
                    caption={t('title')}
                    sortField={model.sortBy}
                    sortOrder={model.order}
                    onSort={model.onSort}
                    selection={{
                        selected: selection.selected,
                        onToggle: selection.toggle,
                        onToggleAll: selection.toggleAll,
                    }}
                />
            </div>
        );
    }

    return (
        <Panel>
            <TableToolbar
                search={model.searchInput}
                onSearchChange={model.onSearchChange}
                searchLabel={t('searchPlaceholder')}
                filters={filters}
                columns={{ all, hidden, onToggle }}
                onExport={model.users.length > 0 ? exportCsv : undefined}
                selectedCount={selection.count}
                onClearSelection={selection.clear}
                onReset={model.reset}
                isDirty={model.isDirty}
            />

            {body()}

            {!model.error && (
                <TablePagination
                    page={model.page}
                    perPage={model.perPage}
                    total={model.total}
                    onPageChange={model.onPageChange}
                    onPerPageChange={model.onPerPageChange}
                />
            )}
        </Panel>
    );
}

/**
 * The page's Suspense fallback.
 *
 * `useSearchParams` defers the whole widget, so this stands in for it — the toolbar's controls
 * and a first page of rows, at the sizes they will occupy, so the swap costs no layout shift.
 * A spinner here would collapse the panel to nothing and then expand it.
 */
export function UsersTableSkeleton() {
    return (
        <Panel>
            <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border)] px-4 py-3">
                <Skeleton className="h-8 w-full sm:w-56" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-8 w-36" />
                <div className="ml-auto flex items-center gap-1.5">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-24" />
                </div>
            </div>

            <DataTableSkeleton columns={COLUMN_COUNT} rows={DEFAULT_PER_PAGE} />
        </Panel>
    );
}
