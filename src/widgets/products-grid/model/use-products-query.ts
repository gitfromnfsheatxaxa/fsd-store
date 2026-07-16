'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    PRODUCT_SORT_FIELDS,
    type ProductSortField,
    type ProductsQuery,
} from '@/src/entities/product';
import { PER_PAGE_OPTIONS } from '@/src/features/data-table';
import { useDebouncedValue } from '@/src/shared/hooks/useDebouncedValue';
import { useQueryState } from '@/src/shared/hooks/useQueryState';

/**
 * The products page's URL contract, and the only place a search param becomes a typed query.
 *
 * Everything arriving here is untrusted text: a hand-edited `?perPage=9999` would otherwise
 * reach the API as `limit=9999`, and a `?sortBy=DROP` would reach it as a sort field. Each
 * reader below snaps its param to a known-good value rather than clamping it, because a
 * *clamped* value can still be one no control can display — `?minRating=3.7` would leave the
 * rating select rendering blank, which is the bug this file's `find`-and-fall-back shape exists
 * to prevent.
 */
export const PRODUCTS_DEFAULTS = {
    page: 1,
    /**
     * 12 divides the grid's 2/3/4 column counts evenly and would be the nicer figure, but the
     * shared `TablePagination` offers only [10, 25, 50] and forking it for one page's geometry
     * is not worth a second pagination control. 10 is the honest neighbour: it is in the list,
     * so the per-page select can always show the current value, and the user can always get
     * back to it. See the note in `ProductsGrid`.
     */
    perPage: 10,
    search: '',
    category: 'all',
    sortBy: 'title',
    order: 'asc',
    minPrice: null,
    maxPrice: null,
    minRating: 0,
} satisfies ProductsQuery;

/** The rating floors the filter offers. Exported so the select cannot drift from the parser. */
export const MIN_RATING_OPTIONS = [0, 1, 2, 3, 4] as const;

const TEXT_DEBOUNCE_MS = 300;

type SetParams = ReturnType<typeof useQueryState>['set'];

function toSortField(raw: string): ProductSortField {
    return PRODUCT_SORT_FIELDS.find((field) => field === raw) ?? PRODUCTS_DEFAULTS.sortBy;
}

function toPerPage(raw: number): number {
    return PER_PAGE_OPTIONS.find((option) => option === raw) ?? PRODUCTS_DEFAULTS.perPage;
}

function toMinRating(raw: number): number {
    return MIN_RATING_OPTIONS.find((option) => option === raw) ?? PRODUCTS_DEFAULTS.minRating;
}

