import { describe, expect, it } from 'vitest';
import type { Order } from '@/src/entities/order';
import type { Product } from '@/src/entities/product';
import type { User } from '@/src/entities/user';
import { dateWithin } from '@/src/shared/lib/deterministic';
import {
    ANALYTICS_WINDOW_DAYS,
    monthBuckets,
    monthKeyOf,
    REFERENCE_EPOCH,
} from '@/src/shared/lib/time';
import {
    buildKpis,
    buildSeries,
    ordersByStatus,
    productsByCategory,
    topProducts,
    usersByCountry,
} from './aggregate';

/**
 * The aggregation layer is where a dashboard actually lies to you. A KPI that disagrees with
 * the chart beneath it, revenue that quietly counts cancelled orders, a pie whose slices do not
 * sum to the total — none of those throw. They just render a plausible wrong number. These
 * tests are the only thing standing between that and a moderator acting on it.
 *
 * Builders below are minimal, not realistic: each test states its own fixture so a failure
 * points at one behaviour instead of a shared blob.
 */

const monthsAgo = (count: number): string => {
    const anchor = new Date(REFERENCE_EPOCH);
    return new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - count, 15)).toISOString();
};

function makeUser(over: Partial<User> = {}): User {
    return {
        id: 1,
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        phone: '+1 555',
        image: '',
        company: { name: 'Analytical', department: 'Eng', title: 'Lead' },
        address: { city: 'London', country: 'United Kingdom' },
        fullName: 'Ada Lovelace',
        status: 'active',
        registeredAt: monthsAgo(1),
        orderCount: 3,
        ...over,
    };
}

function makeProduct(over: Partial<Product> = {}): Product {
    return {
        id: 1,
        title: 'Thing',
        category: 'beauty',
        price: 100,
        discountPercentage: 0,
        rating: 4,
        stock: 50,
        thumbnail: '',
        finalPrice: 100,
        stockLevel: 'healthy',
        addedAt: monthsAgo(1),
        ...over,
    };
}

function makeOrder(over: Partial<Order> = {}): Order {
    const base: Order = {
        id: 1,
        products: [],
        total: 100,
        discountedTotal: 90,
        userId: 1,
        totalProducts: 1,
        totalQuantity: 1,
        status: 'delivered',
        createdAt: monthsAgo(1),
        revenue: 90,
        customerName: 'Ada Lovelace',
        customerImage: null,
    };
    return { ...base, ...over };
}

describe('buildKpis', () => {
    it('counts each collection', () => {
        const kpis = buildKpis(
            [makeUser({ id: 1 }), makeUser({ id: 2 })],
            [makeProduct({ id: 1 })],
            [makeOrder({ id: 1 }), makeOrder({ id: 2 }), makeOrder({ id: 3 })],
        );

        expect(kpis.totalUsers).toBe(2);
        expect(kpis.totalProducts).toBe(1);
        expect(kpis.totalOrders).toBe(3);
    });

    it('sums revenue from the revenue field, not the list total', () => {
        // `total` is the pre-discount list price. Billing it would overstate revenue by the
        // average discount on every chart in the app.
        const kpis = buildKpis([], [], [makeOrder({ total: 500, discountedTotal: 400, revenue: 400 })]);
        expect(kpis.totalRevenue).toBe(400);
    });

    it('excludes cancelled orders from revenue but still counts them as orders', () => {
        const kpis = buildKpis(
            [],
            [],
            [
                makeOrder({ id: 1, revenue: 100 }),
                makeOrder({ id: 2, status: 'cancelled', revenue: 0, discountedTotal: 999 }),
            ],
        );

        expect(kpis.totalRevenue).toBe(100);
        // Demand is still demand — a cancelled order was still placed.
        expect(kpis.totalOrders).toBe(2);
    });

    it('averages ratings across the catalogue', () => {
        const kpis = buildKpis(
            [],
            [makeProduct({ id: 1, rating: 3 }), makeProduct({ id: 2, rating: 5 })],
            [],
        );
        expect(kpis.averageRating).toBe(4);
    });

    it('does not divide by zero on an empty catalogue', () => {
        expect(buildKpis([], [], []).averageRating).toBe(0);
    });

    it('counts low stock and out of stock together', () => {
        const kpis = buildKpis(
            [],
            [
                makeProduct({ id: 1, stockLevel: 'healthy' }),
                makeProduct({ id: 2, stockLevel: 'low' }),
                makeProduct({ id: 3, stockLevel: 'out' }),
            ],
            [],
        );
        // Both are a restock task; only 'healthy' is not.
        expect(kpis.lowStockCount).toBe(2);
    });

    it('reports no trend when the baseline month earned nothing', () => {
        // Guards a division by zero that would render `Infinity%` on the revenue card.
        expect(buildKpis([], [], []).revenueTrend).toBe(0);
    });

    it('compares the last two complete months, ignoring the current partial one', () => {
        // The current month is still accruing; including it would always show a fake collapse.
        const kpis = buildKpis(
            [],
            [],
            [
                makeOrder({ id: 1, createdAt: monthsAgo(2), revenue: 100 }),
                makeOrder({ id: 2, createdAt: monthsAgo(1), revenue: 150 }),
                makeOrder({ id: 3, createdAt: monthsAgo(0), revenue: 1 }),
            ],
        );

        expect(kpis.revenueTrend).toBeCloseTo(0.5, 5);
    });
});

