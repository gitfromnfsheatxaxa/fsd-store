'use client';

import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { AppImage } from '@/src/shared/ui/AppImage';
import { Button } from '@/src/shared/ui/button';

interface CartItemProps {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    onIncrement: () => void;
    onDecrement: () => void;
    onRemove: () => void;
}

export function CartItem({
    id,
    name,
    price,
    image,
    quantity,
    onIncrement,
    onDecrement,
    onRemove,
}: CartItemProps) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
            className="flex gap-4 p-4 bg-white/80 dark:bg-zinc-800/80 rounded-2xl border border-[var(--color-border)]"
        >
            {/* Product Image */}
            <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-zinc-100">
                <AppImage
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover"
                    noiseSize="small"
                />
            </div>

            {/* Product Info */}
            <div className="flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="heading-primary text-base text-[var(--color-primary)] font-medium">
                        {name}
                    </h3>
                    <p className="body-text text-[var(--color-text-muted)] text-sm mt-1">
                        ${price.toFixed(2)}
                    </p>
                </div>

                <div className="flex items-center justify-between mt-3">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={onDecrement}
                            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-600 transition-colors"
                        >
                            <Minus size={14} />
                        </motion.button>
                        <span className="body-text text-sm font-medium w-8 text-center">
                            {quantity}
                        </span>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={onIncrement}
                            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-600 transition-colors"
                        >
                            <Plus size={14} />
                        </motion.button>
                    </div>

                    {/* Remove Button */}
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={onRemove}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                    >
                        <Trash2 size={18} />
                    </motion.button>
                </div>
            </div>

            {/* Item Total */}
            <div className="flex flex-col items-end justify-between">
                <p className="heading-primary text-lg text-[var(--color-primary)] font-semibold">
                    ${(price * quantity).toFixed(2)}
                </p>
            </div>
        </motion.div>
    );
}

export default CartItem;