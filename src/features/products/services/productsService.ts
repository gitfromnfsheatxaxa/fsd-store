import { pb } from '@/src/shared/lib/pocketbase';

export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    sale_price?: number;
    stock: number;
    category?: string;
    images?: string[];
    featured?: boolean;
    rating?: number;
    expand?: {
        category?: Category;
    };
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
}

type PbRecord = Record<string, unknown> & {
    id: string;
    collectionId?: string;
    collectionName?: string;
    expand?: Record<string, unknown>;
};

type DummyJsonProduct = {
    id: number;
    title: string;
    description: string;
    price: number;
    discountPercentage?: number;
    rating?: number;
    stock?: number;
    category?: string;
    thumbnail?: string;
    images?: string[];
};

type DummyJsonCategory = { slug: string; name: string; url: string };

function toFileUrl(record: PbRecord, value: string): string {
    if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
        return value;
    }

    return pb.files.getURL(record, value);
}

function isLikelyPocketBaseUnavailable(): boolean {
    const forceFallback = process.env.NEXT_PUBLIC_FORCE_FALLBACK_PRODUCTS_API === 'true';
    if (forceFallback) return true;

    if (typeof window === 'undefined') return false;
    const baseUrl = String((pb as unknown as { baseURL?: string }).baseURL ?? '');
    const isLocalPb = baseUrl.includes('127.0.0.1') || baseUrl.includes('localhost');
    const isRunningLocally = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    return isLocalPb && !isRunningLocally;
}

function categoryNameFromSlug(slug: string): string {
    return slug
        .split(/[-_]/g)
        .filter(Boolean)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ');
}

async function fetchJson<T>(url: string, timeoutMs: number = 6000): Promise<T> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
            throw new Error(`Request failed (${res.status})`);
        }
        return (await res.json()) as T;
    } finally {
        clearTimeout(id);
    }
}

const FALLBACK_BASE_URL = process.env.NEXT_PUBLIC_FALLBACK_PRODUCTS_API_BASE_URL || 'https://dummyjson.com';

async function dummyGetAllProducts(): Promise<Product[]> {
    const data = await fetchJson<{ products: DummyJsonProduct[] }>(`${FALLBACK_BASE_URL}/products?limit=0`);
    return data.products.map(dummyMapProduct);
}

async function dummyGetFeaturedProducts(limit: number): Promise<Product[]> {
    const all = await dummyGetAllProducts();
    return all.filter((p) => p.featured).slice(0, limit);
}

function extractDummyIdFromSlug(slugOrId: string): string | null {
    const trimmed = slugOrId.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) return trimmed;

    const match = trimmed.match(/--(\d+)$/);
    return match ? match[1] : null;
}

async function dummyGetAllCategories(): Promise<Category[]> {
    // Prefer rich categories endpoint (objects) when available
    try {
        const data = await fetchJson<DummyJsonCategory[]>(`${FALLBACK_BASE_URL}/products/categories`);
        return data.map((c) => ({
            id: c.slug,
            slug: c.slug,
            name: c.name || categoryNameFromSlug(c.slug),
            description: undefined,
            image: undefined,
        }));
    } catch {
        const slugs = await fetchJson<string[]>(`${FALLBACK_BASE_URL}/products/category-list`);
        return slugs.map((slug) => ({
            id: slug,
            slug,
            name: categoryNameFromSlug(slug),
            description: undefined,
            image: undefined,
        }));
    }
}

async function dummyGetProductsByCategory(categorySlug: string): Promise<Product[]> {
    const data = await fetchJson<{ products: DummyJsonProduct[] }>(`${FALLBACK_BASE_URL}/products/category/${encodeURIComponent(categorySlug)}?limit=0`);
    return data.products.map(dummyMapProduct);
}

async function dummySearchProducts(query: string): Promise<Product[]> {
    const data = await fetchJson<{ products: DummyJsonProduct[] }>(`${FALLBACK_BASE_URL}/products/search?q=${encodeURIComponent(query)}&limit=0`);
    return data.products.map(dummyMapProduct);
}

async function dummyGetProductById(id: string): Promise<Product | null> {
    const num = Number(id);
    if (!Number.isFinite(num)) return null;
    try {
        const product = await fetchJson<DummyJsonProduct>(`${FALLBACK_BASE_URL}/products/${num}`);
        return dummyMapProduct(product);
    } catch {
        return null;
    }
}

