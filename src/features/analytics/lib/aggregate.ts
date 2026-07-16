import type { Order } from '@/src/entities/order';
import type { Product } from '@/src/entities/product';
import type { User } from '@/src/entities/user';
import { monthBuckets, monthKeyOf } from '@/src/shared/lib/time';
import type { Slice } from '@/src/shared/ui/charts/types';

/**
 * Cross-entity aggregation.
 *
 * This lives in a feature, not an entity, because it reads users *and* products *and* orders,
 * and FSD forbids one entity importing a sibling (see ARCHITECTURE.md). It is also the single
 * source for every figure on the panel: the KPI cards and the charts call the same functions,
 * so a card can never disagree with the chart beneath it.
 *
 * Every function here is pure — data in, numbers out — so the whole layer is unit-testable
 * without a component, a network, or a DOM.
 */

export interface SeriesPoint {
    label: string;
    revenue: number;
    orders: number;
    users: number;
}

/**
 * Re-exported so a caller reads the breakdown builders and their return type from one place. The
 * shape itself is the charts' contract, not this layer's — see `shared/ui/charts/types.ts`.
 */
export type { Slice };

export interface Kpis {
    totalUsers: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
    averageRating: number;
    lowStockCount: number;
    /** Revenue change of the last complete month vs the one before, as a fraction. */
    revenueTrend: number;
}

/** Revenue, order count and signups per month over the analytics window. */
export function buildSeries(orders: Order[], users: User[]): SeriesPoint[] {
    // Unparameterised on purpose: the buckets and the derivation window are the same span by
    // construction (`shared/lib/time.ts`), which is what keeps the bars reconciled with the KPIs.
    const buckets = monthBuckets();
    const index = new Map(buckets.map((bucket) => [bucket.key, { revenue: 0, orders: 0, users: 0 }]));

    for (const order of orders) {
        const bucket = index.get(monthKeyOf(order.createdAt));
        if (!bucket) continue;
        bucket.revenue += order.revenue;
        // Cancelled orders earn no revenue but are still orders that were placed — counting
        // them keeps the order-count series honest about demand.
        bucket.orders += 1;
    }

    for (const user of users) {
        const bucket = index.get(monthKeyOf(user.registeredAt));
        if (bucket) bucket.users += 1;
    }

    return buckets.map((bucket) => {
        const totals = index.get(bucket.key)!;
        return {
            label: bucket.label,
            revenue: Math.round(totals.revenue),
            orders: totals.orders,
            users: totals.users,
        };
    });
}

export function buildKpis(users: User[], products: Product[], orders: Order[]): Kpis {
    const totalRevenue = orders.reduce((sum, order) => sum + order.revenue, 0);
    const ratingSum = products.reduce((sum, product) => sum + product.rating, 0);

    const series = buildSeries(orders, users);
    // The current month is still accruing, so comparing it to a complete month would always
    // show a fake collapse. The trend compares the last two *complete* months.
    const previous = series.at(-3)?.revenue ?? 0;
    const latest = series.at(-2)?.revenue ?? 0;

    return {
        totalUsers: users.length,
        totalProducts: products.length,
        totalOrders: orders.length,
        totalRevenue,
        averageRating: products.length ? ratingSum / products.length : 0,
        lowStockCount: products.filter((product) => product.stockLevel !== 'healthy').length,
        revenueTrend: previous > 0 ? (latest - previous) / previous : 0,
    };
}

/** Group any list into slices by a key, largest first, with a `Other` tail beyond `limit`. */
function toSlices<T>(items: T[], keyOf: (item: T) => string, limit: number): Slice[] {
    const counts = new Map<string, number>();
    for (const item of items) {
        const key = keyOf(item);
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const sorted = [...counts.entries()]
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    if (sorted.length <= limit) return sorted;

    // A pie with 24 slices is a colour-matching puzzle, not a chart. Everything past the top
    // few collapses into one honest `Other` slice that still sums to the true total.
    const head = sorted.slice(0, limit);
    const tail = sorted.slice(limit).reduce((sum, slice) => sum + slice.value, 0);
    return [...head, { name: 'Other', value: tail }];
}

export function productsByCategory(products: Product[], limit = 6): Slice[] {
    return toSlices(products, (product) => product.category, limit);
}

export function usersByCountry(users: User[], limit = 6): Slice[] {
    return toSlices(users, (user) => user.address.country, limit);
}

export function ordersByStatus(orders: Order[]): Slice[] {
    return toSlices(orders, (order) => order.status, 10);
}

export interface TopProduct {
    id: number;
    title: string;
    thumbnail: string;
    unitsSold: number;
    revenue: number;
}

/**
 * Top sellers by units actually shipped. Built from the order lines rather than the product
 * catalogue, because `rating` measures opinion and this measures money.
 */
export function topProducts(orders: Order[], limit = 5): TopProduct[] {
    const totals = new Map<number, TopProduct>();

    for (const order of orders) {
        if (order.status === 'cancelled') continue;

        for (const line of order.products) {
            const existing = totals.get(line.id);
            if (existing) {
                existing.unitsSold += line.quantity;
                existing.revenue += line.discountedTotal;
            } else {
                totals.set(line.id, {
                    id: line.id,
                    title: line.title,
                    thumbnail: line.thumbnail,
                    unitsSold: line.quantity,
                    revenue: line.discountedTotal,
                });
            }
        }
    }

    return [...totals.values()]
        .sort((a, b) => b.unitsSold - a.unitsSold)
        .slice(0, limit)
        .map((product) => ({ ...product, revenue: Math.round(product.revenue) }));
}
