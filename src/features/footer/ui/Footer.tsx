'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Mail, Phone, MapPin, Camera, AtSign, MessageCircle } from 'lucide-react';
import { fadeInUp, staggerContainer } from '@/src/shared/hooks/useScrollAnimation';

const footerLinks = {
    Shop: [
        { name: 'Shop All', href: '/shop' },
        { name: 'Collections', href: '/collections' },
        { name: 'Deals', href: '/deals' },
        { name: 'Categories', href: '/categories' },
    ],
    Support: [
        { name: 'Contact Us', href: '#' },
        { name: 'FAQs', href: '#' },
        { name: 'Shipping Info', href: '#' },
        { name: 'Returns', href: '#' },
    ],
    Company: [
        { name: 'About Us', href: '#' },
        { name: 'Careers', href: '#' },
        { name: 'Press', href: '#' },
        { name: 'Blog', href: '#' },
    ],
};

const socialLinks = [
    { icon: Camera, href: '#', label: 'Instagram' },
    { icon: AtSign, href: '#', label: 'Threads' },
    { icon: MessageCircle, href: '#', label: 'X' },
];

export function Footer() {
    return (
        <motion.footer
            className="mt-24 bg-[var(--color-primary-dark)] text-[color-mix(in_srgb,white_92%,transparent)]"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
        >
            <div className="mx-auto w-full max-w-7xl px-6 py-16 md:px-8">
                <div className="grid grid-cols-2 gap-10 md:grid-cols-2 lg:grid-cols-5">
                    {/* Brand */}
                    <motion.div className="col-span-2" variants={fadeInUp}>
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                            <h2 className="heading-primary text-3xl tracking-tight text-white">NovaStore</h2>
                        </div>
                        <p className="body-text mt-5 max-w-sm text-sm leading-relaxed text-white/65">
                            Refined essentials for modern living — exceptional materials, thoughtful details,
                            and a quiet confidence that lasts.
                        </p>
                        <div className="mt-6 flex gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[var(--color-accent)] hover:text-white"
                                >
                                    <social.icon size={18} />
                                </a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Link columns */}
                    {Object.entries(footerLinks).map(([heading, links]) => (
                        <motion.div key={heading} variants={fadeInUp}>
                            <h3 className="eyebrow !text-white/55">{heading}</h3>
                            <ul className="mt-4 space-y-3">
                                {links.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="body-text text-sm text-white/65 transition-colors hover:text-[var(--color-accent-soft)]"
                                        >
                                            {link.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                {/* Contact */}
                <motion.div className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-10" variants={fadeInUp}>
                    <a href="mailto:hello@novastore.com" className="body-text flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white">
                        <Mail size={16} /> hello@novastore.com
                    </a>
                    <a href="tel:+1234567890" className="body-text flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white">
                        <Phone size={16} /> +1 (234) 567-890
                    </a>
                    <span className="body-text flex items-center gap-2 text-sm text-white/65">
                        <MapPin size={16} /> 123 Fashion Street, New York, NY 10001
                    </span>
                </motion.div>

                {/* Bottom */}
                <motion.div className="mt-8 flex flex-col items-center justify-between gap-4 md:flex-row" variants={fadeInUp}>
                    <p className="body-text text-sm text-white/45">© 2026 NovaStore. All rights reserved.</p>
                    <div className="body-text flex gap-6 text-sm text-white/45">
                        <Link href="#" className="transition-colors hover:text-white">Privacy</Link>
                        <Link href="#" className="transition-colors hover:text-white">Terms</Link>
                        <Link href="#" className="transition-colors hover:text-white">Cookies</Link>
                    </div>
                </motion.div>
            </div>
        </motion.footer>
    );
}
