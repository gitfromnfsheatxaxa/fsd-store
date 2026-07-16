'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import type { Order } from '@/src/entities/order';
import { formatPrice } from '@/src/shared/lib/format';
import { HoverCard } from '@/src/shared/ui/HoverCard';

/** Four thumbnails in a table cell is a mosaic; three plus a count is a glance. */
const VISIBLE_THUMBNAILS = 3;

/**
 * «Список товаров» — the order's line items, in a cell and in a hover modal.
 *
 * The cell can only ever hold a hint: an order carries up to five lines and the column is a few
 * rem wide. So the cell answers "roughly what, and how many kinds" (stacked thumbnails plus a
 * `+N`), and the modal answers "exactly what, at what price" without costing the reader their
 * scroll position or their filters.
 *
 * The thumbnails are `alt=""` and the whole stack carries one visually-hidden line listing every
 * item instead. Nine separate "image" announcements per row would make the table unreadable to a
 * screen reader, and the hover modal — being hover/focus-driven — cannot be the only place the
 * line items exist.
 */
export function OrderProductsCell({ order }: { order: Order }) {
    const t = useTranslations('orders');

    const shown = order.products.slice(0, VISIBLE_THUMBNAILS);
    const overflow = order.products.length - shown.length;

    return (
        <HoverCard
            side="top"
            align="start"
            className="w-80"
            trigger={
                <span className="flex items-center gap-2">
                    <span className="flex items-center">
                        {shown.map((line, index) => (
                            <span
                                key={line.id}
                                className={cn(
                                    'relative size-7 shrink-0 overflow-hidden rounded-[var(--radius-xs)]',
                                    'bg-[var(--color-bg-elevated)] ring-1 ring-[var(--color-border-strong)]',
                                    // Overlap reads as "one order, several things" rather than as
                                    // three unrelated images sharing a cell.
                                    index > 0 && '-ml-2',
                                )}
                            >
                                <Image
                                    src={line.thumbnail}
                                    alt=""
                                    width={28}
                                    height={28}
                                    unoptimized
                                    className="size-full object-cover"
                                />
                            </span>
                        ))}
                    </span>

                    {overflow > 0 && (
                        <span aria-hidden className="tabular text-xs text-[var(--color-text-muted)]">
                            +{overflow}
                        </span>
                    )}

                    <span className="sr-only">
                        {order.products.map((line) => `${line.quantity} × ${line.title}`).join(', ')}
                    </span>
                </span>
            }
        >
            <div className="space-y-2.5">
                <p className="heading-primary text-sm text-[var(--color-text-primary)]">
                    {t('productsInOrder')}
                </p>

                <ul role="list" className="space-y-2">
                    {order.products.map((line) => {
                        const discounted = line.discountedTotal !== line.total;

                        return (
                            <li key={line.id} className="flex items-center gap-2.5">
                                <Image
                                    src={line.thumbnail}
                                    alt=""
                                    width={28}
                                    height={28}
                                    unoptimized
                                    className="size-7 shrink-0 rounded-[var(--radius-xs)] bg-[var(--color-bg-elevated)] object-cover ring-1 ring-[var(--color-border)]"
                                />

                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-xs text-[var(--color-text-primary)]">
                                        {line.title}
                                    </span>
                                    <span className="tabular block text-[0.7rem] text-[var(--color-text-muted)]">
                                        {line.quantity} × {formatPrice(line.price)}
                                    </span>
                                </span>

                                <span className="shrink-0 text-right">
                                    <span className="tabular block text-xs font-medium text-[var(--color-text-primary)]">
                                        {formatPrice(line.discountedTotal)}
                                    </span>
                                    {/* Without the list price beside it, a reader multiplies
                                        quantity by price, gets a different number, and stops
                                        trusting the column. */}
                                    {discounted && (
                                        <s className="tabular block text-[0.7rem] text-[var(--color-text-muted)]">
                                            {formatPrice(line.total)}
                                        </s>
                                    )}
                                </span>
                            </li>
                        );
                    })}
                </ul>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2">
                    <span className="eyebrow text-[0.55rem]">{t('total')}</span>
                    <span className="tabular text-sm font-medium text-[var(--color-text-primary)]">
                        {formatPrice(order.discountedTotal)}
                    </span>
                </div>

                {/* The line items sum to `discountedTotal`, but the table's Total column shows
                    `revenue`, which is 0 here. Left unexplained, that reads as a broken column. */}
                {order.status === 'cancelled' && (
                    <p className="text-[0.7rem] leading-relaxed text-[var(--tone-critical-ink)]">
                        {t('cancelledNote')}
                    </p>
                )}
            </div>
        </HoverCard>
    );
}
