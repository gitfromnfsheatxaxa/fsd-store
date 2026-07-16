'use client';

import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    getOrders,
    ORDER_SORT_FIELDS,
    ORDER_STATUSES,
    type Order,
    type OrderSortField,
    type OrderStatus,
} from '@/src/entities/order';
import { PER_PAGE_OPTIONS, type SortOrder } from '@/src/features/data-table';
import { queryKeys } from '@/src/shared/api/query-keys';
import { useDebouncedValue } from '@/src/shared/hooks/useDebouncedValue';
import { useQueryState } from '@/src/shared/hooks/useQueryState';

/**
 * The orders pipeline.
 *
 * `/carts` accepts only `limit`/`skip` — no search, no sort, no filter (see
 * `entities/order/api/get-carts.ts`). So every control on this page is implemented here, over
 * the full 208-order collection that `getOrders` fetches once and TanStack Query caches under
 * `queryKeys.orders.stats()` — the same entry the dashboard's KPIs read, so this page costs no
 * extra request.
 *
 * The stages are separate memos rather than one, because they invalidate at different rates:
 * paging must not re-sort, and sorting must not re-filter. With the search debounced upstream,
 * a keystroke re-runs at most one stage per 300ms instead of all four per character.
 */

const DEFAULT_PER_PAGE = 25;
const DEFAULT_SORT_BY: OrderSortField = 'createdAt';
const DEFAULT_ORDER: SortOrder = 'desc';
const SEARCH_DEBOUNCE_MS = 300;

/** A stable identity for "not loaded yet" — a fresh `[]` would rebuild the memo chain every render. */
const NO_ORDERS: Order[] = [];

/**
 * `createdAt` is compared as a string: the values are ISO-8601 in UTC, whose lexical order is
 * their chronological order, so parsing 208 `Date`s per sort would buy nothing.
 */
const COMPARATORS: Record<OrderSortField, (a: Order, b: Order) => number> = {
    createdAt: (a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0),
    revenue: (a, b) => a.revenue - b.revenue,
    totalQuantity: (a, b) => a.totalQuantity - b.totalQuantity,
    customerName: (a, b) => a.customerName.localeCompare(b.customerName),
};

/** The two things that actually get pasted into this box: a name from an email, an id from a ticket. */
function matches(order: Order, needle: string): boolean {
    return order.customerName.toLowerCase().includes(needle) || String(order.id).includes(needle);
}

export interface OrdersQueryResult {
    /** The current page. */
    rows: Order[];
    /** Search + filter + sort applied, unpaginated — what an export means by "these orders". */
    allRows: Order[];
    /** Rows surviving the filters; what pagination counts. */
    total: number;
    /** Everything fetched. Distinguishes "no orders exist" from "no orders match". */
    totalUnfiltered: number;
    search: string;
    status: OrderStatus | 'all';
    sortBy: OrderSortField;
    order: SortOrder;
    page: number;
    perPage: number;
    /** True when anything differs from the defaults — drives the toolbar's Reset. */
    isDirty: boolean;
    isLoading: boolean;
    isFetching: boolean;
    error: unknown;
    refetch: () => void;
    setSearch: (value: string) => void;
    setStatus: (value: string) => void;
    setSort: (field: string) => void;
    setPage: (page: number) => void;
    setPerPage: (perPage: number) => void;
    reset: () => void;
}

