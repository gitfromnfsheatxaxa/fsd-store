'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <main className="flex min-h-[calc(100vh-200px)] items-center justify-center px-6 py-20">
                <motion.div className="text-center" initial="hidden" animate="visible" variants={fadeInUp}>
                    <p className="heading-primary text-[7rem] leading-none text-[var(--color-accent)]/30 md:text-[10rem]">404</p>
                    <h1 className="heading-primary -mt-4 text-4xl text-[var(--color-primary)] md:text-5xl">Page not found</h1>
                    <p className="body-text mx-auto mt-4 max-w-md text-lg text-[var(--color-text-muted)]">
                        The page you’re looking for doesn’t exist or has been moved.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Button render={<Link href="/" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Back to home
                        </Button>
                        <Button render={<Link href="/shop" />} variant="outline" className="border-[var(--color-border-strong)]">
                            Browse shop
                        </Button>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