function dummyMapProduct(p: DummyJsonProduct): Product {
    const slugBase = String(p.title || p.id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    // Encode the upstream id in the slug so we can reliably resolve product pages.
    const slug = `${slugBase}--${p.id}`;

    const discount = p.discountPercentage && p.discountPercentage > 0 ? p.discountPercentage : 0;
    const salePrice = discount ? Number((p.price * (1 - discount / 100)).toFixed(2)) : undefined;

    const categorySlug = p.category ? String(p.category) : 'products';
    const category: Category = {
        id: categorySlug,
        slug: categorySlug,
        name: categoryNameFromSlug(categorySlug),
        description: undefined,
        image: undefined,
    };

    return {
        id: String(p.id),
        name: p.title,
        slug,
        description: p.description || '',
        price: Number(p.price || 0),
        sale_price: salePrice,
        stock: Number(p.stock ?? 0),
        images: p.images?.length ? p.images : p.thumbnail ? [p.thumbnail] : undefined,
        featured: discount > 0,
        rating: p.rating != null ? Number(p.rating) : undefined,
        expand: { category },
    };
}

function mapCategory(record: PbRecord): Category {
    const imageFilename = typeof record.image === 'string' ? record.image : '';

    return {
        id: record.id,
        name: String(record.name ?? ''),
        slug: String(record.slug ?? ''),
        description: record.description ? String(record.description) : undefined,
        image: imageFilename ? toFileUrl(record, imageFilename) : undefined,
    };
}

function mapProduct(record: PbRecord): Product {
    const imagesValue = record.images;
    const images = Array.isArray(imagesValue)
        ? imagesValue
              .filter((f): f is string => typeof f === 'string' && f.length > 0)
              .map((filename) => toFileUrl(record, filename))
        : undefined;

    const expandedCategory = record.expand?.category as PbRecord | undefined;

    return {
        id: record.id,
        name: String(record.name ?? ''),
        slug: String(record.slug ?? ''),
        description: String(record.description ?? ''),
        price: Number(record.price ?? 0),
        sale_price: record.sale_price != null ? Number(record.sale_price) : undefined,
        stock: Number(record.stock ?? 0),
        category: typeof record.category === 'string' ? record.category : undefined,
        images,
        featured: record.featured != null ? Boolean(record.featured) : undefined,
        rating: record.rating != null ? Number(record.rating) : undefined,
        expand: expandedCategory ? { category: mapCategory(expandedCategory) } : undefined,
    };
}

export const productService = {
    // Get all products
    async getAllProducts(): Promise<Product[]> {
        if (isLikelyPocketBaseUnavailable()) {
            return dummyGetAllProducts();
        }

        try {
            const result = await pb.collection('products').getFullList({
                sort: '-created',
                expand: 'category',
                skipTotal: true,
            });
            return (result as unknown as PbRecord[]).map(mapProduct);
        } catch (error) {
            if (typeof window !== 'undefined') {
                const message = error instanceof Error ? error.message : String(error);
                console.warn('PocketBase getAllProducts failed, using fallback API.', message);
            }
            return dummyGetAllProducts();
        }
    },

    // Get featured products
    async getFeaturedProducts(limit: number = 4): Promise<Product[]> {
        if (isLikelyPocketBaseUnavailable()) {
            return dummyGetFeaturedProducts(limit);
        }

        try {
            const result = await pb.collection('products').getFullList({
                filter: 'featured = true',
                sort: '-created',
                expand: 'category',
                skipTotal: true,
            });
            return (result as unknown as PbRecord[]).slice(0, limit).map(mapProduct);
        } catch (error) {
            if (typeof window !== 'undefined') {
                const message = error instanceof Error ? error.message : String(error);
                console.warn('PocketBase getFeaturedProducts failed, using fallback API.', message);
            }
            return dummyGetFeaturedProducts(limit);
        }
    },

    // Get product by slug
    async getProductBySlug(slug: string): Promise<Product | null> {
        const normalizedSlug = slug.trim();
        if (isLikelyPocketBaseUnavailable()) {
            const maybeId = extractDummyIdFromSlug(normalizedSlug);
            if (maybeId) return dummyGetProductById(maybeId);

            // Try search using a friendlier query (slug -> words).
            const q = normalizedSlug.replace(/-+/g, ' ');
            const results = await dummySearchProducts(q);
            return results.find((p) => p.slug === normalizedSlug) ?? results[0] ?? null;
        }
        try {
            const result = await pb.collection('products').getFirstListItem(
                pb.filter('slug = {:slug}', { slug: normalizedSlug }),
                {
                    expand: 'category',
                },
            );
            return mapProduct(result as unknown as PbRecord);
        } catch (error) {
            try {
                const escaped = normalizedSlug.replace(/"/g, '\\"');
                const result = await pb.collection('products').getFirstListItem(`slug = "${escaped}"`, {
                    expand: 'category',
                });
                return mapProduct(result as unknown as PbRecord);
            } catch {
                if (typeof window !== 'undefined') {
                    const message = error instanceof Error ? error.message : String(error);
                    console.warn('getProductBySlug failed for slug:', normalizedSlug, message);
                }
                return null;
            }
        }
    },

    // Get product by slug or id (fallback)
    async getProductBySlugOrId(slugOrId: string): Promise<Product | null> {
        const bySlug = await this.getProductBySlug(slugOrId);
        if (bySlug) return bySlug;
        return this.getProductById(slugOrId);
    },

    // Get products by category
    async getProductsByCategory(categorySlug: string): Promise<Product[]> {
        if (isLikelyPocketBaseUnavailable()) {
            return dummyGetProductsByCategory(categorySlug);
        }

        try {
            const category = await pb
                .collection('categories')
                .getFirstListItem(pb.filter('slug = {:slug}', { slug: categorySlug }));

            const result = await pb.collection('products').getFullList({
                filter: pb.filter('category = {:id}', { id: (category as unknown as PbRecord).id }),
                sort: '-created',
                expand: 'category',
                skipTotal: true,
            });
            return (result as unknown as PbRecord[]).map(mapProduct);
        } catch (error) {
            if (typeof window !== 'undefined') {
                const message = error instanceof Error ? error.message : String(error);
                console.warn('PocketBase getProductsByCategory failed, using fallback API.', message);
            }
            return dummyGetProductsByCategory(categorySlug);
        }
    },

    // Get all categories
    async getAllCategories(): Promise<Category[]> {
        if (isLikelyPocketBaseUnavailable()) {
            return dummyGetAllCategories();
        }

        try {
            const result = await pb.collection('categories').getFullList({
                sort: 'name',
                skipTotal: true,
            });
            return (result as unknown as PbRecord[]).map(mapCategory);
        } catch (error) {
            if (typeof window !== 'undefined') {
                const message = error instanceof Error ? error.message : String(error);
                console.warn('PocketBase getAllCategories failed, using fallback API.', message);
            }
            return dummyGetAllCategories();
        }
    },

    // Search products
    async searchProducts(query: string): Promise<Product[]> {
        if (isLikelyPocketBaseUnavailable()) {
            return dummySearchProducts(query);
        }

        try {
            const result = await pb.collection('products').getFullList({
                filter: pb.filter('name ~ {:q} || description ~ {:q}', { q: query }),
                sort: '-created',
                expand: 'category',
                skipTotal: true,
            });
            return (result as unknown as PbRecord[]).map(mapProduct);
        } catch (error) {
            if (typeof window !== 'undefined') {
                const message = error instanceof Error ? error.message : String(error);
                console.warn('PocketBase searchProducts failed, using fallback API.', message);
            }
            return dummySearchProducts(query);
        }
    },

    // Get product by ID
    async getProductById(id: string): Promise<Product | null> {
        if (isLikelyPocketBaseUnavailable()) {
            return dummyGetProductById(id);
        }
        try {
            const result = await pb.collection('products').getOne(id, {
                expand: 'category',
            });
            return mapProduct(result as unknown as PbRecord);
        } catch (error) {
            if (typeof window !== 'undefined') {
                const message = error instanceof Error ? error.message : String(error);
                console.warn('PocketBase getProductById failed, using fallback API.', message);
            }
            return dummyGetProductById(id);
        }
    },
};
