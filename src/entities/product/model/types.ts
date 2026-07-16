import { z } from 'zod';

export const productDtoSchema = z.object({
    id: z.number(),
    title: z.string(),
    category: z.string(),
    price: z.number(),
    discountPercentage: z.number(),
    rating: z.number(),
    stock: z.number(),
    brand: z.string().optional(),
    thumbnail: z.string(),
    availabilityStatus: z.string().optional(),
});

export type ProductDto = z.infer<typeof productDtoSchema>;

export const productsResponseSchema = z.object({
    products: z.array(productDtoSchema),
    total: z.number(),
    skip: z.number(),
    limit: z.number(),
});

export const PRODUCT_SORT_FIELDS = ['title', 'price', 'rating', 'stock'] as const;
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];

/** Below this many units a product is flagged for restock (TZ: «товары с низким остатком»). */
export const LOW_STOCK_THRESHOLD = 20;

export type StockLevel = 'out' | 'low' | 'healthy';

/** A product plus the fields the panel computes: net price, stock banding, listing date. */
export interface Product extends ProductDto {
    /** Price after `discountPercentage`, rounded to cents — what the customer actually pays. */
    finalPrice: number;
    stockLevel: StockLevel;
    addedAt: string;
}

export interface ProductsQuery {
    page: number;
    perPage: number;
    search: string;
    category: string | 'all';
    sortBy: ProductSortField;
    order: 'asc' | 'desc';
    minPrice: number | null;
    maxPrice: number | null;
    minRating: number;
}

export interface ProductsPage {
    products: Product[];
    total: number;
}
