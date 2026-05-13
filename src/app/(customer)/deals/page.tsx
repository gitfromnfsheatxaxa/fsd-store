'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';

export default function DealsPage() {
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
                        Deals
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg">
                        Check out our latest offers and discounts.
                    </p>
                </motion.div>

                {/* Placeholder content */}
                <motion.div 
                    className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-12 text-center border border-[var(--color-border)]"
                    variants={fadeInUp}
                >
                    <p className="body-text text-[var(--color-text-muted)] mb-6">
                        Deals page content coming soon...
                    </p>
                    <Link href="/">
                        <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
                            Back to Home
                        </Button>
                    </Link>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}
