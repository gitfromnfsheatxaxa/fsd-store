'use client';

import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, PackageSearch, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId } from 'react';
import { cn } from '@/lib/utils';
import {
    getCategories,
    getProducts,
    PRODUCT_SORT_FIELDS,
    type Product,
    type ProductsPage,
    type ProductSortField,
} from '@/src/entities/product';
import { TablePagination, TableToolbar } from '@/src/features/data-table';
import { queryKeys } from '@/src/shared/api/query-keys';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { SelectField } from '@/src/shared/ui/Field';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import {
    EmptyState,
    ErrorState,
    Skeleton,
    SkeletonRegion,
} from '@/src/shared/ui/states/QueryStates';
import {
    MIN_RATING_OPTIONS,
    PRODUCTS_DEFAULTS,
    useProductsQuery,
    type ProductsQueryState,
} from '../model/use-products-query';
import { ProductTile, ProductTileSkeleton } from './ProductTile';

/**
 * A grid, not a table — the deliberate difference from Users and Orders. A user is a record you
 * read across; a product is a thing you recognise. Defined once here so the live grid and both
 * skeletons can never drift into different column rhythms.
 */
const GRID_CLASS = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

/** Sort fields are API contract; these are their labels. `satisfies` keeps both sides honest. */
const SORT_LABEL_KEYS = {
    title: 'name',
    price: 'price',
    rating: 'rating',
    stock: 'stock',
} as const satisfies Record<ProductSortField, string>;

interface PriceInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
}

/**
 * A price bound.
 *
 * `shared/ui/Field` ships a SearchField and a SelectField but no NumberField, so the field
 * dialect is repeated here rather than invented — see the note in the handover.
 *
 * The value is the box's own text, not the parsed number round-tripped back through the URL: a
 * number would erase the half-typed states a person passes through on the way to one. Typing
 * «19.99» goes through «19.» — which parses to 19 and would redraw the box as «19», moving the
 * caret out from under the next keystroke.
 *
 * The native spinners are hidden: each click would step the value by a cent and fire a
 * debounced request, and nobody reaches a price bound one cent at a time.
 */
function PriceInput({ label, value, onChange }: PriceInputProps) {
    const id = useId();

    return (
        <div className="min-w-0">
            <label htmlFor={id} className="sr-only">
                {label}
            </label>
            <input
                id={id}
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                value={value}
                placeholder={label}
                onChange={(event) => onChange(event.target.value)}
                className={cn(
                    'h-8 w-24 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)]',
                    'bg-[var(--color-bg-card)] px-2 text-xs text-[var(--color-text-primary)]',
                    'transition-colors duration-150 placeholder:text-[var(--color-text-muted)]',
                    'hover:border-[var(--color-accent)]/60',
                    'focus-visible:border-[var(--color-accent)] focus-visible:ring-2',
                    'focus-visible:ring-[var(--color-accent)]/30 focus-visible:outline-none',
                    '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
                    '[&::-webkit-outer-spin-button]:appearance-none',
                )}
            />
        </div>
    );
}

function Filters({ state, categories }: { state: ProductsQueryState; categories: string[] }) {
    const t = useTranslations('products');
    // Everything but the two price boxes is a single deliberate act — a click — so these read
    // the settled URL directly. Only the free-text controls need a box of their own to type in.
    const { query } = state;

    return (
        <div className="flex flex-1 flex-wrap items-center gap-2">
            <SelectField
                label={t('category')}
                value={query.category}
                onChange={(event) => state.setCategory(event.target.value)}
                className="w-full sm:w-36"
            >
                <option value="all">{t('allCategories')}</option>
                {categories.map((category) => (
                    <option key={category} value={category}>
                        {category}
                    </option>
                ))}
            </SelectField>

            {/* The two bounds are one filter; the group tells a screen reader that before it
                reads two lone number fields. */}
            <div role="group" aria-label={t('priceRange')} className="flex items-center gap-2">
                <PriceInput
                    label={t('minPrice')}
                    value={state.minPriceInput}
                    onChange={state.setMinPrice}
                />
                <span aria-hidden className="text-xs text-[var(--color-text-muted)]">
                    –
                </span>
                <PriceInput
                    label={t('maxPrice')}
                    value={state.maxPriceInput}
                    onChange={state.setMaxPrice}
                />
            </div>

            <SelectField
                label={t('minRating')}
                value={query.minRating}
                onChange={(event) => state.setMinRating(event.target.value)}
                className="w-28"
            >
                {MIN_RATING_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                        {option === 0 ? t('anyRating') : `${option}+`}
                    </option>
                ))}
            </SelectField>

            <SelectField
                label={t('sortBy')}
                value={query.sortBy}
                onChange={(event) => state.setSort(event.target.value)}
                className="w-28"
            >
                {PRODUCT_SORT_FIELDS.map((field) => (
                    <option key={field} value={field}>
                        {t(SORT_LABEL_KEYS[field])}
                    </option>
                ))}
            </SelectField>

            {/* The icon shows the current direction; the label names what a click would do. There
                is no third "unsorted" state to represent — a grid is always in some order. */}
            <AdminButton
                variant="outline"
                size="icon-sm"
                onClick={state.toggleOrder}
                aria-label={query.order === 'asc' ? t('sortDescending') : t('sortAscending')}
                title={query.order === 'asc' ? t('sortDescending') : t('sortAscending')}
            >
                {query.order === 'asc' ? <ArrowUp aria-hidden /> : <ArrowDown aria-hidden />}
            </AdminButton>
        </div>
    );
}

