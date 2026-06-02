'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/src/shared/ui/button';
import { Heart, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <motion.main
                className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div variants={fadeInUp} className="mb-12">
                    <h1 className="heading-primary text-5xl text-[var(--color-primary)] md:text-6xl">Wishlist</h1>
                    <p className="body-text mt-3 text-lg text-[var(--color-text-muted)]">Save items you love and come back anytime.</p>
                </motion.div>

                <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-16 text-center">
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                        <Heart size={36} className="text-[var(--color-primary)]" />
                    </div>
                    <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">Your wishlist is empty</h2>
                    <p className="body-text mb-8 text-[var(--color-text-muted)]">Browse the shop and save the products you love.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button render={<Link href="/shop" />} className="gap-2 bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Browse products <ArrowRight size={16} />
                        </Button>
                        <Button render={<Link href="/profile" />} variant="outline" className="border-[var(--color-border-strong)]">
                            Back to profile
                        </Button>
                    </div>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}
