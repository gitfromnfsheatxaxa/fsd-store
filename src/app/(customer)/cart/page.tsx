'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { CartItem } from '@/src/features/cart/ui/CartItem';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function CartPage() {
    const { items, incrementQuantity, decrementQuantity, removeItem, getSubtotal, getTotalItems } = useCartStore();
    const subtotal = getSubtotal();
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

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
                    <h1 className="heading-primary text-5xl text-[var(--color-primary)] md:text-6xl">Shopping Cart</h1>
                    <p className="body-text mt-3 text-lg text-[var(--color-text-muted)]">
                        {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} in your cart
                    </p>
                </motion.div>

                {items.length === 0 ? (
                    <motion.div
                        variants={fadeInUp}
                        className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center md:p-16"
                    >
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                            <ShoppingBag size={36} className="text-[var(--color-primary)]" />
                        </div>
                        <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">Your cart is empty</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">
                            Looks like you haven’t added anything yet.
                        </p>
                        <Button render={<Link href="/shop" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Start shopping
                        </Button>
                    </motion.div>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-3">
                        <motion.div className="space-y-4 lg:col-span-2" variants={staggerContainer}>
                            <AnimatePresence mode="popLayout">
                                {items.map((item) => (
                                    <CartItem
                                        key={item.id}
                                        name={item.name}
                                        price={item.price}
                                        image={item.image}
                                        quantity={item.quantity}
                                        onIncrement={() => incrementQuantity(item.id)}
                                        onDecrement={() => decrementQuantity(item.id)}
                                        onRemove={() => removeItem(item.id)}
                                    />
                                ))}
                            </AnimatePresence>
                        </motion.div>

                        <motion.div variants={fadeInUp} className="lg:col-span-1">
                            <div className="sticky top-24 rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
                                <h2 className="heading-primary mb-6 text-xl text-[var(--color-primary)]">Order Summary</h2>
                                <div className="mb-6 space-y-4">
                                    <div className="flex justify-between body-text text-[var(--color-text-muted)]">
                                        <span>Subtotal</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between body-text text-[var(--color-text-muted)]">
                                        <span>Shipping</span>
                                        <span className="font-medium text-green-600 dark:text-green-400">Free</span>
                                    </div>
                                    <div className="flex justify-between body-text text-[var(--color-text-muted)]">
                                        <span>Tax (10%)</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">${tax.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-[var(--color-border)] pt-4">
                                        <span className="heading-primary text-lg text-[var(--color-primary)]">Total</span>
                                        <span className="heading-primary text-lg text-[var(--color-primary)]">${total.toFixed(2)}</span>
                                    </div>
                                </div>
                                <Button render={<Link href="/checkout" />} className="w-full bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                                    Proceed to checkout
                                </Button>
                                <Link
                                    href="/shop"
                                    className="mt-4 block text-center body-text text-sm text-[var(--color-primary)] hover:text-[var(--color-accent-dark)]"
                                >
                                    Continue shopping
                                </Link>
                            </div>
                        </motion.div>
                    </div>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
