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
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />
            
            <motion.main 
                className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-20"
                initial="hidden"
                animate="visible"
            >
                <motion.div 
                    className="w-full max-w-md"
                    variants={fadeInUp}
                >
                    {/* Card Container */}
                    <div className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl rounded-3xl p-8 md:p-10 border border-[var(--color-border)] shadow-xl">
                        {/* Header */}
                        <div className="text-center mb-10">
                            <motion.h1 
                                className="heading-primary text-3xl md:text-4xl text-[var(--color-primary)] mb-3"
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                {isLogin ? 'Welcome Back' : 'Create Account'}
                            </motion.h1>
                            <motion.p 
                                className="body-text text-[var(--color-text-muted)]"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                            >
                                {isLogin 
                                    ? 'Sign in to continue to NovaStore' 
                                    : 'Join us and start your shopping journey'}
                            </motion.p>
                        </div>

                        {/* Form Container with Animation */}
                        <AnimatePresence mode="wait">
                            {isLogin ? (
                                <motion.div
                                    key="login"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="register"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Terms and Privacy */}
                    <motion.p 
                        className="body-text text-center text-[var(--color-text-muted)] text-xs mt-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        By continuing, you agree to our{' '}
                        <a href="#" className="text-[var(--color-primary)] hover:underline">Terms of Service</a>
                        {' '}and{' '}
                        <a href="#" className="text-[var(--color-primary)] hover:underline">Privacy Policy</a>
                    </motion.p>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}