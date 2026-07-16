import { api } from '@/src/shared/api/client';
import { z } from 'zod';
import { deriveProduct } from '../lib/derive';
import {
    productsResponseSchema,
    type Product,
    type ProductsPage,
    type ProductsQuery,
} from '../model/types';

const SELECT = 'title,category,price,discountPercentage,rating,stock,brand,thumbnail,availabilityStatus';

/**
 * dummyjson can search, sort and paginate products, and can filter by category — but it has no
 * price or rating filter, and its three list paths are mutually exclusive. When a filter cannot
 * run upstream the collection (194 products) is fetched once and narrowed client-side, for the
 * same reason as the users table: a server page filtered after the fact reports a total that
 * lies. See `entities/user/api/get-users.ts`.
 */
function needsClientPipeline(query: ProductsQuery): boolean {
    return (
        query.minPrice !== null ||
        query.maxPrice !== null ||
        query.minRating > 0 ||
        // `/products/search` takes no category param and `/products/category/x` takes no `q`,
        // so search+category is the one combination only this pipeline can satisfy.
        (query.search !== '' && query.category !== 'all')
    );
}

/**
 * dummyjson exposes search, category and plain list at three different paths, and only one can
 * be addressed per request. Search wins because it is the narrower signal; the category is then
 * re-applied client-side by `getProducts` — never silently dropped.
 */
function endpointFor(search: string, category: string): string {
    if (search) return '/products/search';
    if (category !== 'all') return `/products/category/${category}`;
    return '/products';
}

async function fetchProducts(
    query: ProductsQuery,
    params: Record<string, string | number>,
): Promise<{ products: Product[]; total: number }> {
    const { data } = await api.get(endpointFor(query.search, query.category), {
        params: { ...params, ...(query.search ? { q: query.search } : {}) },
    });
    const parsed = productsResponseSchema.parse(data);
    return { products: parsed.products.map(deriveProduct), total: parsed.total };
}

export async function getProducts(query: ProductsQuery): Promise<ProductsPage> {
    const { page, perPage, sortBy, order, category, minPrice, maxPrice, minRating } = query;
    const base = { select: SELECT, sortBy, order };

    if (!needsClientPipeline(query)) {
        const { products, total } = await fetchProducts(query, {
            ...base,
            limit: perPage,
            skip: (page - 1) * perPage,
        });
        return { products, total };
    }

    const { products } = await fetchProducts(query, { ...base, limit: 0 });

    const filtered = products.filter(
        (product) =>
            // Redundant when the category was already addressed upstream, load-bearing when a
            // search sent us to `/products/search` instead.
            (category === 'all' || product.category === category) &&
            (minPrice === null || product.finalPrice >= minPrice) &&
            (maxPrice === null || product.finalPrice <= maxPrice) &&
            product.rating >= minRating,
    );

    return {
        products: filtered.slice((page - 1) * perPage, page * perPage),
        total: filtered.length,
    };
}

/** Category slugs, used by the products filter and the category breakdown chart. */
export async function getCategories(): Promise<string[]> {
    const { data } = await api.get('/products/category-list');
    return z.array(z.string()).parse(data);
}

/** The full catalogue — backs the analytics aggregations and the price-range facet bounds. */
export async function getAllProducts(): Promise<Product[]> {
    const { data } = await api.get('/products', { params: { limit: 0, select: SELECT } });
    return productsResponseSchema.parse(data).products.map(deriveProduct);
}
