'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { productService, type Product } from '@/src/features/products';
import { AppImage } from '@/src/shared/ui/AppImage';
import { Button } from '@/src/shared/ui/button';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { BadgePercent, Loader2, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/src/features/cart/lib/cartStore';

export default function DealsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const addToCart = useCartStore((state) => state.addItem);

    useEffect(() => {
        const fetchDeals = async () => {
            try {
                setLoading(true);
                const allProducts = await productService.getAllProducts();
                setProducts(allProducts);
            } catch (err) {
                console.error('Failed to fetch deals:', err);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchDeals();
    }, []);

    const dealProducts = useMemo(() => {
        return products
            .filter((p) => (p.sale_price ?? 0) > 0 && (p.sale_price ?? 0) < p.price)
            .sort((a, b) => (b.price - (b.sale_price ?? b.price)) - (a.price - (a.sale_price ?? a.price)));
    }, [products]);

    const handleAddToCart = (product: Product) => {
        const itemId = `${product.id}-${crypto.randomUUID()}`;
        addToCart({
            id: itemId,
            productId: product.id,
            name: product.name,
            price: product.sale_price || product.price,
            image: product.images?.[0] || '/placeholder-product.jpg',
        });
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />

            <motion.main
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div variants={fadeInUp} className="mb-16 text-center">
                    <motion.span
                        className="inline-flex items-center gap-2 text-sm uppercase tracking-widest text-[var(--color-primary)] mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <BadgePercent size={16} />
                        Limited Offers
                    </motion.span>
                    <h1 className="heading-primary text-5xl md:text-7xl text-[var(--color-primary)] mb-6">
                        Deals
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
                        Save on selected premium products. New discounts appear regularly.
                    </p>
                </motion.div>

                {loading && (
                    <motion.div className="flex justify-center items-center min-h-[500px]" variants={fadeInUp}>
                        <div className="text-center">
                            <Loader2 className="w-16 h-16 text-[var(--color-primary)] animate-spin mx-auto mb-4" />
                            <p className="text-[var(--color-text-muted)]">Loading deals...</p>
                        </div>
                    </motion.div>
                )}

                {!loading && dealProducts.length === 0 && (
                    <motion.div
                        className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-16 text-center border border-[var(--color-border)]"
                        variants={fadeInUp}
                    >
                        <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <BadgePercent size={40} className="text-[var(--color-primary)]" />
                        </div>
                        <h3 className="heading-primary text-2xl text-[var(--color-primary)] mb-4">
                            No Active Deals
                        </h3>
                        <p className="body-text text-[var(--color-text-muted)] mb-8">
                            Check back later, or explore all products.
                        </p>
                        <Link href="/shop">
                            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white">
                                View All Products
                            </Button>
                        </Link>
                    </motion.div>
                )}

                {!loading && dealProducts.length > 0 && (
                    <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" variants={staggerContainer}>
                        {dealProducts.map((product) => {
                            const discount = Math.max(0, Math.round(((product.price - (product.sale_price ?? product.price)) / product.price) * 100));
                            return (
                                <motion.div
                                    key={product.id}
                                    className="group bg-[var(--color-bg-card)] rounded-3xl overflow-hidden border border-[var(--color-border)] hover:shadow-2xl transition-all duration-500"
                                    variants={fadeInUp}
                                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                                >
                                    <Link href={`/product/${product.slug}`} className="block">
                                        <div className="aspect-[4/3] relative overflow-hidden bg-zinc-100">
                                            <AppImage
                                                src={product.images?.[0] || '/placeholder-product.jpg'}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                                noiseSize="medium"
                                                showSkeleton={true}
                                                style={{ transition: 'transform 0.7s ease' }}
                                            />
                                            <div className="absolute top-4 left-4 bg-[var(--color-primary)] text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                                                -{discount}%
                                            </div>
                                        </div>
                                    </Link>

                                    <div className="p-6">
                                        <p className="text-xs uppercase tracking-widest text-[var(--color-text-muted)]">
                                            {product.expand?.category?.name || 'Deal'}
                                        </p>
                                        <h4 className="heading-primary text-xl mt-2 text-[var(--color-primary)] line-clamp-2">
                                            {product.name}
                                        </h4>

                                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-[var(--color-border)]">
                                            <div className="flex flex-col">
                                                <span className="text-xs line-through text-[var(--color-text-muted)]">
                                                    ${product.price}
                                                </span>
                                                <span className="text-2xl font-bold text-[var(--color-primary)]">
                                                    ${product.sale_price}
                                                </span>
                                            </div>
                                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleAddToCart(product)}
                                                    className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white shadow-lg"
                                                >
                                                    <ShoppingCart size={16} />
                                                </Button>
                                            </motion.div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
