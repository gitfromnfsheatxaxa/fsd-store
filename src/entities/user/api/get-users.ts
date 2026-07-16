import { api } from '@/src/shared/api/client';
import { deriveUser } from '../lib/derive';
import { usersResponseSchema, type User, type UsersPage, type UsersQuery } from '../model/types';

/** Only the fields the panel renders — see `model/types.ts` for why the payload is trimmed. */
const SELECT = 'firstName,lastName,email,phone,image,company,address';

/**
 * `status` and `country` are not filterable server-side: `status` is derived here and does not
 * exist upstream, and dummyjson exposes no filter for the nested `address.country`. When either
 * is active the whole collection (208 users) is pulled once and the pipeline runs client-side —
 * otherwise paginating on the server would produce a page of 10 that then filters down to 3,
 * with a total that lies.
 *
 * With no derived filter active, pagination/search/sort all run server-side and only one page
 * crosses the wire. The cost of the client-side path is one ~200KB response that TanStack Query
 * then caches; the cost of getting it wrong is a table that miscounts.
 */
function needsClientPipeline(query: UsersQuery): boolean {
    return query.status !== 'all' || query.country !== 'all';
}

async function fetchUsers(params: Record<string, string | number>): Promise<{ users: User[]; total: number }> {
    const search = typeof params.q === 'string' && params.q.length > 0;
    const { data } = await api.get(search ? '/users/search' : '/users', { params });
    const parsed = usersResponseSchema.parse(data);
    return { users: parsed.users.map(deriveUser), total: parsed.total };
}

export async function getUsers(query: UsersQuery): Promise<UsersPage> {
    const { page, perPage, search, sortBy, order, status, country } = query;

    if (!needsClientPipeline(query)) {
        return fetchUsers({
            limit: perPage,
            skip: (page - 1) * perPage,
            select: SELECT,
            sortBy,
            order,
            ...(search ? { q: search } : {}),
        });
    }

    const { users } = await fetchUsers({
        limit: 0,
        select: SELECT,
        sortBy,
        order,
        ...(search ? { q: search } : {}),
    });

    const filtered = users.filter(
        (user) =>
            (status === 'all' || user.status === status) &&
            (country === 'all' || user.address.country === country),
    );

    return {
        users: filtered.slice((page - 1) * perPage, page * perPage),
        total: filtered.length,
    };
}

/** The full collection, used for the country facet and the dashboard's cross-entity analytics. */
export async function getAllUsers(): Promise<User[]> {
    const { users } = await fetchUsers({ limit: 0, select: SELECT });
    return users;
}
