'use client';

import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { getOrders, type Order } from '@/src/entities/order';
import { getAllProducts, type Product } from '@/src/entities/product';
import { getAllUsers, type User } from '@/src/entities/user';
import { queryKeys } from '@/src/shared/api/query-keys';
import {
    buildKpis,
    buildSeries,
    ordersByStatus,
    productsByCategory,
    topProducts,
    usersByCountry,
    type Kpis,
    type SeriesPoint,
    type Slice,
    type TopProduct,
} from '../lib/aggregate';

export interface AnalyticsData {
    kpis: Kpis;
    series: SeriesPoint[];
    categories: Slice[];
    countries: Slice[];
    statuses: Slice[];
    top: TopProduct[];
    users: User[];
    products: Product[];
    orders: Order[];
}

interface AnalyticsResult {
    data: AnalyticsData | null;
    isLoading: boolean;
    error: unknown;
    isFetching: boolean;
    refetch: () => void;
}

/**
 * The single source of truth for every figure on the Dashboard and Analytics pages.
 *
 * `useQueries` runs the three collection fetches concurrently rather than waterfalling them,
 * and every consumer shares the same cache entries — the Users table's `getAllUsers` is the
 * same cached response this hook reads.
 *
 * The aggregation is wrapped in `useMemo` keyed on the three arrays. Without it, every parent
 * re-render (a hover, a chart toggle, a theme flip) would re-reduce ~600 records and rebuild
 * every chart's data array, handing Recharts fresh object identities and forcing a full
 * re-render of all charts on the page. With it, aggregation runs once per data change.
 */
export function useAnalytics(): AnalyticsResult {
    const results = useQueries({
        queries: [
            { queryKey: queryKeys.users.stats(), queryFn: getAllUsers },
            { queryKey: queryKeys.products.stats(), queryFn: getAllProducts },
            { queryKey: queryKeys.orders.stats(), queryFn: getOrders },
        ],
    });

    const [usersQuery, productsQuery, ordersQuery] = results;
    const users = usersQuery.data;
    const products = productsQuery.data;
    const orders = ordersQuery.data;

    const data = useMemo<AnalyticsData | null>(() => {
        if (!users || !products || !orders) return null;

        return {
            kpis: buildKpis(users, products, orders),
            series: buildSeries(orders, users),
            categories: productsByCategory(products),
            countries: usersByCountry(users),
            statuses: ordersByStatus(orders),
            top: topProducts(orders),
            users,
            products,
            orders,
        };
    }, [users, products, orders]);

    return {
        data,
        isLoading: results.some((result) => result.isLoading),
        error: results.find((result) => result.error)?.error ?? null,
        isFetching: results.some((result) => result.isFetching),
        refetch: () => results.forEach((result) => void result.refetch()),
    };
}
