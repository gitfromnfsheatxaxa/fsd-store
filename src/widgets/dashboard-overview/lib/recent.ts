import type { Order } from '@/src/entities/order';
import type { Product } from '@/src/entities/product';
import type { User } from '@/src/entities/user';

/**
 * The activity feed's selection rule.
 *
 * Lives here rather than in the component for the usual reason (logic is testable without a
 * DOM), and in the widget rather than in `features/analytics` because it is not an aggregation —
 * it is this section's editorial choice about what "recent" means. `features/analytics/lib`
 * answers "what are the numbers?"; this answers "which five rows earn the space?".
 */
const FEED_LENGTH = 5;

/**
 * `[...items]` is load-bearing: these arrays are the TanStack Query cache entries that the
 * Users, Products and Orders tables read from the same keys. `Array.prototype.sort` mutates in
 * place, so sorting the prop directly would silently re-order another page's data — and, because
 * the identity never changes, without any re-render to make the damage visible.
 */
function newestBy<T>(items: T[], timestampOf: (item: T) => string): T[] {
    return [...items]
        .sort((a, b) => Date.parse(timestampOf(b)) - Date.parse(timestampOf(a)))
        .slice(0, FEED_LENGTH);
}

export function newestUsers(users: User[]): User[] {
    return newestBy(users, (user) => user.registeredAt);
}

export function newestProducts(products: Product[]): Product[] {
    return newestBy(products, (product) => product.addedAt);
}

export function newestOrders(orders: Order[]): Order[] {
    return newestBy(orders, (order) => order.createdAt);
}
