'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCartStore } from '@/src/features/cart/lib/cartStore';
import { CheckCircle2, Loader2, Lock, ShoppingBag } from 'lucide-react';

const checkoutSchema = z.object({
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    fullName: z.string().min(2, 'Please enter your full name'),
    address: z.string().min(4, 'Please enter your address'),
    city: z.string().min(2, 'City is required'),
    postalCode: z.string().min(3, 'Postal code is required'),
    country: z.string().min(2, 'Country is required'),
    cardNumber: z.string().regex(/^[0-9 ]{12,19}$/, 'Enter a valid card number'),
    expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/YY'),
    cvc: z.string().regex(/^\d{3,4}$/, 'Invalid CVC'),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

function FieldError({ message }: { message?: string }) {
    return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null;
}

const fieldClass =
    'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-3 body-text text-[var(--color-text-primary)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20';

export default function CheckoutPage() {
    const { items, getSubtotal, clearCart } = useCartStore();
    const [done, setDone] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<CheckoutValues>({ resolver: zodResolver(checkoutSchema) });

    const subtotal = getSubtotal();
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const onSubmit = async () => {
        // Simulate order placement (no real payment backend wired).
        await new Promise((r) => setTimeout(r, 900));
        clearCart();
        setDone(true);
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
                    <h1 className="heading-primary text-5xl text-[var(--color-primary)] md:text-6xl">Checkout</h1>
                    <p className="body-text mt-3 text-lg text-[var(--color-text-muted)]">Complete your purchase securely.</p>
                </motion.div>

                {done ? (
                    <motion.div variants={fadeInUp} className="mx-auto max-w-lg rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-12 text-center">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-600/10">
                            <CheckCircle2 size={40} className="text-green-600 dark:text-green-400" />
                        </div>
                        <h2 className="heading-primary mb-3 text-3xl text-[var(--color-primary)]">Order confirmed</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">
                            Thank you for your purchase. A confirmation has been sent to your email.
                        </p>
                        <div className="flex justify-center gap-3">
                            <Button render={<Link href="/shop" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                                Continue shopping
                            </Button>
                            <Button render={<Link href="/orders" />} variant="outline" className="border-[var(--color-border-strong)]">
                                View orders
                            </Button>
                        </div>
                    </motion.div>
                ) : items.length === 0 ? (
                    <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-16 text-center">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary)]/8">
                            <ShoppingBag size={36} className="text-[var(--color-primary)]" />
                        </div>
                        <h2 className="heading-primary mb-3 text-2xl text-[var(--color-primary)]">Your cart is empty</h2>
                        <p className="body-text mb-8 text-[var(--color-text-muted)]">Add items before checking out.</p>
                        <Button render={<Link href="/shop" />} className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                            Browse products
                        </Button>
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-3">
                        <motion.div variants={fadeInUp} className="space-y-8 lg:col-span-2">
                            {/* Contact + shipping */}
                            <fieldset className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 md:p-8">
                                <legend className="heading-primary px-2 text-xl text-[var(--color-primary)]">Shipping details</legend>
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label htmlFor="email" className="body-text text-sm font-medium">Email</label>
                                        <input id="email" type="email" className={fieldClass} placeholder="you@example.com" {...register('email')} />
                                        <FieldError message={errors.email?.message} />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label htmlFor="fullName" className="body-text text-sm font-medium">Full name</label>
                                        <input id="fullName" className={fieldClass} placeholder="Jane Doe" {...register('fullName')} />
                                        <FieldError message={errors.fullName?.message} />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label htmlFor="address" className="body-text text-sm font-medium">Address</label>
                                        <input id="address" className={fieldClass} placeholder="123 Fashion Street" {...register('address')} />
                                        <FieldError message={errors.address?.message} />
                                    </div>
                                    <div>
                                        <label htmlFor="city" className="body-text text-sm font-medium">City</label>
                                        <input id="city" className={fieldClass} placeholder="New York" {...register('city')} />
                                        <FieldError message={errors.city?.message} />
                                    </div>
                                    <div>
                                        <label htmlFor="postalCode" className="body-text text-sm font-medium">Postal code</label>
                                        <input id="postalCode" className={fieldClass} placeholder="10001" {...register('postalCode')} />
                                        <FieldError message={errors.postalCode?.message} />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label htmlFor="country" className="body-text text-sm font-medium">Country</label>
                                        <input id="country" className={fieldClass} placeholder="United States" {...register('country')} />
                                        <FieldError message={errors.country?.message} />
                                    </div>
                                </div>
                            </fieldset>

                            {/* Payment */}
                            <fieldset className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 md:p-8">
                                <legend className="heading-primary flex items-center gap-2 px-2 text-xl text-[var(--color-primary)]">
                                    <Lock size={16} /> Payment
                                </legend>
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label htmlFor="cardNumber" className="body-text text-sm font-medium">Card number</label>
                                        <input id="cardNumber" inputMode="numeric" className={fieldClass} placeholder="4242 4242 4242 4242" {...register('cardNumber')} />
                                        <FieldError message={errors.cardNumber?.message} />
                                    </div>
                                    <div>
                                        <label htmlFor="expiry" className="body-text text-sm font-medium">Expiry</label>
                                        <input id="expiry" className={fieldClass} placeholder="MM/YY" {...register('expiry')} />
                                        <FieldError message={errors.expiry?.message} />
                                    </div>
                                    <div>
                                        <label htmlFor="cvc" className="body-text text-sm font-medium">CVC</label>
                                        <input id="cvc" inputMode="numeric" className={fieldClass} placeholder="123" {...register('cvc')} />
                                        <FieldError message={errors.cvc?.message} />
                                    </div>
                                </div>
                            </fieldset>
                        </motion.div>

                        {/* Summary */}
                        <motion.div variants={fadeInUp} className="lg:col-span-1">
                            <div className="sticky top-24 rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
                                <h2 className="heading-primary mb-5 text-xl text-[var(--color-primary)]">Order summary</h2>
                                <ul className="mb-5 max-h-64 space-y-3 overflow-auto pr-1">
                                    {items.map((item) => (
                                        <li key={item.id} className="flex justify-between gap-3 body-text text-sm">
                                            <span className="text-[var(--color-text-muted)]">
                                                {item.name} <span className="text-[var(--color-text-primary)]">× {item.quantity}</span>
                                            </span>
                                            <span className="font-medium text-[var(--color-text-primary)]">${(item.price * item.quantity).toFixed(2)}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="space-y-3 border-t border-[var(--color-border)] pt-4 body-text text-sm">
                                    <div className="flex justify-between text-[var(--color-text-muted)]">
                                        <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-[var(--color-text-muted)]">
                                        <span>Tax (10%)</span><span>${tax.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-[var(--color-border)] pt-3">
                                        <span className="heading-primary text-lg text-[var(--color-primary)]">Total</span>
                                        <span className="heading-primary text-lg text-[var(--color-primary)]">${total.toFixed(2)}</span>
                                    </div>
                                </div>
                                <Button type="submit" disabled={isSubmitting} className="mt-6 w-full gap-2 bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]">
                                    {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Placing order…</> : <><Lock size={16} /> Pay ${total.toFixed(2)}</>}
                                </Button>
                                <Link href="/cart" className="mt-4 block text-center body-text text-sm text-[var(--color-primary)] hover:text-[var(--color-accent-dark)]">
                                    Back to cart
                                </Link>
                            </div>
                        </motion.div>
                    </form>
                )}
            </motion.main>

            <Footer />
        </div>
    );
}
