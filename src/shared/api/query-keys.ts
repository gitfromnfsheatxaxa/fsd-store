/**
 * Every TanStack Query key in the dashboard is minted here.
 *
 * Keys defined inline at call sites drift: one component caches `['users', page]` and another
 * `['users', { page }]`, so they miss each other's cache and invalidation silently no-ops.
 * A single factory makes the key space greppable and lets a whole branch be invalidated by
 * prefix (`queryKeys.users.all`).
 *
 * Each `list` takes its query as a type parameter rather than importing the entity's `*Query`
 * type. `shared` is the bottom layer and may not know that `entities` exists — importing them
 * here made the leaf depend on the branch (`shared/api` → `entities/*` → `shared/lib`), so
 * nothing that touched `shared` could be reasoned about without dragging all three entity slices
 * along. Inference at the call site is unchanged: `queryKeys.users.list(query)` still carries the
 * exact shape the caller passed, which is all the cache key needs to stay distinct.
 */
export const queryKeys = {
    users: {
        all: ['users'] as const,
        list: <Q>(query: Q) => ['users', 'list', query] as const,
        stats: () => ['users', 'stats'] as const,
    },
    products: {
        all: ['products'] as const,
        list: <Q>(query: Q) => ['products', 'list', query] as const,
        categories: () => ['products', 'categories'] as const,
        stats: () => ['products', 'stats'] as const,
    },
    orders: {
        all: ['orders'] as const,
        list: <Q>(query: Q) => ['orders', 'list', query] as const,
        stats: () => ['orders', 'stats'] as const,
    },
} as const;
