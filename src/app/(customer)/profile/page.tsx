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
import { useRouter } from 'next/navigation';

type PbUser = { id: string; email?: string; name?: string; avatar?: string };

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<PbUser | null>(null);

    useEffect(() => {
        const updateUserInfo = (_token: string | null, model: unknown) => {
            if (model && typeof model === 'object' && 'id' in model) setUser(model as PbUser);
            else setUser(null);
        };
        const unsubscribe = pb.authStore.onChange(updateUserInfo);
        const current = pb.authStore.record ?? pb.authStore.model;
        if (pb.authStore.isValid && current) updateUserInfo(pb.authStore.token, current);
        return () => unsubscribe();
    }, []);

    const displayName = useMemo(() => user?.name || user?.email?.split('@')[0] || 'User', [user]);

    const handleLogout = () => {
        pb.authStore.clear();
        router.push('/');
    };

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
                    <h1 className="heading-primary text-5xl text-[var(--color-primary)] md:text-6xl">Profile</h1>
                    <p className="body-text mt-3 text-lg text-[var(--color-text-muted)]">Manage your account and view recent activity.</p>
                </motion.div>

                {!user ? (
                    <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                            <User size={36} className="text-[var(--color-primary)]" />
                        </div>
                        <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">You’re not signed in</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">Sign in to access your profile, orders, and wishlist.</p>
                        <Button render={<Link href="/login" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Go to login
                        </Button>
                    </motion.div>
                ) : (
                    <motion.div className="grid gap-8 lg:grid-cols-3" variants={staggerContainer}>
                        <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 lg:col-span-1">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-xl font-semibold text-white">
                                    {displayName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="heading-primary text-2xl text-[var(--color-primary)]">{displayName}</p>
                                    <p className="body-text text-sm text-[var(--color-text-muted)]">{user.email}</p>
                                </div>
                            </div>

                            <nav className="mt-8 space-y-2">
                                <Link href="/orders" className="flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-[var(--color-primary)]/8">
                                    <Package size={18} className="text-[var(--color-primary)]" />
                                    <span className="body-text text-sm text-[var(--color-text-primary)]">Orders</span>
                                </Link>
                                <Link href="/wishlist" className="flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-[var(--color-primary)]/8">
                                    <Heart size={18} className="text-[var(--color-primary)]" />
                                    <span className="body-text text-sm text-[var(--color-text-primary)]">Wishlist</span>
                                </Link>
                                <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-2xl p-3 text-red-600 transition-colors hover:bg-red-500/10">
                                    <LogOut size={18} />
                                    <span className="body-text text-sm">Logout</span>
                                </button>
                            </nav>
                        </motion.div>

                        <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-10 lg:col-span-2">
                            <h2 className="heading-primary mb-4 text-3xl text-[var(--color-primary)]">Account</h2>
                            <p className="body-text mb-8 text-[var(--color-text-muted)]">
                                Profile editing and saved addresses are coming soon. For now, use the navigation to view orders and wishlist.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Button render={<Link href="/orders" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                                    View orders
                                </Button>
                                <Button render={<Link href="/wishlist" />} variant="outline" className="border-[var(--color-border-strong)]">
                                    View wishlist
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