describe('buildSeries', () => {
    it('returns twelve month buckets, oldest first', () => {
        const series = buildSeries([], []);
        expect(series).toHaveLength(12);
        expect(series.every((point) => typeof point.label === 'string')).toBe(true);
    });

    it('buckets revenue, orders and signups into the right month', () => {
        const series = buildSeries(
            [makeOrder({ createdAt: monthsAgo(1), revenue: 500 })],
            [makeUser({ registeredAt: monthsAgo(1) })],
        );

        const lastComplete = series.at(-2)!;
        expect(lastComplete.revenue).toBe(500);
        expect(lastComplete.orders).toBe(1);
        expect(lastComplete.users).toBe(1);
    });

    it('silently drops records outside the window instead of throwing', () => {
        const series = buildSeries([makeOrder({ createdAt: monthsAgo(60), revenue: 9999 })], []);
        expect(series.reduce((sum, point) => sum + point.revenue, 0)).toBe(0);
    });

    it('reconciles with the revenue KPI', () => {
        // The invariant that matters most: the card and the chart read the same source, so they
        // can never disagree on screen.
        const orders = [
            makeOrder({ id: 1, createdAt: monthsAgo(1), revenue: 100 }),
            makeOrder({ id: 2, createdAt: monthsAgo(3), revenue: 250 }),
        ];

        const seriesTotal = buildSeries(orders, []).reduce((sum, point) => sum + point.revenue, 0);
        expect(seriesTotal).toBe(buildKpis([], [], orders).totalRevenue);
    });

    /**
     * The test above reconciles *handcrafted* mid-month dates, which are in-bucket by
     * construction — so it cannot see a window/bucket misalignment. These two drive the real
     * derivation instead, which is the only thing the running app actually calls.
     *
     * They are here because a 365-day window against 12 calendar-month buckets genuinely drifted:
     * every order derived into the days before the oldest bucket start counted toward the KPI
     * card and appeared in no bar, so the chart silently under-reported the tile above it.
     */
    it('buckets every derived date — the window cannot reach before the oldest bucket', () => {
        const derived = Array.from({ length: 400 }, (_, index) =>
            dateWithin(`order:${index}:date`, REFERENCE_EPOCH, ANALYTICS_WINDOW_DAYS, 1.5),
        );

        const keys = new Set(monthBuckets().map((bucket) => bucket.key));
        const orphans = derived.filter((iso) => !keys.has(monthKeyOf(iso)));

        expect(orphans).toEqual([]);
    });

    it('reconciles the series with the KPI over derived dates, not just tidy ones', () => {
        const orders = Array.from({ length: 400 }, (_, index) =>
            makeOrder({
                id: index,
                createdAt: dateWithin(`order:${index}:date`, REFERENCE_EPOCH, ANALYTICS_WINDOW_DAYS, 1.5),
                revenue: 10,
            }),
        );

        const seriesTotal = buildSeries(orders, []).reduce((sum, point) => sum + point.orders, 0);
        expect(seriesTotal).toBe(buildKpis([], [], orders).totalOrders);
    });
});

