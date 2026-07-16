'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    getAllUsers,
    getUsers,
    USER_SORT_FIELDS,
    USER_STATUSES,
    type User,
    type UserSortField,
    type UsersQuery,
    type UserStatus,
} from '@/src/entities/user';
import { PER_PAGE_OPTIONS, type SortOrder } from '@/src/features/data-table';
import { queryKeys } from '@/src/shared/api/query-keys';
import { useDebouncedValue } from '@/src/shared/hooks/useDebouncedValue';
import { useQueryState } from '@/src/shared/hooks/useQueryState';

export const DEFAULT_PER_PAGE = 10;
const DEFAULT_PAGE = 1;
const DEFAULT_SORT_BY: UserSortField = 'firstName';
const DEFAULT_ORDER: SortOrder = 'asc';

/** A stable identity for "no rows yet", so the hooks reading it are not re-run every render. */
const NO_USERS: User[] = [];

/**
 * The URL is user-editable and outlives every assumption made about it: `?perPage=99999` becomes
 * `limit=99999` on the wire, `?sortBy=ssn` asks the API to order by a field the panel
 * deliberately never requests, and `?page=-3` computes a negative `skip`. Each value is
 * validated on read, so the rest of the widget only ever sees a legal `UsersQuery` and the
 * `<select>`s can never be handed a value none of their options carry.
 */
function parseSortBy(raw: string): UserSortField {
    return (USER_SORT_FIELDS as readonly string[]).includes(raw) ? (raw as UserSortField) : DEFAULT_SORT_BY;
}

function parseStatus(raw: string): UserStatus | 'all' {
    return (USER_STATUSES as readonly string[]).includes(raw) ? (raw as UserStatus) : 'all';
}

function parsePerPage(raw: number): number {
    return (PER_PAGE_OPTIONS as readonly number[]).includes(raw) ? raw : DEFAULT_PER_PAGE;
}

/** dummyjson exposes no facet endpoint, so the country filter's options are derived here. */
function uniqueCountries(users: User[]): string[] {
    return [...new Set(users.map((user) => user.address.country))].sort((a, b) => a.localeCompare(b));
}

/**
 * Everything the users table knows.
 *
 * The whole model sits here rather than in the component for one reason: the table's state is a
 * derivation of the URL, and mixing that derivation into JSX is how a filter ends up resetting
 * the page on one code path and not another. The component below only composes.
 */
export function useUsersQuery() {
    const { get, getNumber, set } = useQueryState();

    const page = Math.max(DEFAULT_PAGE, Math.trunc(getNumber('page', DEFAULT_PAGE)));
    const perPage = parsePerPage(getNumber('perPage', DEFAULT_PER_PAGE));
    const sortBy = parseSortBy(get('sortBy', DEFAULT_SORT_BY));
    const order: SortOrder = get('order', DEFAULT_ORDER) === 'desc' ? 'desc' : 'asc';
    const status = parseStatus(get('status', 'all'));
    // Any string is legal here — the options are data, not an enum. An unknown country simply
    // filters to nothing, which the empty state already explains.
    const country = get('country', 'all');

    const urlSearch = get('q', '');
    const [searchInput, setSearchInput] = useState(urlSearch);
    const debouncedSearch = useDebouncedValue(searchInput, 300);

    // The value the box and the URL last agreed on. Without it the two effects below fight:
    // adopting a URL change would look like a keystroke and be pushed straight back, so pressing
    // Back to undo a search would be reverted the instant it landed.
    const settled = useRef(urlSearch);

    useEffect(() => {
        if (debouncedSearch === settled.current) return;
        settled.current = debouncedSearch;
        set({ q: debouncedSearch || null, page: null });
    }, [debouncedSearch, set]);

    useEffect(() => {
        if (urlSearch === settled.current) return;
        settled.current = urlSearch;
        setSearchInput(urlSearch);
    }, [urlSearch]);

    // Keyed on the URL's search, not the box's: the URL is the source of truth, and it is
    // already debounced by the effect above.
    const query = useMemo<UsersQuery>(
        () => ({ page, perPage, search: urlSearch, sortBy, order, status, country }),
        [page, perPage, urlSearch, sortBy, order, status, country],
    );

    const usersQuery = useQuery({
        queryKey: queryKeys.users.list(query),
        queryFn: () => getUsers(query),
        // Without this every page change unmounts the rows for a skeleton and the reader loses
        // their place; with it the previous page stays put, dimmed, until the next one lands.
        placeholderData: keepPreviousData,
    });

    // Shares a cache entry with the dashboard's analytics — the collection is fetched once per
    // session regardless of which page asks for it first.
    const facetsQuery = useQuery({ queryKey: queryKeys.users.stats(), queryFn: getAllUsers });
    const countryOptions = useMemo(
        () => uniqueCountries(facetsQuery.data ?? NO_USERS),
        [facetsQuery.data],
    );

    /** Any change to what is shown resets to page 1 — page 7 of a 2-page result is a dead end. */
    const onSort = useCallback(
        (field: string) => {
            const nextOrder: SortOrder = field === sortBy && order === 'asc' ? 'desc' : 'asc';
            set({
                sortBy: field === DEFAULT_SORT_BY ? null : field,
                order: nextOrder === DEFAULT_ORDER ? null : nextOrder,
                page: null,
            });
        },
        [sortBy, order, set],
    );

    const onPageChange = useCallback(
        (next: number) => set({ page: next === DEFAULT_PAGE ? null : next }),
        [set],
    );

    const onPerPageChange = useCallback(
        (next: number) => set({ perPage: next === DEFAULT_PER_PAGE ? null : next, page: null }),
        [set],
    );

    const onStatusChange = useCallback(
        (next: string) => set({ status: next === 'all' ? null : next, page: null }),
        [set],
    );

    const onCountryChange = useCallback(
        (next: string) => set({ country: next === 'all' ? null : next, page: null }),
        [set],
    );

    const reset = useCallback(() => {
        setSearchInput('');
        settled.current = '';
        set({ q: null, page: null, perPage: null, sortBy: null, order: null, status: null, country: null });
    }, [set]);

    const isDirty =
        urlSearch !== '' ||
        status !== 'all' ||
        country !== 'all' ||
        sortBy !== DEFAULT_SORT_BY ||
        order !== DEFAULT_ORDER ||
        page !== DEFAULT_PAGE ||
        perPage !== DEFAULT_PER_PAGE;

    return {
        users: usersQuery.data?.users ?? NO_USERS,
        total: usersQuery.data?.total ?? 0,
        isLoading: usersQuery.isLoading,
        isFetching: usersQuery.isFetching,
        /** True while the rows on screen belong to the *previous* query. */
        isPlaceholder: usersQuery.isPlaceholderData,
        error: usersQuery.error,
        refetch: usersQuery.refetch,

        searchInput,
        onSearchChange: setSearchInput,

        page,
        perPage,
        sortBy,
        order,
        status,
        country,
        countryOptions,

        onSort,
        onPageChange,
        onPerPageChange,
        onStatusChange,
        onCountryChange,

        reset,
        isDirty,
    };
}
