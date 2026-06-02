// src/app/(customer)/HomePage/sections/FeaturedProducts/FeaturedProducts.tsx
'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { productService, ProductCard, ProductCardSkeleton, type Product } from '@/src/features/products';
import { useCartStore } from '@/src/features/cart/lib/cartStore';

export function FeaturedProducts() {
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
                const result = await productService.getFeaturedProducts(4);
                if (active) setProducts(result);
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : 'Failed to load featured products');
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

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
        <motion.section
            className="mx-auto w-full max-w-7xl px-6 py-20 md:px-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
        >
            <motion.div className="mb-12 flex items-end justify-between gap-4" variants={fadeInUp}>
                <div>
                    <p className="eyebrow">Handpicked</p>
                    <h2 className="heading-primary mt-2 text-4xl text-[var(--color-primary)] md:text-5xl">
                        Featured Products
                    </h2>
                </div>
                <Link
                    href="/shop"
                    className="group inline-flex shrink-0 items-center gap-1.5 body-text text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-accent-dark)]"
                >
                    View all
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </Link>
            </motion.div>

            {error ? (
                <motion.div
                    variants={fadeInUp}
                    className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center"
                >
                    <p className="body-text text-[var(--color-text-muted)]">
                        We couldn’t load featured products right now. Please try again later.
                    </p>
                </motion.div>
            ) : (
                <motion.div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8" variants={staggerContainer}>
                    {loading
                        ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                        : products.map((product, i) => (
                              <ProductCard
                                  key={product.id}
                                  product={product}
                                  onAddToCart={handleAddToCart}
                                  priority={i < 2}
                              />
                          ))}
                </motion.div>
            )}
        </motion.section>
    );
}
