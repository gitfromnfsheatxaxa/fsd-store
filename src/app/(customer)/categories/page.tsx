'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { productService, type Category } from '@/src/features/products';
import { Loader2, Package, ArrowRight } from 'lucide-react';

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const allCategories = await productService.getAllCategories();
                setCategories(allCategories);
            } catch (err) {
                console.error('Failed to fetch categories:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const categoryIcons = [
        '💻', '👕', '🏠', '⚽', '💄', '📱', '👟', '🛋️', '🎾', '🧴'
    ];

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
                <motion.div variants={fadeInUp} className="mb-20 text-center">
                    <motion.span 
                        className="inline-block text-sm uppercase tracking-widest text-[var(--color-primary)] mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        Browse by Category
                    </motion.span>
                    <h1 className="heading-primary text-5xl md:text-7xl text-[var(--color-primary)] mb-6">
                        Our Categories
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
                        Discover our carefully curated collections, each representing a unique aspect of premium lifestyle and quality.
                    </p>
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <motion.div 
                        className="flex justify-center items-center min-h-[500px]"
                        variants={fadeInUp}
                    >
                        <div className="text-center">
                            <Loader2 className="w-16 h-16 text-[var(--color-primary)] animate-spin mx-auto mb-4" />
                            <p className="text-[var(--color-text-muted)]">Loading categories...</p>
                        </div>
                    </motion.div>
                )}

                {/* Categories Grid */}
                {!loading && categories.length > 0 && (
                    <motion.div 
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        variants={staggerContainer}
                    >
                        {categories.map((category, index) => (
                            <motion.div
                                key={category.id}
                                className="group relative bg-[var(--color-bg-card)] rounded-3xl overflow-hidden border border-[var(--color-border)] hover:shadow-2xl hover:shadow-[var(--color-primary)]/10 transition-all duration-500"
                                variants={fadeInUp}
                                initial="hidden"
                                animate="visible"
                                whileHover={{ 
                                    y: -12,
                                    transition: { duration: 0.3 }
                                }}
                            >
                                {/* Decorative Background */}
                                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                
                                <Link href={`/shop?category=${category.slug}`}>
                                    <div className="relative p-10">
                                        {/* Icon */}
                                        <motion.div 
                                            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 text-4xl"
                                            whileHover={{ scale: 1.1, rotate: 5 }}
                                            transition={{ type: 'spring', stiffness: 300 }}
                                        >
                                            {categoryIcons[index % categoryIcons.length]}
                                        </motion.div>

                                        {/* Content */}
                                        <h3 className="heading-primary text-3xl text-[var(--color-primary)] mb-4">
                                            {category.name}
                                        </h3>
                                        
                                        {category.description && (
                                            <p className="body-text text-[var(--color-text-muted)] text-lg mb-8 line-clamp-2">
                                                {category.description}
                                            </p>
                                        )}

                                        {/* Arrow */}
                                        <motion.div 
                                            className="flex items-center text-[var(--color-primary)] font-medium text-lg"
                                            initial={{ x: 0 }}
                                            whileHover={{ x: 10 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <span>Explore Collection</span>
                                            <ArrowRight className="ml-3 w-5 h-5" />
                                        </motion.div>
                                    </div>
                                </Link>

                                {/* Corner Decoration */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[var(--color-primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                {/* Empty State */}
                {!loading && categories.length === 0 && (
                    <motion.div 
                        className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-16 text-center border border-[var(--color-border)]"
                        variants={fadeInUp}
                    >
                        <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Package size={40} className="text-[var(--color-primary)]" />
                        </div>
                        <h3 className="heading-primary text-2xl text-[var(--color-primary)] mb-4">
                            No Categories Available
                        </h3>
                        <p className="body-text text-[var(--color-text-muted)] mb-8">
                            Check back later for new categories and exciting products.
                        </p>
                        <Link href="/">
                            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white">
                                Back to Home
                            </Button>
                        </Link>
                    </motion.div>
                )}

                {/* Stats Section */}
                {!loading && categories.length > 0 && (
                    <motion.div 
                        className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
                        variants={fadeInUp}
                    >
                        {[
                            { label: 'Categories', value: categories.length },
                            { label: 'Products', value: '50+' },
                            { label: 'Happy Customers', value: '1000+' },
                            { label: 'Years Experience', value: '5+' },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                className="text-center p-6 bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border)]"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + index * 0.1 }}
                            >
                                <motion.div 
                                    className="text-4xl md:text-5xl font-bold text-[var(--color-primary)] mb-2"
                                    whileHover={{ scale: 1.1 }}
                                >
                                    {stat.value}
                                </motion.div>
                                <p className="text-sm uppercase tracking-widest text-[var(--color-text-muted)]">
                                    {stat.label}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
