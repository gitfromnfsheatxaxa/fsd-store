'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import Link from 'next/link';
import { Sparkles, TrendingUp, Star, Clock } from 'lucide-react';

interface Collection {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    gradient: string;
    icon: React.ReactNode;
    link: string;
    featured: boolean;
}

const collections: Collection[] = [
    {
        id: '1',
        title: 'New Arrivals',
        subtitle: 'Fresh Finds',
        description: 'Discover the latest additions to our curated collection, featuring the newest trends and styles.',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
        gradient: 'from-purple-600 to-blue-600',
        icon: <Sparkles className="w-6 h-6" />,
        link: '/shop',
        featured: true,
    },
    {
        id: '2',
        title: 'Best Sellers',
        subtitle: 'Customer Favorites',
        description: 'Explore our most loved products, chosen by thousands of satisfied customers worldwide.',
        image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800',
        gradient: 'from-amber-500 to-orange-600',
        icon: <TrendingUp className="w-6 h-6" />,
        link: '/shop',
        featured: true,
    },
    {
        id: '3',
        title: 'Premium Selection',
        subtitle: 'Luxury Collection',
        description: 'Indulge in our exclusive premium products, crafted with the finest materials and attention to detail.',
        image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800',
        gradient: 'from-emerald-500 to-teal-600',
        icon: <Star className="w-6 h-6" />,
        link: '/shop',
        featured: true,
    },
    {
        id: '4',
        title: 'Seasonal Picks',
        subtitle: 'This Season',
        description: 'Embrace the season with our carefully selected items perfect for the current weather and occasions.',
        image: 'https://images.unsplash.com/photo-1512499617640-c2f999098e95?w=800',
        gradient: 'from-rose-500 to-pink-600',
        icon: <Clock className="w-6 h-6" />,
        link: '/shop',
        featured: false,
    },
    {
        id: '5',
        title: 'Limited Edition',
        subtitle: 'Exclusive Drops',
        description: 'Own a piece of exclusivity with our limited edition items, available for a short time only.',
        image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800',
        gradient: 'from-indigo-500 to-purple-600',
        icon: <Sparkles className="w-6 h-6" />,
        link: '/shop',
        featured: false,
    },
    {
        id: '6',
        title: 'Sustainable Choice',
        subtitle: 'Eco-Friendly',
        description: 'Make a positive impact with our sustainable and eco-friendly product selections.',
        image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800',
        gradient: 'from-green-500 to-emerald-600',
        icon: <Star className="w-6 h-6" />,
        link: '/shop',
        featured: false,
    },
];

export default function CollectionsPage() {
    return (
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />
            
            <motion.main 
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                {/* Header Section */}
                <motion.div variants={fadeInUp} className="mb-20 text-center">
                    <motion.span 
                        className="inline-block text-sm uppercase tracking-widest text-[var(--color-primary)] mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        Curated Excellence
                    </motion.span>
                    <h1 className="heading-primary text-5xl md:text-7xl text-[var(--color-primary)] mb-6">
                        Our Collections
                    </h1>
                    <p className="body-text text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
                        Explore our thoughtfully curated collections, each designed to elevate your lifestyle with premium quality and timeless elegance.
                    </p>
                </motion.div>

                {/* Featured Collections */}
                <motion.div 
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16"
                    variants={staggerContainer}
                >
                    {collections.map((collection, index) => (
                        <motion.div
                            key={collection.id}
                            className={`group relative rounded-3xl overflow-hidden ${
                                collection.featured ? 'md:col-span-2 lg:col-span-2' : ''
                            }`}
                            variants={fadeInUp}
                            initial="hidden"
                            animate="visible"
                            whileHover={{ y: -8 }}
                            transition={{ duration: 0.3 }}
                        >
                            {/* Background Image */}
                            <div 
                                className={`absolute inset-0 bg-gradient-to-br ${collection.gradient} opacity-90`}
                            />
                            <img
                                src={collection.image}
                                alt={collection.title}
                                className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay transition-transform duration-700 group-hover:scale-110"
                            />
                            
                            {/* Content */}
                            <div className="relative h-80 md:h-full p-8 flex flex-col justify-between">
                                <div>
                                    {/* Badge */}
                                    {collection.featured && (
                                        <motion.div 
                                            className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-4 py-2 rounded-full mb-4"
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', delay: 0.2 }}
                                        >
                                            <Sparkles className="w-3 h-3" />
                                            Featured
                                        </motion.div>
                                    )}

                                    {/* Title */}
                                    <div className="flex items-center gap-3 text-white mb-2">
                                        <motion.div 
                                            className="p-2 bg-white/20 backdrop-blur-sm rounded-lg"
                                            whileHover={{ scale: 1.1, rotate: 5 }}
                                        >
                                            {collection.icon}
                                        </motion.div>
                                        <span className="text-sm uppercase tracking-widest text-white/80">
                                            {collection.subtitle}
                                        </span>
                                    </div>

                                    <h3 className="text-3xl md:text-4xl font-bold text-white mb-3">
                                        {collection.title}
                                    </h3>

                                    <p className="text-white/80 text-lg max-w-md">
                                        {collection.description}
                                    </p>
                                </div>

                                {/* CTA */}
                                <Link href={collection.link}>
                                    <motion.div 
                                        className="inline-flex items-center gap-3 text-white font-medium mt-6"
                                        whileHover={{ x: 10 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <span className="bg-white text-[var(--color-primary)] px-6 py-3 rounded-full">
                                            Explore Collection
                                        </span>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                    </motion.div>
                                </Link>
                            </div>

                            {/* Decorative Circle */}
                            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors duration-500" />
                        </motion.div>
                    ))}
                </motion.div>

                {/* Collection Stats */}
                <motion.div 
                    className="bg-[var(--color-bg-card)] rounded-3xl p-12 border border-[var(--color-border)]"
                    variants={fadeInUp}
                >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            { value: '6+', label: 'Curated Collections' },
                            { value: '100+', label: 'Premium Products' },
                            { value: '5000+', label: 'Happy Customers' },
                            { value: '4.9', label: 'Average Rating' },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                className="text-center"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + index * 0.1 }}
                            >
                                <motion.div 
                                    className="text-4xl md:text-5xl font-bold text-[var(--color-primary)] mb-2"
                                    whileHover={{ scale: 1.1 }}
                                >
                                    {stat.value}
                                </motion.div>
                                <p className="text-sm uppercase tracking-widest text-[var(--color-text-muted)]">
                                    {stat.label}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* CTA Section */}
                <motion.div 
                    className="mt-16 text-center"
                    variants={fadeInUp}
                >
                    <h2 className="heading-primary text-3xl md:text-4xl text-[var(--color-primary)] mb-6">
                        Ready to Discover More?
                    </h2>
                    <p className="body-text text-[var(--color-text-muted)] text-lg mb-8 max-w-xl mx-auto">
                        Browse our complete shop to explore all our products and find the perfect items for you.
                    </p>
                    <Link href="/shop">
                        <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white px-8 py-6 text-lg">
                            Browse All Products
                        </Button>
                    </Link>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}
