'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { productService, type Product } from '@/src/features/products';
import { AppImage } from '@/src/shared/ui/AppImage';
import { ShoppingBag, Star, Minus, Plus, ChevronLeft, Check, Maximize2 } from 'lucide-react';
import { useCartStore } from '@/src/features/cart/lib/cartStore';

// Lightbox is only needed on interaction — load it lazily.
const ImageLightbox = dynamic(
    () => import('@/src/shared/ui/image-lightbox').then((m) => m.ImageLightbox),
    { ssr: false }
);

export default function ProductPage() {
    const params = useParams();
    const slugParam = params.slug;
    const slug = Array.isArray(slugParam) ? slugParam.join('/') : String(slugParam || '');
    const decodedSlug = decodeURIComponent(slug);

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [added, setAdded] = useState(false);
    const addItem = useCartStore((state) => state.addItem);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const found = await productService.getProductBySlugOrId(decodedSlug);
                if (!active) return;
                if (found) {
                    setProduct(found);
                    setSelectedImage(0);
                    setQuantity(1);
                } else {
                    setError('Product not found');
                }
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : 'Failed to load product');
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, [decodedSlug]);

    const handleAddToCart = () => {
        if (!product) return;
        addItem({
            id: product.id,
            productId: product.id,
            name: product.name,
            price: product.sale_price ?? product.price,
            image: product.images?.[0] || '/placeholder-product.svg',
        });
        // addItem increments by 1; add the remaining quantity.
        for (let i = 1; i < quantity; i++) useCartStore.getState().incrementQuantity(product.id);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1800);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
                <Navbar />
                <main className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                        <div className="aspect-square w-full animate-pulse rounded-3xl bg-[var(--color-bg-card)]" />
                        <div className="space-y-5 py-6">
                            <div className="h-4 w-1/4 animate-pulse rounded bg-[var(--color-bg-card)]" />
                            <div className="h-12 w-3/4 animate-pulse rounded bg-[var(--color-bg-card)]" />
                            <div className="h-8 w-1/3 animate-pulse rounded bg-[var(--color-bg-card)]" />
                            <div className="h-24 w-full animate-pulse rounded bg-[var(--color-bg-card)]" />
                            <div className="h-12 w-48 animate-pulse rounded-lg bg-[var(--color-bg-card)]" />
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
                <Navbar />
                <main className="mx-auto w-full max-w-7xl px-6 py-20 md:px-8">
                    <Link href="/shop" className="mb-10 inline-flex items-center gap-1.5 body-text text-sm text-[var(--color-primary)] hover:text-[var(--color-accent-dark)]">
                        <ChevronLeft size={16} /> Back to shop
                    </Link>
                    <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center">
                        <p className="body-text mb-6 text-lg text-[var(--color-text-muted)]">{error || 'Product not found'}</p>
                        <Button render={<Link href="/shop" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Back to shop
                        </Button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const images = product.images && product.images.length > 0 ? product.images : ['/placeholder-product.svg'];
    const hasSale = typeof product.sale_price === 'number' && product.sale_price < product.price;
    const current = hasSale ? (product.sale_price as number) : product.price;

    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <motion.main
                className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div variants={fadeInUp} className="mb-10">
                    <Link href="/shop" className="inline-flex items-center gap-1.5 body-text text-sm text-[var(--color-primary)] hover:text-[var(--color-accent-dark)]">
                        <ChevronLeft size={16} /> Back to shop
                    </Link>
                </motion.div>

                <motion.div className="grid grid-cols-1 gap-12 lg:grid-cols-2" variants={fadeInUp}>
                    {/* Gallery */}
                    <div className="space-y-4">
                        <button
                            type="button"
                            onClick={() => setLightboxOpen(true)}
                            className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-3xl bg-[var(--color-bg-card)]"
                            aria-label="Open image viewer"
                        >
                            <AppImage
                                src={images[selectedImage]}
                                alt={product.name}
                                priority
                                className="h-full w-full object-cover"
                            />
                            <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                                <Maximize2 size={18} />
                            </span>
                        </button>
                        {images.length > 1 && (
                            <div className="grid grid-cols-4 gap-3">
                                {images.map((image, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => setSelectedImage(index)}
                                        aria-label={`View image ${index + 1}`}
                                        aria-current={selectedImage === index}
                                        className={`aspect-square overflow-hidden rounded-xl border-2 transition-colors ${
                                            selectedImage === index ? 'border-[var(--color-accent)]' : 'border-transparent hover:border-[var(--color-border-strong)]'
                                        }`}
                                    >
                                        <AppImage src={image} alt={`${product.name} — view ${index + 1}`} noiseSize="small" className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col justify-center">
                        <p className="eyebrow">{product.expand?.category?.name || 'Product'}</p>
                        <h1 className="heading-primary mt-2 text-4xl text-[var(--color-primary)] md:text-5xl">{product.name}</h1>

                        {typeof product.rating === 'number' && (
                            <div className="mt-3 flex items-center gap-2">
                                <div className="flex">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star key={star} size={18} className={star <= Math.round(product.rating as number) ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-[var(--color-border-strong)]'} />
                                    ))}
                                </div>
                                <span className="text-sm text-[var(--color-text-muted)]">({product.rating}/5)</span>
                            </div>
                        )}

                        <div className="mt-5 flex items-baseline gap-3">
                            <span className="heading-primary text-4xl text-[var(--color-primary)]">${current.toFixed(2)}</span>
                            {hasSale && (
                                <>
                                    <span className="text-xl text-[var(--color-text-muted)] line-through">${product.price.toFixed(2)}</span>
                                    <span className="rounded-full bg-[var(--color-accent)] px-3 py-1 text-sm font-medium text-white">
                                        Save ${(product.price - (product.sale_price as number)).toFixed(2)}
                                    </span>
                                </>
                            )}
                        </div>

                        <div className="mt-5">
                            <span className={`inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium ${product.stock > 0 ? 'bg-green-600/10 text-green-700 dark:text-green-400' : 'bg-red-600/10 text-red-700 dark:text-red-400'}`}>
                                {product.stock > 0 ? `In stock — ${product.stock} available` : 'Out of stock'}
                            </span>
                        </div>

                        <p className="body-text mt-6 text-lg leading-relaxed text-[var(--color-text-muted)]">{product.description}</p>

                        {/* Quantity + add */}
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <div className="flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)]">
                                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)]/8 disabled:opacity-40">
                                    <Minus size={16} />
                                </button>
                                <span className="w-10 text-center body-text font-medium text-[var(--color-text-primary)]" aria-live="polite">{quantity}</span>
                                <button type="button" onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))} aria-label="Increase quantity" className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)]/8">
                                    <Plus size={16} />
                                </button>
                            </div>

                            <Button
                                size="lg"
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                                className="h-12 flex-1 gap-2 bg-[var(--color-primary)] px-8 text-base text-white shadow-[var(--shadow-md)] hover:bg-[var(--color-primary-dark)] sm:flex-none"
                            >
                                {added ? <><Check size={18} /> Added</> : <><ShoppingBag size={18} /> {product.stock === 0 ? 'Out of stock' : 'Add to cart'}</>}
                            </Button>
                        </div>

                        {/* Meta */}
                        <div className="mt-10 border-t border-[var(--color-border)] pt-8">
                            <h2 className="heading-primary mb-4 text-lg text-[var(--color-primary)]">Product details</h2>
                            <dl className="space-y-2 text-[var(--color-text-muted)]">
                                <div className="flex justify-between">
                                    <dt>SKU</dt>
                                    <dd className="font-mono text-[var(--color-text)]">{product.id}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt>Category</dt>
                                    <dd className="text-[var(--color-text)]">{product.expand?.category?.name || 'N/A'}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </motion.div>
            </motion.main>

            <ImageLightbox
                isOpen={lightboxOpen}
                onClose={() => setLightboxOpen(false)}
                images={images.map((src) => ({ src, alt: product.name }))}
                currentIndex={selectedImage}
                onNext={() => setSelectedImage((i) => (i + 1) % images.length)}
                onPrev={() => setSelectedImage((i) => (i - 1 + images.length) % images.length)}
            />

            <Footer />
        </div>
    );
}
