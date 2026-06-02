'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { productService, type Category } from '@/src/features/products';
import { Package, ArrowRight } from 'lucide-react';

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const all = await productService.getAllCategories();
                if (active) setCategories(all);
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : 'Failed to load categories');
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <motion.main
                className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div variants={fadeInUp} className="mb-16 text-center">
                    <p className="eyebrow">Browse by category</p>
                    <h1 className="heading-primary mt-3 text-5xl text-[var(--color-primary)] md:text-7xl">Our Categories</h1>
                    <p className="body-text mx-auto mt-4 max-w-2xl text-lg text-[var(--color-text-muted)]">
                        Carefully curated collections, each representing a unique aspect of premium lifestyle and quality.
                    </p>
                </motion.div>

                {loading && (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-56 animate-pulse rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)]" />
                        ))}
                    </div>
                )}

                {!loading && error && (
                    <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center">
                        <p className="body-text text-[var(--color-text-muted)]">{error}</p>
                    </motion.div>
                )}

                {!loading && !error && categories.length > 0 && (
                    <motion.div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8" variants={staggerContainer}>
                        {categories.map((category, index) => (
                            <motion.div key={category.id} variants={fadeInUp} whileHover={{ y: -6 }} transition={{ duration: 0.3 }}>
                                <Link
                                    href={`/shop?category=${category.slug}`}
                                    className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 transition-shadow duration-500 hover:shadow-[var(--shadow-lg)]"
                                >
                                    <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[var(--color-accent)]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                                    <span className="heading-primary text-5xl text-[var(--color-accent)]/40">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <h2 className="heading-primary mt-4 text-3xl text-[var(--color-primary)]">{category.name}</h2>
                                    {category.description && (
                                        <p className="body-text mt-2 line-clamp-2 text-[var(--color-text-muted)]">{category.description}</p>
                                    )}
                                    <span className="mt-6 inline-flex items-center gap-2 body-text font-medium text-[var(--color-primary)] transition-colors group-hover:text-[var(--color-accent-dark)]">
                                        Explore collection
                                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                                    </span>
                                </Link>
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                {!loading && !error && categories.length === 0 && (
                    <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-16 text-center">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                            <Package size={36} className="text-[var(--color-primary)]" />
                        </div>
                        <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">No categories available</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">Check back later for new categories.</p>
                        <Button render={<Link href="/" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Back to home
                        </Button>
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
