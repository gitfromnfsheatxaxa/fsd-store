// src/app/(customer)/HomePage/sections/Hero/Hero.tsx
'use client';

import { Button } from '@/src/shared/ui/button';
import { Badge } from '@/src/shared/ui/badge';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { fadeInUp, slideInLeft, slideInRight, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { AppImage } from '@/src/shared/ui/AppImage';

const stats = [
    { label: 'Craft', value: 'Premium' },
    { label: 'Shipping', value: 'Fast' },
    { label: 'Support', value: 'Always' },
];

export function Hero() {
    return (
        <section className="paper-grain relative overflow-hidden py-20 md:py-28">
            {/* Decorative glows */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[var(--color-primary)]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-[var(--color-accent)]/15 blur-3xl" />

            <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-6 md:grid-cols-2 md:px-8">
                <motion.div
                    className="space-y-7"
                    initial="hidden"
                    animate="visible"
                    variants={staggerContainer}
                >
                    <motion.div variants={slideInLeft}>
                        <Badge className="border-[var(--color-border-strong)] bg-[var(--color-bg-card)] px-4 py-1.5 text-[var(--color-accent-dark)]">
                            Curated · Premium · Timeless
                        </Badge>
                    </motion.div>

                    <motion.h1
                        className="heading-primary text-5xl leading-[1.02] tracking-tight text-[var(--color-primary)] md:text-7xl"
                        variants={slideInLeft}
                    >
                        Elevate the everyday
                        <br />
                        with <span className="italic text-[var(--color-accent-dark)]">refined</span> essentials
                    </motion.h1>

                    <motion.p
                        className="body-text max-w-xl text-lg leading-relaxed text-[var(--color-text-muted)]"
                        variants={slideInLeft}
                    >
                        Discover a curated collection designed for modern living — exceptional materials,
                        thoughtful details, and a quiet confidence that lasts.
                    </motion.p>

                    <motion.div className="flex flex-wrap gap-3" variants={slideInLeft}>
                        <Button
                            size="lg"
                            render={<Link href="/shop" />}
                            className="h-12 bg-[var(--color-primary)] px-7 text-base text-white shadow-[var(--shadow-md)] hover:bg-[var(--color-primary-dark)]"
                        >
                            Shop Collection
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            render={<Link href="/collections" />}
                            className="h-12 border-[var(--color-border-strong)] bg-[var(--color-bg-card)] px-7 text-base text-[var(--color-primary)] hover:bg-[var(--color-bg-elevated)]"
                        >
                            Explore Collections
                        </Button>
                    </motion.div>

                    <motion.div className="grid grid-cols-3 gap-3 pt-2" variants={slideInLeft}>
                        {stats.map((s) => (
                            <div
                                key={s.label}
                                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-3"
                            >
                                <p className="eyebrow">{s.label}</p>
                                <p className="heading-primary mt-1 text-xl text-[var(--color-primary)]">{s.value}</p>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>

                <motion.div
                    className="hidden md:block"
                    variants={slideInRight}
                    initial="hidden"
                    animate="visible"
                >
                    <div className="relative">
                        <div className="absolute -inset-6 rounded-[2.5rem] bg-[var(--color-accent)]/10 blur-2xl" />
                        <motion.div
                            className="relative overflow-hidden rounded-[2.25rem] border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[var(--shadow-lg)]"
                            variants={fadeInUp}
                        >
                            <div className="aspect-[6/5] overflow-hidden">
                                <AppImage
                                    src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&auto=format&fit=crop&q=60"
                                    alt="A premium NovaStore featured product"
                                    className="h-full w-full object-cover"
                                    noiseSize="medium"
                                    showSkeleton
                                    priority
                                />
                            </div>
                            <div className="p-6">
                                <p className="eyebrow">Featured Edit</p>
                                <p className="heading-primary mt-2 text-2xl text-[var(--color-primary)]">
                                    Signature pieces for a modern home
                                </p>
                                <p className="body-text mt-2 line-clamp-2 text-[var(--color-text-muted)]">
                                    Thoughtfully selected items that pair effortlessly with your lifestyle.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
