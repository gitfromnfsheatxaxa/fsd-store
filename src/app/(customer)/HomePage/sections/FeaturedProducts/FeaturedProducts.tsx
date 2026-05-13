// src/app/(customer)/HomePage/sections/FeaturedProducts/FeaturedProducts.tsx
'use client';

import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { ImagePlus, Loader2 } from 'lucide-react';
import { AppImage } from '@/src/shared/ui/AppImage';
import { productService, type Product } from '@/src/features/products';

export function FeaturedProducts() {
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const fetchFeaturedProducts = async () => {
            try {
                setLoading(true);
                const products = await productService.getFeaturedProducts(4);
                setFeaturedProducts(products);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load featured products');
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedProducts();
    }, []);

    const allImages = featuredProducts.map((p) => ({ 
        src: p.images && p.images.length > 0 ? p.images[0] : '/placeholder-product.jpg', 
        alt: p.name 
    }));

    const openLightbox = (index: number) => {
        setCurrentIndex(index);
        setLightboxOpen(true);
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
    };

    const nextImage = () => {
        setCurrentIndex((prev) => (prev + 1) % allImages.length);
    };

    const prevImage = () => {
        setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    };

    if (loading) {
        return (
            <motion.section 
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
            >
                <motion.div 
                    className="flex justify-center items-center min-h-[400px]"
                    variants={fadeInUp}
                >
                    <Loader2 className="w-12 h-12 text-[var(--color-primary)] animate-spin" />
                </motion.div>
            </motion.section>
        );
    }

    if (error) {
        return (
            <motion.section 
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
            >
                <motion.div 
                    className="flex justify-center items-center min-h-[400px]"
                    variants={fadeInUp}
                >
                    <p className="text-[var(--color-text-muted)]">Failed to load products. Please try again later.</p>
                </motion.div>
            </motion.section>
        );
    }

    return (
        <motion.section 
            className="w-[80vw] max-w-none mx-auto px-6 py-20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
        >
            <motion.div 
                className="flex justify-between items-end mb-12"
                variants={fadeInUp}
            >
                <div>
                    <h3 className="heading-primary text-4xl md:text-5xl text-[var(--color-primary)]">
                        Featured Products
                    </h3>
                    <p className="body-text text-[var(--color-text-muted)] mt-2">
                        Handpicked premium products
                    </p>
                </div>
                <Link
                    href="/shop"
                    className="body-text text-[var(--color-primary)] hover:underline flex items-center gap-2 text-sm font-medium"
                >
                    View All Products →
                </Link>
            </motion.div>

            <motion.div 
                className="grid grid-cols-2 md:grid-cols-4 gap-8"
                variants={staggerContainer}
            >
                {featuredProducts.map((product, index) => (
                    <motion.div
                        key={product.id}
                        className="group bg-[var(--color-bg-card)] rounded-3xl overflow-hidden border border-[var(--color-border)] hover:shadow-2xl transition-all duration-500 hover:-translate-y-1"
                        variants={fadeInUp}
                        whileHover={{ 
                            y: -8,
                            transition: { duration: 0.3 }
                        }}
                    >
                        <div 
                            className="aspect-square relative overflow-hidden bg-zinc-100 cursor-zoom-in"
                            onClick={() => openLightbox(index)}
                        >
                            <AppImage
                                src={product.images && product.images.length > 0 ? product.images[0] : '/placeholder-product.jpg'}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                noiseSize="medium"
                                showSkeleton={true}
                                style={{ transition: 'transform 0.7s ease' }}
                            />
                            <motion.div
                                className="absolute inset-0 w-full h-full"
                                whileHover={{ scale: 1.1 }}
                                transition={{ duration: 0.7 }}
                            />
                            {/* Zoom Icon Overlay */}
                            <motion.div
                                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            >
                                <motion.div
                                    className="bg-white/90 rounded-full p-3"
                                    whileHover={{ scale: 1.1 }}
                                >
                                    <ImagePlus size={24} className="text-[var(--color-primary)]" />
                                </motion.div>
                            </motion.div>
                        </div>

                        <div className="p-6">
                            <p className="text-xs uppercase tracking-widest text-[var(--color-text-muted)]">
                                {product.expand?.category?.name || 'Featured'}
                            </p>
                            <h4 className="heading-primary text-lg mt-2 leading-tight text-[var(--color-primary)] line-clamp-2">
                                {product.name}
                            </h4>

                            <div className="flex justify-between items-center mt-6">
                                <span className="text-2xl font-semibold text-[var(--color-primary)]">
                                    {product.sale_price ? (
                                        <>
                                            <span className="text-sm line-through text-[var(--color-text-muted)] mr-2">
                                                ${product.price}
                                            </span>
                                            ${product.sale_price}
                                        </>
                                    ) : (
                                        `$${product.price}`
                                    )}
                                </span>
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Button
                                        size="sm"
                                        className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white"
                                    >
                                        Add to Cart
                                    </Button>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Lightbox */}
            {lightboxOpen && (
                <motion.div
                    className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {/* Close Button */}
                    <motion.button
                        className="absolute top-4 right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={closeLightbox}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </motion.button>

                    {/* Previous Button */}
                    <motion.button
                        className="absolute left-4 md:left-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={prevImage}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </motion.button>

                    {/* Next Button */}
                    <motion.button
                        className="absolute right-4 md:right-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={nextImage}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                    </motion.button>

                    {/* Image */}
                    <motion.img
                        key={currentIndex}
                        src={allImages[currentIndex].src}
                        alt={allImages[currentIndex].alt}
                        className="max-w-full max-h-[90vh] object-contain p-4"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                    />

                    {/* Image Counter */}
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white body-text text-sm bg-black/50 px-4 py-2 rounded-full">
                        {currentIndex + 1} / {allImages.length}
                    </div>
                </motion.div>
            )}
        </motion.section>
    );
}
