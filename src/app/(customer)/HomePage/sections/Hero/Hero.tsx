// src/app/(customer)/HomePage/sections/Hero/Hero.tsx
'use client';

import { Button } from '@/src/shared/ui/button';
import { Badge } from '@/src/shared/ui/badge';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { fadeInUp, slideInLeft, slideInRight, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { AppImage } from '@/src/shared/ui/AppImage';

export function Hero() {
    return (
        <motion.section 
            className="relative overflow-hidden bg-[var(--color-bg  )] py-20 md:py-28"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
        >
            {/* Decorative gradients */}
            <div className="pointer-events-none absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-[var(--color-primary)]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-[var(--color-primary)]/15 blur-3xl" />

            <div className="w-[80vw] max-w-none mx-auto px-6 grid md:grid-cols-2 gap-14 items-center relative">
                <motion.div className="space-y-8" variants={staggerContainer}>
                    <motion.div variants={slideInLeft}>
                        <Badge
                            variant="secondary"
                            className="text-sm px-4 py-1.5 bg-white/70 border-[var(--color-border)] text-[var(--color-primary)] backdrop-blur-sm"
                        >
                            Curated • Premium • Timeless
                        </Badge>
                    </motion.div>

                    <motion.h2 
                        className="heading-primary text-5xl md:text-7xl leading-[0.95] tracking-tight text-[var(--color-primary)]"
                        variants={slideInLeft}
                    >
                        Elevate the everyday
                        <br />
                        with refined essentials
                    </motion.h2>

                    <motion.p 
                        className="body-text text-lg text-[var(--color-text-muted)] max-w-xl leading-relaxed"
                        variants={slideInLeft}
                    >
                        Discover a curated collection designed for modern living—exceptional materials,
                        thoughtful details, and a quiet confidence that lasts.
                    </motion.p>

                    <motion.div 
                        className="flex flex-wrap gap-4"
                        variants={slideInLeft}
                    >
                        <Link href="/shop">
                            <Button
                                size="lg"
                                className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] font-medium shadow-lg shadow-[var(--color-primary)]/15"
                            >
                                Shop Collection
                            </Button>
                        </Link>

                        <Link href="/collections">
                            <Button
                                size="lg"
                                variant="outline"
                                className="border-[var(--color-border)] bg-white/60 hover:bg-white/80 text-[var(--color-primary)]"
                            >
                                Explore Collections
                            </Button>
                        </Link>
                    </motion.div>

                    <motion.div
                        className="grid grid-cols-3 gap-4 pt-2"
                        variants={slideInLeft}
                    >
                        {[
                            { label: 'Craft', value: 'Premium' },
                            { label: 'Shipping', value: 'Fast' },
                            { label: 'Support', value: 'Always' },
                        ].map((s) => (
                            <div
                                key={s.label}
                                className="rounded-2xl border border-[var(--color-border)] bg-white/60 px-4 py-3 backdrop-blur-sm"
                            >
                                <p className="text-xs uppercase tracking-widest text-[var(--color-text-muted)]">{s.label}</p>
                                <p className="heading-primary text-xl text-[var(--color-primary)] mt-1">{s.value}</p>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>

                <motion.div 
                    className="hidden md:block"
                    variants={slideInRight}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                >
                    <div className="relative">
                        <div className="absolute -inset-6 rounded-[2.5rem] bg-[var(--color-primary)]/10 blur-2xl" />
                        <div className="relative rounded-[2.25rem] overflow-hidden border border-[var(--color-border)] bg-white/50 backdrop-blur-sm shadow-2xl">
                            <div className="aspect-[6/5]">
                                <AppImage
                                    src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&auto=format&fit=crop&q=60"
                                    alt="NovaStore featured"
                                    className="w-full h-full object-cover"
                                    noiseSize="medium"
                                    showSkeleton={true}
                                />
                            </div>
                            <div className="p-6">
                                <p className="text-xs uppercase tracking-widest text-[var(--color-text-muted)]">
                                    Featured Edit
                                </p>
                                <p className="heading-primary text-2xl text-[var(--color-primary)] mt-2">
                                    Signature pieces for a modern home
                                </p>
                                <p className="body-text text-[var(--color-text-muted)] mt-2 line-clamp-2">
                                    Thoughtfully selected items that pair effortlessly with your lifestyle.
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.section>
    );
}