/** An absent bound is `null`, not `0` — `0` is a real floor that a moderator can type. */
function toPrice(raw: string): number | null {
    if (raw === '') return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * What a price box becomes in the address bar. Half-typed and nonsense text (`-`, `abc`, a bare
 * minus sign) collapses to no param at all, which is what keeps a mid-typing value from being
 * mistaken for a change worth navigating for.
 */
function toPriceParam(input: string): string {
    const price = toPrice(input);
    return price === null ? '' : String(price);
}

/** Any text is a legal `?q=`, so the search box's param is the text itself. */
function toSearchParam(input: string): string {
    return input;
}

/**
 * One free-text control, and the param that trails it by a debounce.
 *
 * The box owns the text and the URL follows — never the reverse. `useSearchParams` reports a
 * change only once the navigation it came from has committed, so a box bound straight to it
 * loses every character typed while a `router.replace` is still in the air, and rewrites history
 * once per keystroke besides.
 *
 * `committed` is what makes the two effects below cooperate instead of fight. It records the
 * last param *we* wrote, which is the only way to tell our own echo arriving back through the
 * URL from a change that came from outside — a Back press, a pasted link. Without it the echo
 * reads as external, gets adopted back into the box, and clobbers whatever was typed while the
 * write was in flight; Back would be undone the instant it landed.
 */
function useDebouncedParam(
    key: string,
    urlValue: string,
    toParam: (input: string) => string,
    set: SetParams,
) {
    const [input, setInput] = useState(urlValue);
    const committed = useRef(urlValue);
    const param = useDebouncedValue(toParam(input), TEXT_DEBOUNCE_MS);

    useEffect(() => {
        if (param === committed.current) return;
        committed.current = param;
        // Back to page 1, for the same reason as every other filter: narrowing the result set
        // while sitting on page 5 renders an empty grid that reads as "no matches" but means
        // "no page 5".
        set({ [key]: param || null, page: null });
    }, [key, param, set]);

    useEffect(() => {
        if (urlValue === committed.current) return;
        committed.current = urlValue;
        setInput(urlValue);
    }, [urlValue]);

    /** Put a value in the box now, without waiting for the URL to echo it — what Reset needs. */
    const adopt = useCallback((value: string) => {
        committed.current = value;
        setInput(value);
    }, []);

    return [input, setInput, adopt] as const;
}

export interface ProductsQueryState {
    /** The settled URL state, and the only shape that reaches the network. */
    query: ProductsQuery;
    /** Live text of the free-text controls. Their params trail them by one debounce. */
    searchInput: string;
    minPriceInput: string;
    maxPriceInput: string;
    setSearch: (value: string) => void;
    setCategory: (value: string) => void;
    setMinPrice: (value: string) => void;
    setMaxPrice: (value: string) => void;
    setMinRating: (value: string) => void;
    setSort: (value: string) => void;
    toggleOrder: () => void;
    setPage: (page: number) => void;
    setPerPage: (perPage: number) => void;
    reset: () => void;
    /** Something other than the page number differs from the defaults. */
    isDirty: boolean;
}

export function useProductsQuery(): ProductsQueryState {
    const { get, getNumber, set } = useQueryState();

    const page = Math.max(1, Math.trunc(getNumber('page', PRODUCTS_DEFAULTS.page)));
    const perPage = toPerPage(getNumber('perPage', PRODUCTS_DEFAULTS.perPage));
    const search = get('q', PRODUCTS_DEFAULTS.search);
    const category = get('category', PRODUCTS_DEFAULTS.category);
    const sortBy = toSortField(get('sortBy', PRODUCTS_DEFAULTS.sortBy));
    const order = get('order', PRODUCTS_DEFAULTS.order) === 'desc' ? 'desc' : 'asc';
    // Normalised on the way in as well as on the way out, so the box, `committed` and the param
    // are all comparing the same dialect: `?minPrice=00050` and `?minPrice=abc` are otherwise
    // permanently unequal to anything the box could produce, and the effects never settle.
    const minPriceParam = toPriceParam(get('minPrice', ''));
    const maxPriceParam = toPriceParam(get('maxPrice', ''));
    const minRating = toMinRating(getNumber('minRating', PRODUCTS_DEFAULTS.minRating));

    const [searchInput, setSearch, adoptSearch] = useDebouncedParam('q', search, toSearchParam, set);
    const [minPriceInput, setMinPrice, adoptMinPrice] = useDebouncedParam(
        'minPrice',
        minPriceParam,
        toPriceParam,
        set,
    );
    const [maxPriceInput, setMaxPrice, adoptMaxPrice] = useDebouncedParam(
        'maxPrice',
        maxPriceParam,
        toPriceParam,
        set,
    );

    /**
     * Read from the URL, not from the boxes above: the URL is the source of truth and is already
     * a debounce behind them, so this is the settled query by construction. Nothing here needs a
     * second debounce, and a category click — one deliberate act — still lands immediately.
     */
    const query = useMemo<ProductsQuery>(
        () => ({
            page,
            perPage,
            search,
            category,
            sortBy,
            order,
            minPrice: toPrice(minPriceParam),
            maxPrice: toPrice(maxPriceParam),
            minRating,
        }),
        [page, perPage, search, category, sortBy, order, minPriceParam, maxPriceParam, minRating],
    );

    /**
     * Any filter change drops the reader back to page 1. Narrowing 194 products to 3 while
     * sitting on page 5 would otherwise render an empty grid that looks like "no matches" but
     * is really "no page 5".
     */
    const setFilter = useCallback(
        (patch: Record<string, string | number | null>) => set({ ...patch, page: null }),
        [set],
    );

    const setCategory = useCallback((value: string) => setFilter({ category: value }), [setFilter]);

    const setMinRating = useCallback(
        (value: string) => setFilter({ minRating: toMinRating(Number(value)) }),
        [setFilter],
    );

    const setSort = useCallback(
        (value: string) => setFilter({ sortBy: toSortField(value) }),
        [setFilter],
    );

    const toggleOrder = useCallback(
        () => setFilter({ order: order === 'asc' ? 'desc' : 'asc' }),
        [setFilter, order],
    );

    /** Page 1 carries no param: it is the default, and `?page=1` is noise in a shared link. */
    const setPage = useCallback(
        (value: number) => set({ page: value <= PRODUCTS_DEFAULTS.page ? null : value }),
        [set],
    );

    const setPerPage = useCallback(
        (value: number) => setFilter({ perPage: toPerPage(value) }),
        [setFilter],
    );

    const reset = useCallback(() => {
        // Emptied here rather than left to the URL echo: `adopt` moves `committed` with the box,
        // so the cleared boxes are not read back as three fresh keystrokes and re-committed.
        adoptSearch('');
        adoptMinPrice('');
        adoptMaxPrice('');
        set({
            q: null,
            page: null,
            perPage: null,
            category: null,
            sortBy: null,
            order: null,
            minPrice: null,
            maxPrice: null,
            minRating: null,
        });
    }, [set, adoptSearch, adoptMinPrice, adoptMaxPrice]);

    return {
        query,
        searchInput,
        minPriceInput,
        maxPriceInput,
        setSearch,
        setCategory,
        setMinPrice,
        setMaxPrice,
        setMinRating,
        setSort,
        toggleOrder,
        setPage,
        setPerPage,
        reset,
        // The three text controls are judged by what is in the box, not by what the URL has
        // caught up to: Reset is offered for what the reader can see, a debounce before the
        // address bar agrees.
        //
        // The page number is excluded deliberately: "Reset filters" enabled on page 3 of an
        // unfiltered catalogue would promise to undo something the reader never set.
        isDirty:
            searchInput !== PRODUCTS_DEFAULTS.search ||
            minPriceInput !== '' ||
            maxPriceInput !== '' ||
            category !== PRODUCTS_DEFAULTS.category ||
            sortBy !== PRODUCTS_DEFAULTS.sortBy ||
            order !== PRODUCTS_DEFAULTS.order ||
            minRating !== PRODUCTS_DEFAULTS.minRating ||
            perPage !== PRODUCTS_DEFAULTS.perPage,
    };
}
