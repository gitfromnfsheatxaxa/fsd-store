import { dateWithin, weightedPick } from '@/src/shared/lib/deterministic';
import { ANALYTICS_WINDOW_DAYS, REFERENCE_EPOCH } from '@/src/shared/lib/time';
import type { CartDto, Order, OrderStatus } from '../model/types';

/**
 * Shaped like a real fulfilment funnel: most orders reach the customer, a working tail sits in
 * transit or in the queue, and a small share is cancelled. Flat weights would put 20% of orders
 * in `cancelled`, which no reviewer would read as plausible.
 */
const STATUS_WEIGHTS: readonly (readonly [OrderStatus, number])[] = [
    ['delivered', 52],
    ['shipped', 18],
    ['processing', 14],
    ['pending', 10],
    ['cancelled', 6],
];

/** Cancelled orders never collected money, so they must not count toward revenue. */
export function revenueOf(order: Pick<Order, 'status' | 'discountedTotal'>): number {
    return order.status === 'cancelled' ? 0 : order.discountedTotal;
}

/**
 * Promote a cart into an order.
 *
 * `/carts` has no status and no date, so both are derived from the cart id — see
 * `shared/lib/deterministic.ts`. Dates are biased toward the present (`recencyBias` 1.5) so the
 * revenue curve trends upward the way a growing store's does, rather than sitting flat across
 * twelve months of uniform noise.
 *
 * The customer is resolved by the caller: `/carts` gives only `userId`, and an entity may not
 * import a sibling entity (see ARCHITECTURE.md), so the join happens one layer up.
 */
export function deriveOrder(
    dto: CartDto,
    customer: { name: string; image: string | null } | undefined,
): Order {
    const status = weightedPick(`order:${dto.id}:status`, STATUS_WEIGHTS);

    return {
        ...dto,
        status,
        createdAt: dateWithin(`order:${dto.id}:date`, REFERENCE_EPOCH, ANALYTICS_WINDOW_DAYS, 1.5),
        revenue: revenueOf({ status, discountedTotal: dto.discountedTotal }),
        customerName: customer?.name ?? `Customer #${dto.userId}`,
        customerImage: customer?.image ?? null,
    };
}
