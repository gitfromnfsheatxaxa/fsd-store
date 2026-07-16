import { getAllUsers } from '@/src/entities/user/@x/order';
import { deriveOrder } from '../lib/derive';
import type { Order } from '../model/types';
import { getCarts } from './get-carts';

/**
 * An order is a cart plus its customer.
 *
 * `/carts` returns only a `userId`, so the customer name the TZ asks for («Покупателя») is
 * joined from `/users` via the `@x` cross-import. The two fetches run concurrently, and both
 * responses are already in TanStack Query's cache for every other page that needs them — so
 * the orders table and the analytics page share one pair of requests, not four.
 */
export async function getOrders(): Promise<Order[]> {
    const [carts, users] = await Promise.all([getCarts(), getAllUsers()]);

    const byId = new Map(users.map((user) => [user.id, { name: user.fullName, image: user.image }]));

    return carts.map((cart) => deriveOrder(cart, byId.get(cart.userId)));
}
