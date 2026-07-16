'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { OrderStatusBadge, ORDER_STATUSES, type Order, type OrderStatus } from '@/src/entities/order';
import {
    DataTable,
    DataTableSkeleton,
    TablePagination,
    TableToolbar,
    downloadCsv,
    toCsv,
    useVisibleColumns,
    type ColumnDef,
} from '@/src/features/data-table';
import { formatCurrency, formatDate, formatNumber } from '@/src/shared/lib/format';
import { Panel } from '@/src/shared/ui/Panel';
import { SelectField } from '@/src/shared/ui/Field';
import { EmptyState, ErrorState } from '@/src/shared/ui/states/QueryStates';
import { useOrdersQuery } from '../model/use-orders-query';
import { OrderCustomerCell } from './OrderCustomerCell';
import { OrderProductsCell } from './OrderProductsCell';
import { VIRTUALIZE_ABOVE, VirtualOrdersTable } from './VirtualOrdersTable';

/** Keyed by status so the switch cannot silently lose a case when `ORDER_STATUSES` grows. */
const STATUS_LABEL_KEYS: Record<OrderStatus, string> = {
    delivered: 'statusDelivered',
    shipped: 'statusShipped',
    processing: 'statusProcessing',
    pending: 'statusPending',
    cancelled: 'statusCancelled',
};

const COLUMN_COUNT = 6;

/**
 * «Страница заказов».
 *
 * Every control here is client-side — `/carts` has no search, sort or filter to delegate to (see
 * `model/use-orders-query.ts`). The widget only composes: the pipeline is in the model, the
 * two hover modals are their own cells, and the row renderer switches on page size.
 */
export function OrdersTable() {
    const t = useTranslations('orders');
    const view = useOrdersQuery();

    const columns = useMemo<ColumnDef<Order>[]>(
        () => [
            {
                id: 'customer',
                header: t('customer'),
                sortField: 'customerName',
                width: '26%',
                locked: true,
                csv: (order) => order.customerName,
                cell: (order) => <OrderCustomerCell order={order} />,
            },
            {
                id: 'products',
                header: t('items'),
                width: '15%',
                csv: (order) => order.products.map((line) => `${line.quantity} × ${line.title}`).join('; '),
                cell: (order) => <OrderProductsCell order={order} />,
            },
            {
                id: 'quantity',
                header: t('quantity'),
                sortField: 'totalQuantity',
                align: 'end',
                width: '11%',
                csv: (order) => order.totalQuantity,
                cell: (order) => <span className="tabular">{formatNumber(order.totalQuantity)}</span>,
            },
            {
                id: 'total',
                header: t('total'),
                sortField: 'revenue',
                align: 'end',
                width: '16%',
                csv: (order) => order.revenue,
                // A cancelled order collected nothing, so the column shows `revenue` (0) — but
                // showing only `$0` looks like missing data. The struck list price beside it says
                // "this order existed and was worth that"; the hover modal says why it is zero.
                cell: (order) =>
                    order.status === 'cancelled' ? (
                        <span className="inline-flex items-center gap-1.5">
                            <s className="tabular text-[var(--color-text-muted)]">
                                {formatCurrency(order.discountedTotal)}
                            </s>
                            <span className="tabular font-medium">{formatCurrency(order.revenue)}</span>
                        </span>
                    ) : (
                        <span className="tabular">{formatCurrency(order.revenue)}</span>
                    ),
            },
            {
                id: 'status',
                header: t('status'),
                width: '15%',
                csv: (order) => order.status,
                // No `sortField`: everything here is sorted client-side, so status *could* be
                // sorted — but alphabetical order (cancelled, delivered, pending…) says nothing
                // about a fulfilment funnel, and the status filter is the control that actually
                // answers "show me the cancelled ones".
                cell: (order) => <OrderStatusBadge status={order.status} />,
            },
            {
                id: 'placed',
                header: t('placed'),
                sortField: 'createdAt',
                width: '17%',
                csv: (order) => order.createdAt,
                cell: (order) => (
                    <span className="tabular text-[var(--color-text-muted)]">
                        {formatDate(order.createdAt)}
                    </span>
                ),
            },
        ],
        [t],
    );

    const visibleColumns = useVisibleColumns('orders', columns);

    const filters = (
        <SelectField
            label={t('status')}
            value={view.status}
            onChange={(event) => view.setStatus(event.target.value)}
            className="w-36"
        >
            <option value="all">{t('allStatuses')}</option>
            {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                    {t(STATUS_LABEL_KEYS[status])}
                </option>
            ))}
        </SelectField>
    );

    return (
        <div className="space-y-5">
            <header>
                <h1 className="heading-primary text-2xl text-[var(--color-text-primary)] md:text-3xl">
                    {t('title')}
                </h1>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">{t('subtitle')}</p>
            </header>

            <Panel>
                <TableToolbar
                    search={view.search}
                    onSearchChange={view.setSearch}
                    searchLabel={t('searchPlaceholder')}
                    filters={filters}
                    columns={visibleColumns}
                    onReset={view.reset}
                    isDirty={view.isDirty}
                    // Exports what the filters describe, not just the visible page — a moderator
                    // who filtered to 40 cancelled orders means those 40, not the 25 on screen.
                    onExport={() =>
                        downloadCsv('novastore-orders.csv', toCsv(view.allRows, visibleColumns.visible))
                    }
                />

                <OrdersTableBody view={view} columns={visibleColumns.visible} caption={t('title')} />

                <TablePagination
                    page={view.page}
                    perPage={view.perPage}
                    total={view.total}
                    onPageChange={view.setPage}
                    onPerPageChange={view.setPerPage}
                />
            </Panel>
        </div>
    );
}

/** The four states, kept out of the shell so the composition above stays readable. */
function OrdersTableBody({
    view,
    columns,
    caption,
}: {
    view: ReturnType<typeof useOrdersQuery>;
    columns: ColumnDef<Order>[];
    caption: string;
}) {
    const t = useTranslations('orders');

    if (view.isLoading) return <DataTableSkeleton columns={COLUMN_COUNT} />;

    if (view.error) {
        return <ErrorState error={view.error} onRetry={view.refetch} retrying={view.isFetching} />;
    }

    if (view.rows.length === 0) {
        // A filter that matched nothing and a store with no orders look identical on screen and
        // need opposite reactions from the reader, so they get different copy.
        const noOrdersAtAll = view.totalUnfiltered === 0;

        return (
            <EmptyState
                title={noOrdersAtAll ? t('emptyNoOrders') : t('empty')}
                description={noOrdersAtAll ? t('emptyNoOrdersHint') : t('emptyHint')}
            />
        );
    }

    const table = { rows: view.rows, columns, caption, sortOrder: view.order, onSort: view.setSort };

    // Above 25 rows the list virtualises; at or below it the shared table — a plain `<table>`
    // with nothing windowed — is both simpler and strictly more accessible. See
    // `VirtualOrdersTable` for what the swap costs and what it buys.
    return view.perPage > VIRTUALIZE_ABOVE ? (
        <VirtualOrdersTable {...table} sortField={view.sortBy} rowKey={(order) => order.id} />
    ) : (
        <DataTable {...table} sortField={view.sortBy} rowKey={(order) => order.id} />
    );
}

export function OrdersTableSkeleton() {
    return (
        <div className="space-y-5">
            <header>
                <div className="h-8 w-40 animate-pulse rounded-[var(--radius-xs)] bg-[var(--color-border)]/70" />
            </header>
            <Panel>
                <DataTableSkeleton columns={COLUMN_COUNT} />
            </Panel>
        </div>
    );
}
