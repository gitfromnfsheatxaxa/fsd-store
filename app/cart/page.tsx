'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { CartItem } from '@/src/features/cart/ui/CartItem';
import Link from 'next/link';

export default function CartPage() {
    const { items, incrementQuantity, decrementQuantity, removeItem, getSubtotal, getTotalItems } = useCartStore();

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
                        Shopping Cart
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg">
                        {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} in your cart
                    </p>
                </motion.div>

                {items.length === 0 ? (
                    /* Empty Cart */
                    <motion.div
                        variants={fadeInUp}
                        className="bg-white/50 dark:bg-zinc-800/50 rounded-3xl p-12 text-center border border-[var(--color-border)]"
                    >
                        <div className="w-24 h-24 mx-auto mb-6 bg-zinc-100 dark:bg-zinc-700 rounded-full flex items-center justify-center">
                            <svg className="w-12 h-12 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                        <h2 className="heading-primary text-2xl text-[var(--color-primary)] mb-3">
                            Your cart is empty
                        </h2>
                        <p className="body-text text-[var(--color-text-muted)] mb-6">
                            Looks like you haven't added anything to your cart yet
                        </p>
                        <Link href="/shop">
                            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
                                Start Shopping
                            </Button>
                        </Link>
                    </motion.div>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <motion.div 
                            className="lg:col-span-2 space-y-4"
                            variants={staggerContainer}
                        >
                            {items.map((item) => (
                                <CartItem
                                    key={item.id}
                                    id={item.id}
                                    name={item.name}
                                    price={item.price}
                                    image={item.image}
                                    quantity={item.quantity}
                                    onIncrement={() => incrementQuantity(item.id)}
                                    onDecrement={() => decrementQuantity(item.id)}
                                    onRemove={() => removeItem(item.id)}
                                />
                            ))}
                        </motion.div>

                        {/* Cart Summary */}
                        <motion.div
                            variants={fadeInUp}
                            className="lg:col-span-1"
                        >
                            <div className="bg-white/80 dark:bg-zinc-800/80 rounded-3xl p-6 border border-[var(--color-border)] sticky top-24">
                                <h2 className="heading-primary text-xl text-[var(--color-primary)] mb-6">
                                    Order Summary
                                </h2>

                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between body-text text-[var(--color-text-muted)]">
                                        <span>Subtotal</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">
                                            ${getSubtotal().toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between body-text text-[var(--color-text-muted)]">
                                        <span>Shipping</span>
                                        <span className="font-medium text-green-600">Free</span>
                                    </div>
                                    <div className="flex justify-between body-text text-[var(--color-text-muted)]">
                                        <span>Tax</span>
                                        <span className="font-medium text-[var(--color-text-primary)]">
                                            ${(getSubtotal() * 0.1).toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="border-t border-[var(--color-border)] pt-4 flex justify-between">
                                        <span className="heading-primary text-lg text-[var(--color-primary)]">Total</span>
                                        <span className="heading-primary text-lg text-[var(--color-primary)]">
                                            ${(getSubtotal() * 1.1).toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <Link href="/checkout" className="block">
                                    <Button className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
                                        Proceed to Checkout
                                    </Button>
                                </Link>

                                <Link 
                                    href="/shop"
                                    className="block text-center body-text text-sm text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] mt-4"
                                >
                                    Continue Shopping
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