export function useOrdersQuery(): OrdersQueryResult {
    const { get, getNumber, set } = useQueryState();

    // Every raw param is narrowed by lookup rather than cast: `?status=<script>` and
    // `?perPage=9999` are both reachable from the address bar, and a cast would let either
    // straight into the pipeline.
    const urlSearch = get('q', '');
    const status: OrderStatus | 'all' =
        ORDER_STATUSES.find((candidate) => candidate === get('status', 'all')) ?? 'all';
    const sortBy =
        ORDER_SORT_FIELDS.find((candidate) => candidate === get('sortBy', DEFAULT_SORT_BY)) ??
        DEFAULT_SORT_BY;
    const order: SortOrder = get('order', DEFAULT_ORDER) === 'asc' ? 'asc' : 'desc';
    const perPage =
        PER_PAGE_OPTIONS.find((candidate) => candidate === getNumber('perPage', DEFAULT_PER_PAGE)) ??
        DEFAULT_PER_PAGE;
    const requestedPage = Math.max(1, Math.trunc(getNumber('page', 1)));

    const { data, isLoading, isFetching, error, refetch } = useQuery({
        queryKey: queryKeys.orders.stats(),
        queryFn: getOrders,
    });

    const orders = data ?? NO_ORDERS;

    // The box must stay instant under the finger, so it holds its own state and the URL lags one
    // debounce behind it. `committed` records the last value *we* wrote, which is the only way to
    // tell our own echo coming back through the URL from a genuine external change (Back button,
    // a pasted link) — without it, the round trip of an in-flight write clobbers whatever was
    // typed while it was in the air.
    const [searchInput, setSearchInput] = useState(urlSearch);
    const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
    const committed = useRef(urlSearch);

    useEffect(() => {
        if (debouncedSearch === committed.current) return;
        committed.current = debouncedSearch;
        // Back to page 1: staying on page 7 of a result set that just shrank to two pages shows
        // an empty table and reads as a bug.
        set({ q: debouncedSearch || null, page: null });
    }, [debouncedSearch, set]);

    useEffect(() => {
        if (urlSearch === committed.current) return;
        committed.current = urlSearch;
        setSearchInput(urlSearch);
    }, [urlSearch]);

    const needle = urlSearch.trim().toLowerCase();

    const searched = useMemo(
        () => (needle ? orders.filter((candidate) => matches(candidate, needle)) : orders),
        [orders, needle],
    );

    const filtered = useMemo(
        () => (status === 'all' ? searched : searched.filter((candidate) => candidate.status === status)),
        [searched, status],
    );

    const sorted = useMemo(() => {
        const compare = COMPARATORS[sortBy];
        const direction = order === 'asc' ? 1 : -1;
        // Copied before sorting: `sort` mutates, and the array it would mutate is TanStack
        // Query's cached response, shared with the dashboard.
        return [...filtered].sort((a, b) => compare(a, b) * direction);
    }, [filtered, sortBy, order]);

    // Clamped, not trusted: `?page=99` on a two-page result would otherwise render nothing.
    const pageCount = Math.max(1, Math.ceil(sorted.length / perPage));
    const page = Math.min(requestedPage, pageCount);

    const rows = useMemo(
        () => sorted.slice((page - 1) * perPage, page * perPage),
        [sorted, page, perPage],
    );

    const setStatus = useCallback(
        (value: string) => {
            const next = ORDER_STATUSES.find((candidate) => candidate === value);
            set({ status: next ?? null, page: null });
        },
        [set],
    );

    const setSort = useCallback(
        (field: string) => {
            const next = ORDER_SORT_FIELDS.find((candidate) => candidate === field);
            if (!next) return;
            // A new column opens descending — for dates and money that is the answer everyone
            // wants first. Re-clicking the active column is what flips direction.
            const nextOrder: SortOrder = next === sortBy && order === 'desc' ? 'asc' : 'desc';
            set({
                sortBy: next === DEFAULT_SORT_BY ? null : next,
                order: nextOrder === DEFAULT_ORDER ? null : nextOrder,
                page: null,
            });
        },
        [sortBy, order, set],
    );

    const setPage = useCallback((next: number) => set({ page: next <= 1 ? null : next }), [set]);

    const setPerPage = useCallback(
        (next: number) => set({ perPage: next === DEFAULT_PER_PAGE ? null : next, page: null }),
        [set],
    );

    const reset = useCallback(() => {
        committed.current = '';
        setSearchInput('');
        set({ q: null, status: null, sortBy: null, order: null, page: null, perPage: null });
    }, [set]);

    return {
        rows,
        allRows: sorted,
        total: sorted.length,
        totalUnfiltered: orders.length,
        search: searchInput,
        status,
        sortBy,
        order,
        page,
        perPage,
        isDirty:
            searchInput !== '' ||
            status !== 'all' ||
            sortBy !== DEFAULT_SORT_BY ||
            order !== DEFAULT_ORDER ||
            perPage !== DEFAULT_PER_PAGE ||
            page !== 1,
        isLoading,
        isFetching,
        error,
        refetch: () => void refetch(),
        setSearch: setSearchInput,
        setStatus,
        setSort,
        setPage,
        setPerPage,
        reset,
    };
}
