'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/src/shared/ui/button';
import { Badge } from '@/src/shared/ui/badge';
import { ShoppingCart, Search, Heart, User, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeIn } from '@/src/shared/hooks/useScrollAnimation';
import { pb } from '@/src/shared/lib/pocketbase';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { useRouter } from 'next/navigation';

export function Navbar() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [user, setUser] = useState<{ name: string; avatar?: string } | null>(null);
    const totalItems = useCartStore((state) => state.getTotalItems());
    const router = useRouter();

    useEffect(() => {
        // Listen for auth changes
        const updateUserInfo = (token: string | null, model: unknown) => {
            if (model && typeof model === 'object' && 'email' in model) {
                const userRecord = model as { name?: string; email?: string; avatar?: string };
                setUser({
                    name: userRecord.name || userRecord.email?.split('@')[0] || 'User',
                    avatar: userRecord.avatar,
                });
            } else {
                setUser(null);
            }
        };

        // Initial auth state check via onChange subscription
        const unsubscribe = pb.authStore.onChange(updateUserInfo);

        // Set initial user info if already logged in
        if (pb.authStore.isValid && pb.authStore.model) {
            updateUserInfo(pb.authStore.token, pb.authStore.model);
        }

        return () => unsubscribe();
    }, []);

    const handleLogout = () => {
        pb.authStore.clear();
        setUser(null);
        window.location.href = '/';
    };

    const navLinks = [
        { name: 'Shop', href: '/shop' },
        { name: 'Categories', href: '/categories' },
        { name: 'Collections', href: '/collections' },
        { name: 'Deals', href: '/deals' },
    ];

    const submitSearch = () => {
        const q = searchQuery.trim();
        if (!q) return;
        router.push(`/shop?q=${encodeURIComponent(q)}`);
        setIsSearchOpen(false);
    };

    return (
        <>
            {/* Desktop Navbar */}
            <motion.nav
                className="sticky top-0 z-50 border-b border-[var(--color-border)] backdrop-blur-xl bg-[var(--color-bg)]/90 hidden md:block"
                initial="hidden"
                animate="visible"
                variants={fadeIn}
                transition={{ duration: 0.6, delay: 0.2 }}
            >
                <div className="w-[80vw] max-w-none mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <motion.div
                            className="flex items-center gap-8"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Link href="/" className="group">
                                <motion.h1
                                    className="heading-primary text-3xl tracking-tight text-[var(--color-primary)]"
                                    whileHover={{ scale: 1.02 }}
                                >
                                    NovaStore
                                </motion.h1>
                            </Link>

                            <motion.div
                                className="flex items-center gap-6 body-text text-sm"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                            >
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        className="text-[var(--color-text-primary)] hover:text-[var(--color-primary)] transition-colors relative group"
                                    >
                                        {link.name}
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[var(--color-primary)] transition-all group-hover:w-full" />
                                    </Link>
                                ))}
                            </motion.div>
                        </motion.div>

                        {/* Right Section */}
                        <motion.div
                            className="flex items-center gap-4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {/* Search Bar */}
                            <div className="relative">
                                <motion.div
                                    className={`flex items-center bg-white/80 dark:bg-zinc-800/80 border border-[var(--color-border)] rounded-full transition-all duration-300 ${
                                        isSearchOpen ? 'w-80' : 'w-48'
                                    }`}
                                    whileHover={{ borderColor: 'var(--color-primary)' }}
                                >
                                    <Search className="ml-3 text-[var(--color-text-muted)]" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search..."
                                        className="w-full bg-transparent py-2.5 px-3 text-sm body-text focus:outline-none text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') submitSearch();
                                        }}
                                        onFocus={() => setIsSearchOpen(true)}
                                        onBlur={() => setIsSearchOpen(false)}
                                    />
                                </motion.div>
                            </div>

                            {/* Wishlist */}
                            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                <Link href="/wishlist">
                                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-[var(--color-primary)]/10">
                                        <Heart size={20} className="text-[var(--color-text-primary)]" />
                                    </Button>
                                </Link>
                            </motion.div>

                            {/* Cart */}
                            <Link href="/cart">
                                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-[var(--color-primary)]/10 relative">
                                        <ShoppingCart size={20} className="text-[var(--color-text-primary)]" />
                                        {totalItems > 0 && (
                                            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-[var(--color-primary)] text-white">
                                                {totalItems > 99 ? '99+' : totalItems}
                                            </Badge>
                                        )}
                                    </Button>
                                </motion.div>
                            </Link>

                            {/* User Menu */}
                            {user ? (
                                <motion.div
                                    className="relative group"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity">
                                        <span className="text-base font-medium text-white">
                                            {user.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    
                                    {/* Dropdown Menu */}
                                    <motion.div
                                        className="absolute right-0 top-full mt-2 w-56 bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl rounded-2xl shadow-xl border border-[var(--color-border)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200"
                                        initial={{ y: -10 }}
                                        animate={{ y: 0 }}
                                    >
                                        <div className="p-4 border-b border-[var(--color-border)]">
                                            <p className="heading-primary text-base text-[var(--color-primary)]">{user.name}</p>
                                            <p className="body-text text-xs text-[var(--color-text-muted)] mt-1">My Account</p>
                                        </div>
                                        <div className="p-2">
                                            <Link href="/profile" className="flex items-center gap-3 px-3 py-2.5 body-text text-sm text-[var(--color-text-primary)] hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                                                <User size={16} />
                                                Profile
                                            </Link>
                                            <Link href="/orders" className="flex items-center gap-3 px-3 py-2.5 body-text text-sm text-[var(--color-text-primary)] hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                                    <line x1="3" y1="6" x2="21" y2="6" />
                                                    <path d="M16 10a4 4 0 0 1-8 0" />
                                                </svg>
                                                Orders
                                            </Link>
                                            <Link href="/wishlist" className="flex items-center gap-3 px-3 py-2.5 body-text text-sm text-[var(--color-text-primary)] hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-xl transition-colors">
                                                <Heart size={16} />
                                                Wishlist
                                            </Link>
                                            <div className="border-t border-[var(--color-border)] my-2" />
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 body-text text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                                    <polyline points="16 17 21 12 16 7" />
                                                    <line x1="21" y1="12" x2="9" y2="12" />
                                                </svg>
                                                Logout
                                            </button>
                                        </div>
                                    </motion.div>
                                </motion.div>
                            ) : (
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Link href="/login">
                                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-[var(--color-primary)]/10">
                                            <User size={20} className="text-[var(--color-text-primary)]" />
                                        </Button>
                                    </Link>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </motion.nav>

            {/* Mobile Bottom Navigation */}
            <motion.div
                className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-t border-[var(--color-border)]"
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
            >
                <div className="flex items-center justify-around py-3">
                    {/* Home */}
                    <Link href="/">
                        <motion.button
                            className="flex flex-col items-center gap-1 text-[var(--color-primary)]"
                            whileTap={{ scale: 0.9 }}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                <polyline points="9 22 9 12 15 12 15 22" />
                            </svg>
                            <span className="text-xs body-text">Home</span>
                        </motion.button>
                    </Link>

                    {/* Search */}
                    <motion.button
                        className="flex flex-col items-center gap-1 text-[var(--color-text-muted)]"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsSearchOpen(!isSearchOpen)}
                    >
                        <Search size={22} />
                        <span className="text-xs body-text">Search</span>
                    </motion.button>

                    {/* Cart */}
                    <Link href="/cart">
                        <motion.button
                            className="flex flex-col items-center gap-1 text-[var(--color-text-muted)] relative"
                            whileTap={{ scale: 0.9 }}
                        >
                            <ShoppingCart size={22} />
                            <span className="text-xs body-text">Cart</span>
                            {totalItems > 0 && (
                                <Badge className="absolute top-0 right-2 h-4 w-4 flex items-center justify-center p-0 text-[9px] bg-[var(--color-primary)] text-white rounded-full">
                                    {totalItems > 9 ? '9+' : totalItems}
                                </Badge>
                            )}
                        </motion.button>
                    </Link>

                    {/* Wishlist */}
                    <motion.button
                        className="flex flex-col items-center gap-1 text-[var(--color-text-muted)]"
                        whileTap={{ scale: 0.9 }}
                    >
                        <Link href="/wishlist" className="flex flex-col items-center gap-1">
                            <Heart size={22} />
                            <span className="text-xs body-text">Wishlist</span>
                        </Link>
                    </motion.button>

                    {/* Account */}
                    <Link href={user ? '/profile' : '/login'}>
                        <motion.button
                            className="flex flex-col items-center gap-1 text-[var(--color-text-muted)]"
                            whileTap={{ scale: 0.9 }}
                        >
                            <User size={22} />
                            <span className="text-xs body-text">{user ? 'Account' : 'Login'}</span>
                        </motion.button>
                    </Link>
                </div>
            </motion.div>

            {/* Mobile Search Overlay */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        className="fixed inset-0 z-[60] md:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSearchOpen(false)}
                    >
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
                        <motion.div
                            className="absolute top-0 left-0 right-0 p-4 bg-white dark:bg-zinc-900"
                            initial={{ y: -100 }}
                            animate={{ y: 0 }}
                            exit={{ y: -100 }}
                            transition={{ type: 'spring', damping: 25 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-3">
                                <Search className="text-[var(--color-text-muted)]" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    className="flex-1 bg-transparent py-2 body-text text-[var(--color-text-primary)] focus:outline-none"
                                    autoFocus
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') submitSearch();
                                    }}
                                />
                                <button
                                    onClick={() => setIsSearchOpen(false)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"
                                >
                                    <X size={20} className="text-[var(--color-text-muted)]" />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
