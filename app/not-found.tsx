'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />
            
            <motion.main 
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                animate="visible"
            >
                <motion.div variants={fadeInUp} className="mb-12 text-center">
                    <h1 className="heading-primary text-8xl md:text-9xl text-[var(--color-primary)] mb-6">
                        404
                    </h1>
                    <h2 className="heading-primary text-4xl md:text-5xl text-[var(--color-primary)] mb-4">
                        Page Not Found
                    </h2>
                    <p className="body-text text-[var(--color-text-muted)] text-lg max-w-md mx-auto mb-8">
                        The page you are looking for doesn't exist or has been moved.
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
