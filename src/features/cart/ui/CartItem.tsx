'use client';

import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { AppImage } from '@/src/shared/ui/AppImage';

interface CartItemProps {
    name: string;
    price: number;
    image: string;
    quantity: number;
    onIncrement: () => void;
    onDecrement: () => void;
    onRemove: () => void;
}

export function CartItem({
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
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -80 }}
            transition={{ duration: 0.3 }}
            className="flex gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"
        >
            <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-[var(--color-bg-elevated)]">
                <AppImage src={image} alt={name} noiseSize="small" className="h-full w-full object-cover" />
            </div>

            <div className="flex flex-1 flex-col justify-between">
                <div>
                    <h3 className="heading-primary text-base font-medium text-[var(--color-primary)]">{name}</h3>
                    <p className="body-text mt-1 text-sm text-[var(--color-text-muted)]">${price.toFixed(2)} each</p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] p-0.5">
                        <button
                            type="button"
                            onClick={onDecrement}
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)]/10"
                        >
                            <Minus size={14} />
                        </button>
                        <span className="w-8 text-center body-text text-sm font-medium">{quantity}</span>
                        <button
                            type="button"
                            onClick={onIncrement}
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)]/10"
                        >
                            <Plus size={14} />
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onRemove}
                        aria-label={`Remove ${name} from cart`}
                        className="rounded-full p-2 text-red-500 transition-colors hover:bg-red-500/10"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            <div className="flex flex-col items-end justify-start">
                <p className="heading-primary text-lg font-semibold text-[var(--color-primary)]">
                    ${(price * quantity).toFixed(2)}
                </p>
            </div>
        </motion.div>
    );
}

export default CartItem;
