'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />
            
            <motion.main 
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                animate="visible"
            >
                <motion.div variants={fadeInUp} className="mb-12">
                    <h1 className="heading-primary text-5xl md:text-6xl text-[var(--color-primary)] mb-4">
                        Login
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg">
                        Welcome back! Please login to your account.
                    </p>
                </motion.div>

                {/* Placeholder content */}
                <motion.div 
                    className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-12 text-center border border-[var(--color-border)] max-w-md mx-auto"
                    variants={fadeInUp}
                >
                    <p className="body-text text-[var(--color-text-muted)] mb-6">
                        Login page content coming soon...
                    </p>
                    <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
                        Login Placeholder
                    </Button>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}
