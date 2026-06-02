'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Star } from 'lucide-react';
import { AppImage } from '@/src/shared/ui/AppImage';
import { Button } from '@/src/shared/ui/button';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';
import type { Product } from '@/src/features/products';

interface ProductCardProps {
    product: Product;
    onAddToCart?: (product: Product) => void;
    priority?: boolean;
}

export function ProductCard({ product, onAddToCart, priority = false }: ProductCardProps) {
    const image = product.images?.[0] || '/placeholder-product.svg';
    const hasSale = typeof product.sale_price === 'number' && product.sale_price < product.price;
    const current = hasSale ? (product.sale_price as number) : product.price;
    const discount = hasSale ? Math.round(((product.price - (product.sale_price as number)) / product.price) * 100) : 0;

    return (
        <motion.article
            variants={fadeInUp}
            className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] transition-shadow duration-500 hover:shadow-[var(--shadow-lg)]"
        >
            <Link
                href={`/product/${product.slug}`}
                aria-label={product.name}
                className="relative block aspect-square overflow-hidden bg-[var(--color-bg-elevated)]"
            >
                <AppImage
                    src={image}
                    alt={product.name}
                    priority={priority}
                    showSkeleton
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {hasSale && discount > 0 && (
                    <span className="absolute left-4 top-4 rounded-full bg-[var(--color-accent)] px-2.5 py-1 text-xs font-semibold text-white shadow-[var(--shadow-sm)]">
                        −{discount}%
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-5">
                <Link href={`/product/${product.slug}`} className="block">
                    <p className="eyebrow">{product.expand?.category?.name || 'Product'}</p>
                    <h3 className="heading-primary mt-1.5 line-clamp-2 text-lg leading-snug text-[var(--color-primary)]">
                        {product.name}
                    </h3>
                </Link>

                {typeof product.rating === 'number' && (
                    <div className="mt-2 flex items-center gap-1" aria-label={`Rated ${product.rating} out of 5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                                key={star}
                                size={13}
                                className={star <= Math.round(product.rating as number) ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-[var(--color-border-strong)]'}
                            />
                        ))}
                        <span className="ml-1 text-xs text-[var(--color-text-muted)]">{product.rating}</span>
                    </div>
                )}

                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                    <div className="flex flex-col">
                        {hasSale && (
                            <span className="text-xs text-[var(--color-text-muted)] line-through">${product.price.toFixed(2)}</span>
                        )}
                        <span className="text-xl font-semibold text-[var(--color-primary)]">${current.toFixed(2)}</span>
                    </div>
                    {onAddToCart && (
                        <Button
                            size="sm"
                            aria-label={`Add ${product.name} to cart`}
                            onClick={() => onAddToCart(product)}
                            className="bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)] hover:bg-[var(--color-primary-dark)]"
                        >
                            <ShoppingBag size={16} />
                        </Button>
                    )}
                </div>
            </div>
        </motion.article>
    );
}

export function ProductCardSkeleton() {
    return (
        <div className="flex flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)]">
            <div className="aspect-square w-full animate-pulse bg-[var(--color-bg-elevated)]" />
            <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 animate-pulse rounded bg-[var(--color-bg-elevated)]" />
                <div className="h-5 w-4/5 animate-pulse rounded bg-[var(--color-bg-elevated)]" />
                <div className="flex items-center justify-between pt-3">
                    <div className="h-6 w-16 animate-pulse rounded bg-[var(--color-bg-elevated)]" />
                    <div className="h-8 w-12 animate-pulse rounded-lg bg-[var(--color-bg-elevated)]" />
                </div>
            </div>
        </div>
    );
}
