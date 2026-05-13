'use client';

import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { motion } from 'framer-motion';
import { fadeInUp } from '@/src/shared/hooks/useScrollAnimation';
import { Button } from '@/src/shared/ui/button';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { productService, type Product } from '@/src/features/products';
import { AppImage } from '@/src/shared/ui/AppImage';
import { Loader2, ShoppingCart, Star } from 'lucide-react';
import { useCartStore } from '@/src/features/cart/lib/cartStore';

export default function ProductPage() {
    const params = useParams();
    const slugParam = params.slug;
    const slug = Array.isArray(slugParam) ? slugParam.join('/') : String(slugParam || '');
    const decodedSlug = decodeURIComponent(slug);
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const addToCart = useCartStore((state) => state.addItem);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const foundProduct = await productService.getProductBySlugOrId(decodedSlug);
                if (foundProduct) {
                    setProduct(foundProduct);
                } else {
                    setError('Product not found');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to fetch product');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [decodedSlug]);

    const handleAddToCart = () => {
        if (product) {
            const itemId = `${product.id}-${crypto.randomUUID()}`;
            addToCart({
                id: itemId,
                productId: product.id,
                name: product.name,
                price: product.sale_price || product.price,
                image: product.images?.[0] || '/placeholder-product.jpg',
            });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-bg)]">
                <Navbar />
                <motion.main 
                    className="w-[80vw] max-w-none mx-auto px-6 py-20"
                    initial="hidden"
                    animate="visible"
                >
                    <div className="flex justify-center items-center min-h-[60vh]">
                        <Loader2 className="w-12 h-12 text-[var(--color-primary)] animate-spin" />
                    </div>
                </motion.main>
                <Footer />
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-[var(--color-bg)]">
                <Navbar />
                <motion.main 
                    className="w-[80vw] max-w-none mx-auto px-6 py-20"
                    initial="hidden"
                    animate="visible"
                >
                    <motion.div variants={fadeInUp} className="mb-12">
                        <Link 
                            href="/shop"
                            className="body-text text-[var(--color-primary)] hover:underline flex items-center gap-2 text-sm"
                        >
                            ← Back to Shop
                        </Link>
                    </motion.div>
                    <motion.div 
                        className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-12 text-center"
                        variants={fadeInUp}
                    >
                        <p className="text-red-600 dark:text-red-400 body-text text-lg mb-6">{error || 'Product not found'}</p>
                        <Link href="/shop">
                            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
                                Back to Shop
                            </Button>
                        </Link>
                    </motion.div>
                </motion.main>
                <Footer />
            </div>
        );
    }

    const images = product.images && product.images.length > 0 
        ? product.images 
        : ['/placeholder-product.jpg'];

    return (
        <div className="min-h-screen bg-[var(--color-bg)]">
            <Navbar />
            
            <motion.main 
                className="w-[80vw] max-w-none mx-auto px-6 py-20"
                initial="hidden"
                animate="visible"
            >
                <motion.div variants={fadeInUp} className="mb-12">
                    <Link 
                        href="/shop"
                        className="body-text text-[var(--color-primary)] hover:underline flex items-center gap-2 text-sm"
                    >
                        ← Back to Shop
                    </Link>
                </motion.div>

                <motion.div 
                    className="grid grid-cols-1 lg:grid-cols-2 gap-12"
                    variants={fadeInUp}
                >
                    {/* Product Images */}
                    <div className="space-y-4">
                        <div className="aspect-square relative overflow-hidden bg-zinc-100 rounded-3xl">
                            <AppImage
                                src={images[selectedImage]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                noiseSize="medium"
                                showSkeleton={false}
                            />
                        </div>
                        {images.length > 1 && (
                            <div className="grid grid-cols-4 gap-4">
                                {images.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(index)}
                                        className={`aspect-square relative overflow-hidden bg-zinc-100 rounded-xl border-2 transition-colors ${
                                            selectedImage === index 
                                                ? 'border-[var(--color-primary)]' 
                                                : 'border-transparent hover:border-[var(--color-border)]'
                                        }`}
                                    >
                                        <AppImage
                                            src={image}
                                            alt={`${product.name} - View ${index + 1}`}
                                            className="w-full h-full object-cover"
                                            noiseSize="small"
                                            showSkeleton={false}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col justify-center">
                        <p className="text-sm uppercase tracking-widest text-[var(--color-text-muted)] mb-2">
                            {product.expand?.category?.name || 'Product'}
                        </p>
                        <h1 className="heading-primary text-4xl md:text-5xl text-[var(--color-primary)] mb-4">
                            {product.name}
                        </h1>

                        {/* Rating */}
                        {product.rating && (
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex items-center">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`w-5 h-5 ${
                                                star <= Math.round(product.rating!)
                                                    ? 'text-yellow-400 fill-yellow-400'
                                                    : 'text-gray-300'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-[var(--color-text-muted)] text-sm">
                                    ({product.rating}/5)
                                </span>
                            </div>
                        )}

                        {/* Price */}
                        <div className="flex items-baseline gap-4 mb-6">
                            {product.sale_price ? (
                                <>
                                    <span className="text-4xl font-semibold text-[var(--color-primary)]">
                                        ${product.sale_price}
                                    </span>
                                    <span className="text-2xl line-through text-[var(--color-text-muted)]">
                                        ${product.price}
                                    </span>
                                    <span className="bg-red-500 text-white text-sm font-medium px-3 py-1 rounded-full">
                                        SAVE ${(product.price - product.sale_price).toFixed(0)}
                                    </span>
                                </>
                            ) : (
                                <span className="text-4xl font-semibold text-[var(--color-primary)]">
                                    ${product.price}
                                </span>
                            )}
                        </div>

                        {/* Stock Status */}
                        <div className="mb-6">
                            <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                                product.stock > 0 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                                {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
                            </span>
                        </div>

                        {/* Description */}
                        <p className="body-text text-[var(--color-text-muted)] text-lg mb-8 leading-relaxed">
                            {product.description}
                        </p>

                        {/* Add to Cart */}
                        <div className="flex gap-4">
                            <Button
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                                className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white px-8 py-6 text-lg"
                                size="lg"
                            >
                                <ShoppingCart className="mr-2" size={20} />
                                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </Button>
                        </div>

                        {/* Product Details */}
                        <div className="mt-8 pt-8 border-t border-[var(--color-border)]">
                            <h3 className="text-lg font-semibold text-[var(--color-primary)] mb-4">
                                Product Details
                            </h3>
                            <ul className="space-y-2 text-[var(--color-text-muted)]">
                                <li className="flex justify-between">
                                    <span>SKU:</span>
                                    <span className="text-[var(--color-text)] font-mono">{product.id}</span>
                                </li>
                                <li className="flex justify-between">
                                    <span>Category:</span>
                                    <span className="text-[var(--color-text)]">
                                        {product.expand?.category?.name || 'N/A'}
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </motion.div>
            </motion.main>

            <Footer />
        </div>
    );
}
