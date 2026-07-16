/**
 * Cross-import API exposed *specifically* to `entities/order` — FSD's `@x` notation.
 *
 * Entities may not import one another through their normal public API, because that is how a
 * dependency graph quietly becomes a cycle. But an order genuinely has a customer, and denying
 * that would mean either duplicating the user fetch or pushing the join so far up that two
 * different features each re-implement it.
 *
 * `@x` is the sanctioned escape hatch: it makes the coupling explicit and directional. The
 * filename is the *consumer* — this file says "user, as order is allowed to see it", and
 * nothing else may import it. `entities/user` still may not import `entities/order`.
 */
export { getAllUsers } from '../api/get-users';
export type { User } from '../model/types';
