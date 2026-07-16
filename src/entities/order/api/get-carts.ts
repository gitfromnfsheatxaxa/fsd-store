import { api } from '@/src/shared/api/client';
import { cartsResponseSchema, type CartDto } from '../model/types';

/**
 * `/carts` supports neither search, nor sort, nor filter — only `limit`/`skip`. Paginating on
 * the server would therefore leave every table control unimplemented, so the whole collection
 * (208 carts) is fetched once and the pipeline runs client-side. TanStack Query caches it, and
 * the orders table virtualises the result — this is the one page where a full fetch is
 * unavoidable, which is exactly why it is the one page that virtualises.
 *
 * Raw carts only. Joining a customer onto an order needs the `user` entity, and a slice may not
 * reach for a sibling's internals — so the join happens in `get-orders.ts`, through the `@x`
 * public API `user` publishes for exactly this (`entities/user/@x/order`). Keeping this fetcher
 * ignorant of users is what lets the two be composed there rather than entangled here.
 */
export async function getCarts(): Promise<CartDto[]> {
    const { data } = await api.get('/carts', { params: { limit: 0 } });
    return cartsResponseSchema.parse(data).carts;
}
