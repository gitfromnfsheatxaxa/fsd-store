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
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />

            <motion.main
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div variants={fadeInUp} className="mb-12">
                    <h1 className="heading-primary text-5xl md:text-6xl text-[var(--color-primary)] mb-4">
                        Wishlist
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg">
                        Save items you love and come back anytime.
                    </p>
                </motion.div>

                <motion.div
                    className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-16 text-center border border-[var(--color-border)]"
                    variants={fadeInUp}
                >
                    <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Heart size={40} className="text-[var(--color-primary)]" />
                    </div>
                    <h3 className="heading-primary text-2xl text-[var(--color-primary)] mb-4">
                        Your wishlist is empty
                    </h3>
                    <p className="body-text text-[var(--color-text-muted)] mb-8">
                        Browse the shop and tap the heart icon to save products.
                    </p>
                    <div className="flex justify-center gap-3 flex-wrap">
                        <Link href="/shop">
                            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white">
                                Browse Products
                                <ArrowRight className="ml-2" size={16} />
                            </Button>
                        </Link>
                        <Link href="/profile">
                            <Button variant="outline" className="border-[var(--color-border)]">
                                Back to Profile
                            </Button>
                        </Link>
                    </div>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}

