'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { productService, type Product, type Category } from '@/src/features/products';
import { AppImage } from '@/src/shared/ui/AppImage';
import { Loader2, ShoppingCart, Filter } from 'lucide-react';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { useRouter, useSearchParams } from 'next/navigation';

export default function ShopPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const addToCart = useCartStore((state) => state.addItem);
    const router = useRouter();
    const searchParams = useSearchParams();
    const selectedCategory = searchParams.get('category');
    const searchQuery = (searchParams.get('q') || '').trim().toLowerCase();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [allProducts, allCategories] = await Promise.all([
                    productService.getAllProducts(),
                    productService.getAllCategories(),
                ]);
                setProducts(allProducts);
                setCategories(allCategories);
            } catch (err) {
                console.error('Failed to fetch data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredProducts = products.filter((p) => {
        if (selectedCategory && p.expand?.category?.slug !== selectedCategory) return false;
        if (!searchQuery) return true;

        const name = p.name.toLowerCase();
        const description = p.description.toLowerCase();
        return name.includes(searchQuery) || description.includes(searchQuery);
    });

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
                {/* Header Section */}
                <motion.div variants={fadeInUp} className="mb-16 text-center">
                    <motion.span 
                        className="inline-block text-sm uppercase tracking-widest text-[var(--color-primary)] mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        Discover Excellence
                    </motion.span>
                    <h1 className="heading-primary text-5xl md:text-7xl text-[var(--color-primary)] mb-6">
                        Shop Collection
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
                        Explore our curated selection of premium products, each chosen for exceptional quality and timeless design.
                    </p>
                </motion.div>

                {/* Category Filter */}
                <motion.div 
                    className="flex flex-wrap items-center justify-center gap-3 mb-16"
                    variants={fadeInUp}
                >
                    <div className="flex items-center gap-2 text-[var(--color-text-muted)] mr-4">
                        <Filter size={18} />
                        <span className="text-sm uppercase tracking-wider">Filter by:</span>
                    </div>
                    
                    <Button
                        onClick={() => router.push('/shop')}
                        className={`${
                            !selectedCategory 
                                ? 'bg-[var(--color-primary)] text-white shadow-lg' 
                                : 'bg-[var(--color-bg-card)] text-[var(--color-text)] hover:bg-[var(--color-primary)]/10'
                        } transition-all duration-300`}
                    >
                        All Products
                        <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                            {products.length}
                        </span>
                    </Button>
                    
                    {categories.map((category, index) => {
                        const count = products.filter(p => p.expand?.category?.slug === category.slug).length;
                        return (
                            <motion.button
                                key={category.id}
                                onClick={() => router.push(`/shop?category=${category.slug}`)}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border ${
                                    selectedCategory === category.slug 
                                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-lg scale-105' 
                                        : 'bg-[var(--color-bg-card)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)]/5'
                                }`}
                            >
                                {category.name}
                                <span className="ml-1.5 opacity-70">({count})</span>
                            </motion.button>
                        );
                    })}
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <motion.div 
                        className="flex justify-center items-center min-h-[500px]"
                        variants={fadeInUp}
                    >
                        <div className="text-center">
                            <Loader2 className="w-16 h-16 text-[var(--color-primary)] animate-spin mx-auto mb-4" />
                            <p className="text-[var(--color-text-muted)]">Loading exquisite products...</p>
                        </div>
                    </motion.div>
                )}

                {/* Products Grid */}
                {!loading && (
                    <motion.div 
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                        variants={staggerContainer}
                    >
                        {filteredProducts.map((product, index) => (
                            <motion.div
                                key={product.id}
                                className="group bg-[var(--color-bg-card)] rounded-3xl overflow-hidden border border-[var(--color-border)] hover:shadow-2xl hover:shadow-[var(--color-primary)]/10 transition-all duration-500 hover:-translate-y-2"
                                variants={fadeInUp}
                                initial="hidden"
                                animate="visible"
                                whileHover={{ 
                                    y: -12,
                                    transition: { duration: 0.3 }
                                }}
                                style={{ transitionDelay: `${index * 50}ms` }}
                            >
                                {/* Product Image */}
                                <Link href={`/product/${product.slug}`}>
                                    <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-zinc-100 to-zinc-200">
                                        <AppImage
                                            src={product.images && product.images.length > 0 ? product.images[0] : '/placeholder-product.jpg'}
                                            alt={product.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            noiseSize="medium"
                                            showSkeleton={false}
                                        />
                                        {/* Sale Badge */}
                                        {product.sale_price && (
                                            <motion.div
                                                className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full"
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ type: 'spring', delay: 0.2 }}
                                            >
                                                SALE
                                            </motion.div>
                                        )}
                                        {/* Quick View Overlay */}
                                        <motion.div
                                            className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        >
                                            <motion.div
                                                className="bg-white rounded-full p-4"
                                                whileHover={{ scale: 1.1 }}
                                            >
                                                <Link href={`/product/${product.slug}`}>
                                                    <ShoppingCart size={24} className="text-[var(--color-primary)]" />
                                                </Link>
                                            </motion.div>
                                        </motion.div>
                                    </div>
                                </Link>

                                {/* Product Info */}
                                <div className="p-6">
                                    <Link href={`/product/${product.slug}`}>
                                        <motion.p 
                                            className="text-xs uppercase tracking-widest text-[var(--color-text-muted)] mb-2"
                                            whileHover={{ color: 'var(--color-primary)' }}
                                        >
                                            {product.expand?.category?.name || 'Product'}
                                        </motion.p>
                                        <h3 className="heading-primary text-lg leading-tight text-[var(--color-primary)] line-clamp-2 mb-4">
                                            {product.name}
                                        </h3>
                                    </Link>

                                    {/* Rating */}
                                    {product.rating && (
                                        <div className="flex items-center gap-1 mb-4">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <svg
                                                    key={star}
                                                    className={`w-4 h-4 ${
                                                        star <= Math.round(product.rating!)
                                                            ? 'text-yellow-400 fill-yellow-400'
                                                            : 'text-gray-300'
                                                    }`}
                                                    viewBox="0 0 20 20"
                                                >
                                                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                                </svg>
                                            ))}
                                            <span className="text-xs text-[var(--color-text-muted)] ml-2">({product.rating})</span>
                                        </div>
                                    )}

                                    {/* Price and Add to Cart */}
                                    <div className="flex justify-between items-center pt-4 border-t border-[var(--color-border)]">
                                        <div className="flex flex-col">
                                            {product.sale_price ? (
                                                <>
                                                    <span className="text-xs line-through text-[var(--color-text-muted)]">
                                                        ${product.price}
                                                    </span>
                                                    <span className="text-2xl font-bold text-[var(--color-primary)]">
                                                        ${product.sale_price}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="text-2xl font-bold text-[var(--color-primary)]">
                                                    ${product.price}
                                                </span>
                                            )}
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
                        ))}
                    </motion.div>
                )}

                {/* Empty State */}
                {!loading && filteredProducts.length === 0 && (
                    <motion.div 
                        className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-16 text-center border border-[var(--color-border)]"
                        variants={fadeInUp}
                    >
                        <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShoppingCart size={40} className="text-[var(--color-primary)]" />
                        </div>
                        <h3 className="heading-primary text-2xl text-[var(--color-primary)] mb-4">
                            No Products Found
                        </h3>
                        <p className="body-text text-[var(--color-text-muted)] mb-8">
                            Try selecting a different category or check back later for new arrivals.
                        </p>
                        <Button 
                            onClick={() => router.push('/shop')}
                            className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white"
                        >
                            View All Products
                        </Button>
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
