'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import {
    productService,
    ProductCard,
    ProductCardSkeleton,
    type Product,
} from '@/src/features/products';
import { Button } from '@/src/shared/ui/button';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BadgePercent } from 'lucide-react';
import { useCartStore } from '@/src/features/cart/lib/cartStore';

export default function DealsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const addItem = useCartStore((state) => state.addItem);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const all = await productService.getAllProducts();
                if (active) setProducts(all);
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : 'Failed to load deals');
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    const dealProducts = useMemo(
        () =>
            products
                .filter((p) => (p.sale_price ?? 0) > 0 && (p.sale_price ?? 0) < p.price)
                .sort(
                    (a, b) =>
                        b.price - (b.sale_price ?? b.price) - (a.price - (a.sale_price ?? a.price))
                ),
        [products]
    );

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
                <motion.div variants={fadeInUp} className="mb-12 text-center">
                    <p className="eyebrow inline-flex items-center gap-1.5">
                        <BadgePercent size={14} /> Limited offers
                    </p>
                    <h1 className="heading-primary mt-3 text-5xl text-[var(--color-primary)] md:text-7xl">Deals</h1>
                    <p className="body-text mx-auto mt-4 max-w-2xl text-lg text-[var(--color-text-muted)]">
                        Save on selected premium products. New discounts appear regularly.
                    </p>
                </motion.div>

                {!error && (
                    <motion.div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-8" variants={staggerContainer}>
                        {loading
                            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
                            : dealProducts.map((product, i) => (
                                  <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} priority={i < 4} />
                              ))}
                    </motion.div>
                )}

                {!loading && !error && dealProducts.length === 0 && (
                    <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-16 text-center">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                            <BadgePercent size={36} className="text-[var(--color-primary)]" />
                        </div>
                        <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">No active deals</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">Check back later, or explore all products.</p>
                        <Button render={<Link href="/shop" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            View all products
                        </Button>
                    </motion.div>
                )}

                {!loading && error && (
                    <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center">
                        <p className="body-text text-[var(--color-text-muted)]">{error}</p>
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
