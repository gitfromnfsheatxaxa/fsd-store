'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { Sparkles, TrendingUp, Star, Clock, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface Collection {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    icon: ReactNode;
    link: string;
    featured: boolean;
}

const collections: Collection[] = [
    {
        id: '1',
        title: 'New Arrivals',
        subtitle: 'Fresh Finds',
        description: 'The latest additions to our curated collection — newest trends and styles.',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=70&auto=format&fit=crop',
        icon: <Sparkles className="h-5 w-5" />,
        link: '/shop',
        featured: true,
    },
    {
        id: '2',
        title: 'Best Sellers',
        subtitle: 'Customer Favorites',
        description: 'Our most loved products, chosen by thousands of satisfied customers.',
        image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1000&q=70&auto=format&fit=crop',
        icon: <TrendingUp className="h-5 w-5" />,
        link: '/shop',
        featured: true,
    },
    {
        id: '3',
        title: 'Premium Selection',
        subtitle: 'Luxury Collection',
        description: 'Exclusive premium products, crafted with the finest materials.',
        image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=1000&q=70&auto=format&fit=crop',
        icon: <Star className="h-5 w-5" />,
        link: '/shop',
        featured: false,
    },
    {
        id: '4',
        title: 'Seasonal Picks',
        subtitle: 'This Season',
        description: 'Carefully selected items perfect for the current season and occasions.',
        image: 'https://images.unsplash.com/photo-1512499617640-c2f999098e95?w=1000&q=70&auto=format&fit=crop',
        icon: <Clock className="h-5 w-5" />,
        link: '/shop',
        featured: false,
    },
    {
        id: '5',
        title: 'Limited Edition',
        subtitle: 'Exclusive Drops',
        description: 'Own a piece of exclusivity — available for a short time only.',
        image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&q=70&auto=format&fit=crop',
        icon: <Sparkles className="h-5 w-5" />,
        link: '/shop',
        featured: false,
    },
    {
        id: '6',
        title: 'Sustainable Choice',
        subtitle: 'Eco-Friendly',
        description: 'Make a positive impact with our sustainable product selections.',
        image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1000&q=70&auto=format&fit=crop',
        icon: <Star className="h-5 w-5" />,
        link: '/shop',
        featured: false,
    },
];

const stats = [
    { value: '6+', label: 'Curated Collections' },
    { value: '100+', label: 'Premium Products' },
    { value: '5000+', label: 'Happy Customers' },
    { value: '4.9', label: 'Average Rating' },
];

export default function CollectionsPage() {
    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />

            <motion.main
                className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div variants={fadeInUp} className="mb-16 text-center">
                    <p className="eyebrow">Curated excellence</p>
                    <h1 className="heading-primary mt-3 text-5xl text-[var(--color-primary)] md:text-7xl">Our Collections</h1>
                    <p className="body-text mx-auto mt-4 max-w-2xl text-lg text-[var(--color-text-muted)]">
                        Thoughtfully curated collections designed to elevate your lifestyle with premium quality and timeless elegance.
                    </p>
                </motion.div>

                <motion.div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8" variants={staggerContainer}>
                    {collections.map((collection) => (
                        <motion.div
                            key={collection.id}
                            variants={fadeInUp}
                            whileHover={{ y: -6 }}
                            transition={{ duration: 0.3 }}
                            className={`group relative overflow-hidden rounded-3xl ${collection.featured ? 'lg:col-span-2' : ''}`}
                        >
                            <img
                                src={collection.image}
                                alt={collection.title}
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {/* Editorial navy wash */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary-dark)] via-[var(--color-primary-dark)]/55 to-[var(--color-primary)]/10" />

                            <div className="relative flex h-80 flex-col justify-between p-8 md:h-full">
                                <div>
                                    {collection.featured && (
                                        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-semibold text-white">
                                            <Sparkles className="h-3 w-3" /> Featured
                                        </span>
                                    )}
                                    <div className="mb-2 flex items-center gap-3 text-white">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                                            {collection.icon}
                                        </span>
                                        <span className="eyebrow !text-[var(--color-accent-soft)]">{collection.subtitle}</span>
                                    </div>
                                    <h2 className="heading-primary text-3xl text-white md:text-4xl">{collection.title}</h2>
                                    <p className="mt-3 max-w-md body-text text-white/75">{collection.description}</p>
                                </div>

                                <Link
                                    href={collection.link}
                                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 body-text font-medium text-[var(--color-primary)] transition-transform group-hover:translate-x-1"
                                >
                                    Explore collection <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                <motion.div variants={fadeInUp} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-10 md:p-12">
                    <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                        {stats.map((stat) => (
                            <div key={stat.label} className="text-center">
                                <div className="heading-primary text-4xl text-[var(--color-primary)] md:text-5xl">{stat.value}</div>
                                <p className="eyebrow mt-2">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div variants={fadeInUp} className="mt-16 text-center">
                    <h2 className="heading-primary text-3xl text-[var(--color-primary)] md:text-4xl">Ready to discover more?</h2>
                    <p className="body-text mx-auto mt-4 max-w-xl text-lg text-[var(--color-text-muted)]">
                        Browse our complete shop to explore all products and find the perfect items for you.
                    </p>
                    <Button render={<Link href="/shop" />} size="lg" className="mt-8 h-12 bg-[var(--color-primary)] px-8 text-base text-white hover:bg-[var(--color-primary-dark)]">
                        Browse all products
                    </Button>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}
