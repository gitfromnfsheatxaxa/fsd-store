'use client';

import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/src/shared/ui/badge';
import { ShoppingBag, Search, Heart, User, X, Home, LogOut, Package } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeIn } from '@/src/shared/hooks/useScrollAnimation';
import { pb } from '@/src/shared/lib/pocketbase';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { useRouter, usePathname } from 'next/navigation';

const navLinks = [
    { name: 'Shop', href: '/shop' },
    { name: 'Categories', href: '/categories' },
    { name: 'Collections', href: '/collections' },
    { name: 'Deals', href: '/deals' },
];

interface NavUser {
    name: string;
    avatar?: string;
}

export function Navbar() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [user, setUser] = useState<NavUser | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const totalItems = useCartStore((state) => state.getTotalItems());
    const router = useRouter();
    const pathname = usePathname();
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const updateUserInfo = (_token: string | null, model: unknown) => {
            if (model && typeof model === 'object' && 'email' in model) {
                const record = model as { name?: string; email?: string; avatar?: string };
                setUser({
                    name: record.name || record.email?.split('@')[0] || 'User',
                    avatar: record.avatar,
                });
            } else {
                setUser(null);
            }
        };

        const unsubscribe = pb.authStore.onChange(updateUserInfo);
        // `record` is the current API in PocketBase 0.26; `model` is a deprecated alias.
        const current = pb.authStore.record ?? pb.authStore.model;
        if (pb.authStore.isValid && current) {
            updateUserInfo(pb.authStore.token, current);
        }
        return () => unsubscribe();
    }, []);

    // Close the account dropdown on outside-click / Escape.
    useEffect(() => {
        if (!menuOpen) return;
        const onClick = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [menuOpen]);

    const handleLogout = () => {
        pb.authStore.clear();
        setUser(null);
        setMenuOpen(false);
        router.push('/');
    };

    const submitSearch = () => {
        const q = searchQuery.trim();
        if (!q) return;
        router.push(`/shop?q=${encodeURIComponent(q)}`);
        setIsSearchOpen(false);
    };

    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

    return (
        <>
            {/* ===== Desktop Navbar ===== */}
            <motion.nav
                className="sticky top-0 z-50 hidden border-b border-[var(--color-border)] bg-[var(--color-bg)]/85 backdrop-blur-xl md:block"
                initial="hidden"
                animate="visible"
                variants={fadeIn}
            >
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-8 px-6 py-4 md:px-8">
                    {/* Logo + links */}
                    <div className="flex items-center gap-10">
                        <Link href="/" className="group flex items-center gap-2" aria-label="NovaStore home">
                            <span className="h-2 w-2 rounded-full bg-[var(--color-accent)] transition-transform group-hover:scale-125" />
                            <span className="heading-primary text-2xl tracking-tight text-[var(--color-primary)]">
                                NovaStore
                            </span>
                        </Link>

                        <div className="flex items-center gap-7 body-text text-sm">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    aria-current={isActive(link.href) ? 'page' : undefined}
                                    className="group relative py-1 text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary)]"
                                >
                                    {link.name}
                                    <span
                                        className={`absolute -bottom-0.5 left-0 h-0.5 bg-[var(--color-accent)] transition-all duration-300 ${
                                            isActive(link.href) ? 'w-full' : 'w-0 group-hover:w-full'
                                        }`}
                                    />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Right section */}
                    <div className="flex items-center gap-2">
                        {/* Search */}
                        <div
                            className={`flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] transition-[width,border-color] duration-300 focus-within:border-[var(--color-accent)] ${
                                isSearchOpen ? 'w-72' : 'w-52'
                            }`}
                        >
                            <Search className="ml-3 text-[var(--color-text-muted)]" size={17} aria-hidden />
                            <input
                                type="search"
                                placeholder="Search products…"
                                aria-label="Search products"
                                className="w-full bg-transparent px-3 py-2.5 text-sm body-text text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && submitSearch()}
                                onFocus={() => setIsSearchOpen(true)}
                                onBlur={() => setIsSearchOpen(false)}
                            />
                        </div>

                        <Link href="/wishlist" aria-label="Wishlist" className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]">
                            <Heart size={19} />
                        </Link>

                        <Link href="/cart" aria-label={`Cart, ${totalItems} items`} className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]">
                            <ShoppingBag size={19} />
                            {totalItems > 0 && (
                                <Badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center p-0 text-[10px] bg-[var(--color-accent)] text-white">
                                    {totalItems > 99 ? '99+' : totalItems}
                                </Badge>
                            )}
                        </Link>

                        {/* Account */}
                        {user ? (
                            <div className="relative" ref={menuRef}>
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen((v) => !v)}
                                    aria-haspopup="menu"
                                    aria-expanded={menuOpen}
                                    aria-label="Account menu"
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)] text-base font-medium text-white transition-transform hover:scale-105 active:scale-95"
                                >
                                    {user.name.charAt(0).toUpperCase()}
                                </button>

                                <AnimatePresence>
                                    {menuOpen && (
                                        <motion.div
                                            role="menu"
                                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                            transition={{ duration: 0.18 }}
                                            className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[var(--shadow-lg)]"
                                        >
                                            <div className="border-b border-[var(--color-border)] p-4">
                                                <p className="heading-primary text-base text-[var(--color-primary)]">{user.name}</p>
                                                <p className="body-text mt-0.5 text-xs text-[var(--color-text-muted)]">My account</p>
                                            </div>
                                            <div className="p-2">
                                                <Link href="/profile" role="menuitem" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 body-text text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary)]/8">
                                                    <User size={16} /> Profile
                                                </Link>
                                                <Link href="/orders" role="menuitem" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 body-text text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary)]/8">
                                                    <Package size={16} /> Orders
                                                </Link>
                                                <Link href="/wishlist" role="menuitem" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 body-text text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary)]/8">
                                                    <Heart size={16} /> Wishlist
                                                </Link>
                                                <div className="my-2 border-t border-[var(--color-border)]" />
                                                <button type="button" role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 body-text text-sm text-red-600 transition-colors hover:bg-red-500/10">
                                                    <LogOut size={16} /> Logout
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <Link href="/login" aria-label="Sign in" className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]">
                                <User size={19} />
                            </Link>
                        )}
                    </div>
                </div>
            </motion.nav>

            {/* ===== Mobile bottom navigation ===== */}
            <motion.nav
                className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-xl md:hidden"
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
            >
                <div className="flex items-center justify-around py-2.5">
                    <Link href="/" aria-label="Home" className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors ${pathname === '/' ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>
                        <Home size={22} />
                        <span className="body-text text-[11px]">Home</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsSearchOpen(true)}
                        aria-label="Search"
                        className="flex flex-col items-center gap-1 px-3 py-1 text-[var(--color-text-muted)] active:scale-95"
                    >
                        <Search size={22} />
                        <span className="body-text text-[11px]">Search</span>
                    </button>

                    <Link href="/cart" aria-label="Cart" className={`relative flex flex-col items-center gap-1 px-3 py-1 transition-colors ${isActive('/cart') ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>
                        <ShoppingBag size={22} />
                        {totalItems > 0 && (
                            <span className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[9px] font-medium text-white">
                                {totalItems > 9 ? '9+' : totalItems}
                            </span>
                        )}
                        <span className="body-text text-[11px]">Cart</span>
                    </Link>

                    <Link href="/wishlist" aria-label="Wishlist" className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors ${isActive('/wishlist') ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>
                        <Heart size={22} />
                        <span className="body-text text-[11px]">Wishlist</span>
                    </Link>

                    <Link href={user ? '/profile' : '/login'} aria-label={user ? 'Account' : 'Sign in'} className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors ${isActive('/profile') || isActive('/login') ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>
                        <User size={22} />
                        <span className="body-text text-[11px]">{user ? 'Account' : 'Login'}</span>
                    </Link>
                </div>
            </motion.nav>

            {/* ===== Mobile search overlay ===== */}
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
                            className="absolute left-0 right-0 top-0 bg-[var(--color-bg-card)] p-4"
                            initial={{ y: -100 }}
                            animate={{ y: 0 }}
                            exit={{ y: -100 }}
                            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-3">
                                <Search className="text-[var(--color-text-muted)]" size={20} aria-hidden />
                                <input
                                    type="search"
                                    placeholder="Search products…"
                                    aria-label="Search products"
                                    className="flex-1 bg-transparent py-2 body-text text-[var(--color-text-primary)] focus:outline-none"
                                    autoFocus
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && submitSearch()}
                                />
                                <button onClick={() => setIsSearchOpen(false)} aria-label="Close search" className="rounded-full p-2 hover:bg-[var(--color-primary)]/10">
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