describe('slice builders', () => {
    it('groups products by category, largest first', () => {
        const slices = productsByCategory([
            makeProduct({ id: 1, category: 'beauty' }),
            makeProduct({ id: 2, category: 'laptops' }),
            makeProduct({ id: 3, category: 'laptops' }),
        ]);

        expect(slices[0]).toEqual({ name: 'laptops', value: 2 });
        expect(slices[1]).toEqual({ name: 'beauty', value: 1 });
    });

    it('collapses the tail into `Other` beyond the limit', () => {
        // A 24-slice pie is a colour-matching puzzle. The tail collapses, but the total must
        // still be honest.
        const products = Array.from({ length: 10 }, (_, index) =>
            makeProduct({ id: index, category: `cat-${index}` }),
        );

        const slices = productsByCategory(products, 3);
        expect(slices).toHaveLength(4);
        expect(slices.at(-1)!.name).toBe('Other');
        expect(slices.reduce((sum, slice) => sum + slice.value, 0)).toBe(10);
    });

    it('does not add an `Other` slice when everything fits', () => {
        const slices = productsByCategory([makeProduct({ category: 'beauty' })], 6);
        expect(slices.map((slice) => slice.name)).not.toContain('Other');
    });

    it('groups users by country', () => {
        const slices = usersByCountry([
            makeUser({ id: 1, address: { city: 'A', country: 'Japan' } }),
            makeUser({ id: 2, address: { city: 'B', country: 'Japan' } }),
            makeUser({ id: 3, address: { city: 'C', country: 'Peru' } }),
        ]);

        expect(slices[0]).toEqual({ name: 'Japan', value: 2 });
    });

    it('groups orders by status', () => {
        const slices = ordersByStatus([
            makeOrder({ id: 1, status: 'delivered' }),
            makeOrder({ id: 2, status: 'cancelled' }),
        ]);

        expect(slices.reduce((sum, slice) => sum + slice.value, 0)).toBe(2);
    });
});

describe('topProducts', () => {
    const line = (id: number, title: string, quantity: number, discountedTotal: number) => ({
        id,
        title,
        price: 10,
        quantity,
        total: quantity * 10,
        discountedTotal,
        thumbnail: '',
    });

    it('sums quantities for a product across orders', () => {
        const top = topProducts([
            makeOrder({ id: 1, products: [line(7, 'Widget', 3, 30)] }),
            makeOrder({ id: 2, products: [line(7, 'Widget', 2, 20)] }),
        ]);

        expect(top).toHaveLength(1);
        expect(top[0]).toMatchObject({ id: 7, unitsSold: 5, revenue: 50 });
    });

    it('ignores cancelled orders', () => {
        // Nothing shipped and nothing was collected, so it is not a "top seller".
        const top = topProducts([
            makeOrder({ id: 1, products: [line(7, 'Widget', 3, 30)] }),
            makeOrder({ id: 2, status: 'cancelled', products: [line(7, 'Widget', 99, 990)] }),
        ]);

        expect(top[0].unitsSold).toBe(3);
    });

    it('ranks by units sold, descending', () => {
        const top = topProducts([
            makeOrder({ id: 1, products: [line(1, 'Few', 1, 10), line(2, 'Many', 9, 90)] }),
        ]);

        expect(top.map((product) => product.id)).toEqual([2, 1]);
    });

    it('honours the limit', () => {
        const products = Array.from({ length: 12 }, (_, index) =>
            line(index, `P${index}`, index + 1, 10),
        );
        expect(topProducts([makeOrder({ products })], 5)).toHaveLength(5);
    });

    it('returns an empty list rather than throwing when there are no orders', () => {
        expect(topProducts([])).toEqual([]);
    });
});
