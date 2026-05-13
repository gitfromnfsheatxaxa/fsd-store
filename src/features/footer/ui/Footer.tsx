'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowRight, User, Users, MessageCircle } from 'lucide-react';
import { Button } from '@/src/shared/ui/button';
import { fadeIn, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';

const footerLinks = {
    shop: [
        { name: 'Shop All', href: '/shop' },
        { name: 'New Arrivals', href: '#' },
        { name: 'Best Sellers', href: '#' },
        { name: 'Sale', href: '#' },
    ],
    categories: [
        { name: 'Fashion', href: '#' },
        { name: 'Electronics', href: '#' },
        { name: 'Home & Living', href: '#' },
        { name: 'Accessories', href: '#' },
    ],
    support: [
        { name: 'Contact Us', href: '#' },
        { name: 'FAQs', href: '#' },
        { name: 'Shipping Info', href: '#' },
        { name: 'Returns', href: '#' },
    ],
    company: [
        { name: 'About Us', href: '#' },
        { name: 'Careers', href: '#' },
        { name: 'Press', href: '#' },
        { name: 'Blog', href: '#' },
    ],
};

const socialLinks = [
    { icon: User, href: '#', label: 'Facebook' },
    { icon: Users, href: '#', label: 'Instagram' },
    { icon: MessageCircle, href: '#', label: 'Twitter' },
];

export function Footer() {
    return (
        <motion.footer
            className="bg-[var(--color-primary)] text-white mt-20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
        >
            <div className="w-[80vw] max-w-none mx-auto px-6 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
                    {/* Brand Column */}
                    <motion.div 
                        className="lg:col-span-2"
                        variants={fadeIn}
                    >
                        <h2 className="heading-primary text-4xl tracking-tight mb-6">
                            NovaStore
                        </h2>
                        <p className="body-text text-white/70 mb-6 max-w-sm">
                            Discover premium products with exceptional quality and sophisticated design. 
                            Your destination for curated collections.
                        </p>
                        <div className="flex gap-4">
                            {socialLinks.map((social) => (
                                <motion.a
                                    key={social.label}
                                    href={social.href}
                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    aria-label={social.label}
                                >
                                    <social.icon size={18} />
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Shop Links */}
                    <motion.div variants={fadeIn}>
                        <h3 className="body-text text-sm font-semibold uppercase tracking-wider mb-4">
                            Shop
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.shop.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="body-text text-white/70 hover:text-white transition-colors flex items-center gap-2"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Categories Links */}
                    <motion.div variants={fadeIn}>
                        <h3 className="body-text text-sm font-semibold uppercase tracking-wider mb-4">
                            Categories
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.categories.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="body-text text-white/70 hover:text-white transition-colors flex items-center gap-2"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Support Links */}
                    <motion.div variants={fadeIn}>
                        <h3 className="body-text text-sm font-semibold uppercase tracking-wider mb-4">
                            Support
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.support.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="body-text text-white/70 hover:text-white transition-colors flex items-center gap-2"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>



                {/* Contact Info */}
                <motion.div
                    className="border-t border-white/10 mt-12 pt-12"
                    variants={staggerContainer}
                >
                    <div className="flex flex-wrap gap-8">
                        <motion.a
                            href="mailto:hello@novastore.com"
                            className="body-text text-white/70 hover:text-white transition-colors flex items-center gap-2"
                            variants={fadeIn}
                        >
                            <Mail size={16} />
                            hello@novastore.com
                        </motion.a>
                        <motion.a
                            href="tel:+1234567890"
                            className="body-text text-white/70 hover:text-white transition-colors flex items-center gap-2"
                            variants={fadeIn}
                        >
                            <Phone size={16} />
                            +1 (234) 567-890
                        </motion.a>
                        <motion.div
                            className="body-text text-white/70 flex items-center gap-2"
                            variants={fadeIn}
                        >
                            <MapPin size={16} />
                            123 Fashion Street, New York, NY 10001
                        </motion.div>
                    </div>
                </motion.div>

                {/* Bottom Bar */}
                <motion.div
                    className=" border-white/10 mt-1 pt-8"
                    variants={fadeIn}
                >
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="body-text text-white/50 text-sm">
                            © 2026 NovaStore. All rights reserved.
                        </p>
                        <div className="flex gap-6 body-text text-white/50 text-sm">
                            <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
                            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
                            <Link href="#" className="hover:text-white transition-colors">Cookie Policy</Link>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.footer>
    );
}
