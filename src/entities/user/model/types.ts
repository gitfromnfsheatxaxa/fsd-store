import { z } from 'zod';

/**
 * The subset of the dummyjson user we actually consume, parsed at the boundary.
 *
 * `select=` trims the wire payload — a full user record carries `ssn`, `bank`, `macAddress`
 * and a dozen other fields the panel has no business holding. Asking for less is both faster
 * and the correct data-minimisation default.
 */
export const userDtoSchema = z.object({
    id: z.number(),
    firstName: z.string(),
    lastName: z.string(),
    email: z.string(),
    phone: z.string(),
    image: z.string(),
    company: z.object({ name: z.string(), department: z.string(), title: z.string() }),
    address: z.object({ city: z.string(), country: z.string() }),
});

export type UserDto = z.infer<typeof userDtoSchema>;

export const usersResponseSchema = z.object({
    users: z.array(userDtoSchema),
    total: z.number(),
    skip: z.number(),
    limit: z.number(),
});

/** Fields the API can sort on server-side. */
export const USER_SORT_FIELDS = ['firstName', 'lastName', 'email', 'age'] as const;
export type UserSortField = (typeof USER_SORT_FIELDS)[number];

export const USER_STATUSES = ['active', 'inactive', 'pending'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

/** A user as the dashboard uses it: the DTO plus the fields dummyjson does not provide. */
export interface User extends UserDto {
    fullName: string;
    status: UserStatus;
    registeredAt: string;
    orderCount: number;
}

export interface UsersQuery {
    page: number;
    perPage: number;
    search: string;
    sortBy: UserSortField;
    order: 'asc' | 'desc';
    status: UserStatus | 'all';
    country: string | 'all';
}

export interface UsersPage {
    users: User[];
    total: number;
}
