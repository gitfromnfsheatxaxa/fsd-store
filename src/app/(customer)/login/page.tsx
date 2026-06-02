'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { LoginForm } from '@/src/features/auth/ui/LoginForm';
import { RegisterForm } from '@/src/features/auth/ui/RegisterForm';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true);

    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <main className="flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-16 md:py-20">
                <motion.div className="w-full max-w-md" initial="hidden" animate="visible" variants={fadeInUp}>
                    <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 shadow-[var(--shadow-md)] md:p-10">
                        <div className="mb-8 text-center">
                            <h1 className="heading-primary text-3xl text-[var(--color-primary)] md:text-4xl">
                                {isLogin ? 'Welcome back' : 'Create account'}
                            </h1>
                            <p className="body-text mt-2 text-[var(--color-text-muted)]">
                                {isLogin ? 'Sign in to continue to NovaStore' : 'Join us and start your shopping journey'}
                            </p>
                        </div>

                        <AnimatePresence mode="wait">
                            {isLogin ? (
                                <motion.div key="login" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.25 }}>
                                    <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
                                </motion.div>
                            ) : (
                                <motion.div key="register" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                                    <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <p className="mt-8 text-center body-text text-xs text-[var(--color-text-muted)]">
                        By continuing, you agree to our{' '}
                        <a href="#" className="text-[var(--color-primary)] hover:underline">Terms of Service</a> and{' '}
                        <a href="#" className="text-[var(--color-primary)] hover:underline">Privacy Policy</a>
                    </p>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
