'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import {
    productService,
    ProductCard,
    ProductCardSkeleton,
    type Product,
    type Category,
} from '@/src/features/products';
import { Filter, PackageX } from 'lucide-react';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { useRouter, useSearchParams } from 'next/navigation';

export default function ShopPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const addItem = useCartStore((state) => state.addItem);
    const router = useRouter();
    const searchParams = useSearchParams();
    const selectedCategory = searchParams.get('category');
    const searchQuery = (searchParams.get('q') || '').trim().toLowerCase();

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const [allProducts, allCategories] = await Promise.all([
                    productService.getAllProducts(),
                    productService.getAllCategories(),
                ]);
                if (!active) return;
                setProducts(allProducts);
                setCategories(allCategories);
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : 'Failed to load products');
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    const filteredProducts = products.filter((p) => {
        if (selectedCategory && p.expand?.category?.slug !== selectedCategory) return false;
        if (!searchQuery) return true;
        return (
            p.name.toLowerCase().includes(searchQuery) ||
            p.description.toLowerCase().includes(searchQuery)
        );
    });

    const handleAddToCart = useCallback(
        (product: Product) => {
            addItem({
                id: product.id,
                productId: product.id,
                name: product.name,
                price: product.sale_price ?? product.price,
                image: product.images?.[0] || '/placeholder-product.svg',
            });
        },
        [addItem]
    );

    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <motion.main
                className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                {/* Header */}
                <motion.div variants={fadeInUp} className="mb-12 text-center">
                    <p className="eyebrow">Discover excellence</p>
                    <h1 className="heading-primary mt-3 text-5xl text-[var(--color-primary)] md:text-7xl">
                        {searchQuery ? 'Search Results' : 'Shop Collection'}
                    </h1>
                    <p className="body-text mx-auto mt-4 max-w-2xl text-lg text-[var(--color-text-muted)]">
                        {searchQuery
                            ? `Showing matches for “${searchParams.get('q')}”.`
                            : 'Explore our curated selection of premium products, each chosen for exceptional quality and timeless design.'}
                    </p>
                </motion.div>

                {/* Filters */}
                <motion.div variants={fadeInUp} className="mb-12 flex flex-wrap items-center justify-center gap-2.5">
                    <span className="mr-2 flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                        <Filter size={16} /> Filter
                    </span>
                    <button
                        type="button"
                        onClick={() => router.push('/shop')}
                        aria-pressed={!selectedCategory}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                            !selectedCategory
                                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]'
                                : 'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text)] hover:border-[var(--color-accent)]'
                        }`}
                    >
                        All
                        <span className="ml-1.5 opacity-70">({products.length})</span>
                    </button>
                    {categories.map((category) => {
                        const count = products.filter((p) => p.expand?.category?.slug === category.slug).length;
                        const active = selectedCategory === category.slug;
                        return (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => router.push(`/shop?category=${category.slug}`)}
                                aria-pressed={active}
                                className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                                    active
                                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]'
                                        : 'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text)] hover:border-[var(--color-accent)]'
                                }`}
                            >
                                {category.name}
                                <span className="ml-1.5 opacity-70">({count})</span>
                            </button>
                        );
                    })}
                </motion.div>

                {/* Error */}
                {error && !loading && (
                    <motion.div
                        variants={fadeInUp}
                        className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center"
                    >
                        <p className="body-text mb-6 text-[var(--color-text-muted)]">{error}</p>
                        <Button onClick={() => router.refresh()} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Try again
                        </Button>
                    </motion.div>
                )}

                {/* Grid / skeletons */}
                {!error && (
                    <motion.div
                        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-8"
                        variants={staggerContainer}
                    >
                        {loading
                            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
                            : filteredProducts.map((product, i) => (
                                  <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} priority={i < 4} />
                              ))}
                    </motion.div>
                )}

                {/* Empty */}
                {!loading && !error && filteredProducts.length === 0 && (
                    <motion.div
                        variants={fadeInUp}
                        className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-16 text-center"
                    >
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                            <PackageX size={36} className="text-[var(--color-primary)]" />
                        </div>
                        <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">No products found</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">
                            Try a different category or search term.
                        </p>
                        <Button render={<Link href="/shop" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            View all products
                        </Button>
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