function GridSkeleton({ count }: { count: number }) {
    const t = useTranslations('products');

    return (
        <SkeletonRegion label={t('loading')}>
            <div className={GRID_CLASS}>
                {Array.from({ length: count }, (_, index) => (
                    <ProductTileSkeleton key={index} />
                ))}
            </div>
        </SkeletonRegion>
    );
}

export function ProductsGrid() {
    const t = useTranslations('products');
    const state = useProductsQuery();

    const products = useQuery({
        queryKey: queryKeys.products.list(state.query),
        queryFn: () => getProducts(state.query),
        // Paging a grid of images that blanks to a skeleton between pages reads as a flicker.
        // Holding the previous page until the next resolves keeps the wall of products stable.
        placeholderData: keepPreviousData,
    });

    // A failed category list must not take the page down with it: search, price, rating and
    // paging all still work, so the select degrades to «All categories» and the rest stands.
    const categories = useQuery({
        queryKey: queryKeys.products.categories(),
        queryFn: getCategories,
    });

    const { page, perPage } = state.query;
    const { setPage } = state;
    const total = products.data?.total ?? 0;
    const pageCount = Math.max(1, Math.ceil(total / perPage));
    // Clamped for the pager as well as corrected below, because the correction cannot land until
    // after this paint and «99 / 20» is not a thing to show even once. It also means the pager
    // points somewhere real on its own merits: it is the control the reader would reach for to
    // escape, and it must not depend on the effect having run first.
    const visiblePage = Math.min(page, pageCount);

    /**
     * A `?page=` past the end of the results is a dead end with no way out. The grid comes back
     * empty, the empty state blames a filter that is not the reason, and Reset excludes the page
     * by design — so every control that could rescue the reader is absent or lying, and the URL
     * keeps claiming a page that does not exist for as long as the link survives.
     *
     * Orders clamps the same overshoot before it ever renders, because it holds the whole
     * collection. Here the total exists only once the response lands, so the correction has to
     * follow it rather than precede it: one wasted request, once, in exchange for a URL that is
     * true and a page the reader can act on.
     */
    useEffect(() => {
        if (!products.data) return;
        if (page > pageCount) setPage(pageCount);
    }, [products.data, page, pageCount, setPage]);

    return (
        <Panel>
            <PanelHeader title={t('title')} description={t('subtitle')} />

            <TableToolbar<Product>
                search={state.searchInput}
                onSearchChange={state.setSearch}
                searchLabel={t('searchPlaceholder')}
                filters={<Filters state={state} categories={categories.data ?? []} />}
                onReset={state.reset}
                isDirty={state.isDirty}
            />

            <div className="p-3 md:p-4">
                <Body state={state} products={products} />
            </div>

            {/* Keyed on the total, not on the products in hand: a page that overshot has no
                products but plenty of results, and hiding the pager there removes the one control
                that would take the reader back to them. It disappears only when there is genuinely
                nothing to page through. */}
            {total > 0 && (
                <TablePagination
                    page={visiblePage}
                    perPage={perPage}
                    total={total}
                    onPageChange={setPage}
                    onPerPageChange={state.setPerPage}
                />
            )}
        </Panel>
    );
}

interface BodyProps {
    state: ProductsQueryState;
    products: UseQueryResult<ProductsPage>;
}

function Body({ state, products }: BodyProps) {
    const t = useTranslations('products');
    const tc = useTranslations('common');

    if (products.isLoading) return <GridSkeleton count={state.query.perPage} />;

    // Shown even when a stale page is in hand: that page answers a different question than the
    // filters now on screen, so leaving it up would attribute one query's products to another.
    if (products.error) {
        return (
            <ErrorState
                error={products.error}
                onRetry={() => void products.refetch()}
                retrying={products.isFetching}
            />
        );
    }

    // An empty page of a result set that is not empty means the `?page=` overshot the end, and
    // the clamp in `ProductsGrid` is already on its way to the last real page. This frame is a
    // wait, not an answer: «no products match» would name a filter that is not the reason and
    // send the reader off to clear filters that are working perfectly.
    if (products.data && products.data.products.length === 0 && products.data.total > 0) {
        return <GridSkeleton count={state.query.perPage} />;
    }

    if (!products.data || products.data.products.length === 0) {
        return (
            <EmptyState
                icon={PackageSearch}
                title={t('empty')}
                description={t('emptyHint')}
                action={
                    state.isDirty ? (
                        <AdminButton variant="outline" size="sm" onClick={state.reset}>
                            <RotateCcw aria-hidden />
                            {tc('reset')}
                        </AdminButton>
                    ) : undefined
                }
            />
        );
    }

    return (
        <div
            className={cn(
                GRID_CLASS,
                'transition-opacity duration-150',
                // The dim is the only signal that a filter landed but its page has not: the
                // grid below is last query's answer.
                products.isPlaceholderData && 'opacity-55',
            )}
            aria-busy={products.isPlaceholderData || undefined}
        >
            {products.data.products.map((product) => (
                <ProductTile key={product.id} product={product} />
            ))}
        </div>
    );
}

/**
 * The page-level fallback, shaped like the whole composition rather than the grid alone —
 * `useSearchParams` client-renders everything below the Suspense boundary, so the panel and its
 * toolbar are absent from the first paint too, and a fallback that skipped them would jump.
 */
export function ProductsGridSkeleton() {
    return (
        <Panel>
            <div className="space-y-2 border-b border-[var(--color-border)] px-4 py-3.5 md:px-5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-44" />
            </div>
            <div className="border-b border-[var(--color-border)] px-4 py-3">
                <Skeleton className="h-8 w-full sm:w-56" />
            </div>
            <div className="p-3 md:p-4">
                <GridSkeleton count={PRODUCTS_DEFAULTS.perPage} />
            </div>
        </Panel>
    );
}
