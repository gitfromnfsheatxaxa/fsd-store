'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { pb } from '@/src/shared/lib/pocketbase';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/src/shared/ui/button';
import { useEffect, useMemo, useState } from 'react';
import { User, Package, Heart, LogOut } from 'lucide-react';

type PbUser = { id: string; email?: string; name?: string; avatar?: string };

export default function ProfilePage() {
    const [user, setUser] = useState<PbUser | null>(null);

    useEffect(() => {
        const updateUserInfo = (_token: string | null, model: unknown) => {
            if (model && typeof model === 'object' && 'id' in model) {
                const record = model as PbUser;
                setUser(record);
            } else {
                setUser(null);
            }
        };

        const unsubscribe = pb.authStore.onChange(updateUserInfo);
        if (pb.authStore.isValid && pb.authStore.model) updateUserInfo(pb.authStore.token, pb.authStore.model);
        return () => unsubscribe();
    }, []);

    const displayName = useMemo(() => {
        if (!user) return '';
        return user.name || user.email?.split('@')[0] || 'User';
    }, [user]);

    const handleLogout = () => {
        pb.authStore.clear();
        window.location.href = '/';
    };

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
                        Profile
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg">
                        Manage your account and view recent activity.
                    </p>
                </motion.div>

                {!user ? (
                    <motion.div
                        className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-12 text-center border border-[var(--color-border)]"
                        variants={fadeInUp}
                    >
                        <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <User size={40} className="text-[var(--color-primary)]" />
                        </div>
                        <h3 className="heading-primary text-2xl text-[var(--color-primary)] mb-4">
                            You’re not signed in
                        </h3>
                        <p className="body-text text-[var(--color-text-muted)] mb-8">
                            Sign in to access your profile, orders, and wishlist.
                        </p>
                        <Link href="/login">
                            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white">
                                Go to Login
                            </Button>
                        </Link>
                    </motion.div>
                ) : (
                    <motion.div className="grid gap-8 lg:grid-cols-3" variants={staggerContainer}>
                        <motion.div
                            className="lg:col-span-1 bg-[var(--color-bg-card)] rounded-3xl p-8 border border-[var(--color-border)]"
                            variants={fadeInUp}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                                    <span className="text-xl font-semibold text-white">{displayName.charAt(0).toUpperCase()}</span>
                                </div>
                                <div>
                                    <p className="heading-primary text-2xl text-[var(--color-primary)]">{displayName}</p>
                                    <p className="body-text text-sm text-[var(--color-text-muted)]">{user.email}</p>
                                </div>
                            </div>

                            <div className="mt-8 space-y-3">
                                <Link href="/orders" className="flex items-center gap-3 p-3 rounded-2xl hover:bg-black/5 transition-colors">
                                    <Package size={18} className="text-[var(--color-primary)]" />
                                    <span className="body-text text-sm text-[var(--color-text-primary)]">Orders</span>
                                </Link>
                                <Link href="/wishlist" className="flex items-center gap-3 p-3 rounded-2xl hover:bg-black/5 transition-colors">
                                    <Heart size={18} className="text-[var(--color-primary)]" />
                                    <span className="body-text text-sm text-[var(--color-text-primary)]">Wishlist</span>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-red-50 transition-colors text-red-600"
                                >
                                    <LogOut size={18} />
                                    <span className="body-text text-sm">Logout</span>
                                </button>
                            </div>
                        </motion.div>

                        <motion.div
                            className="lg:col-span-2 bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-10 border border-[var(--color-border)]"
                            variants={fadeInUp}
                        >
                            <h2 className="heading-primary text-3xl text-[var(--color-primary)] mb-4">Account</h2>
                            <p className="body-text text-[var(--color-text-muted)] mb-8">
                                Profile editing and saved addresses can be added next. For now, you can use the navigation to view orders and wishlist.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Link href="/orders">
                                    <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white">
                                        View Orders
                                    </Button>
                                </Link>
                                <Link href="/wishlist">
                                    <Button variant="outline" className="border-[var(--color-border)]">
                                        View Wishlist
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}

