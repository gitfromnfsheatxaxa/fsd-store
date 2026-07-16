'use client';

import { Star } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { StockBadge, type Product } from '@/src/entities/product';
import { formatPrice } from '@/src/shared/lib/format';
import { HoverCard } from '@/src/shared/ui/HoverCard';
import { Skeleton } from '@/src/shared/ui/states/QueryStates';

/**
 * Stars are the glanceable half of a rating; the figure is the precise half. Both ship, because
 * rounding to five buckets puts 4.4 and 4.6 in the same picture, and the difference between
 * those two is a restock decision. The row is decorative — the number carries it to a reader.
 */
function Rating({ value }: { value: number }) {
    const filled = Math.round(value);

    return (
        <div className="flex items-center gap-1">
            <span aria-hidden className="flex">
                {Array.from({ length: 5 }, (_, index) => (
                    <Star
                        key={index}
                        className={cn(
                            'size-3',
                            index < filled
                                ? 'fill-[var(--color-accent)] text-[var(--color-accent)]'
                                : 'text-[var(--color-border-strong)]',
                        )}
                    />
                ))}
            </span>
            <span className="tabular text-xs text-[var(--color-text-muted)]">{value.toFixed(2)}</span>
        </div>
    );
}

/**
 * A discounted line item shows both numbers. The struck original is what makes the final price
 * legible as a saving rather than just a price, and `<s>` says "no longer accurate" in markup
 * instead of only in pixels.
 */
function Price({ product }: { product: Product }) {
    if (product.discountPercentage <= 0) {
        return (
            <p className="tabular text-sm font-semibold text-[var(--color-text-primary)]">
                {formatPrice(product.price)}
            </p>
        );
    }

    return (
        <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="tabular text-sm font-semibold text-[var(--color-text-primary)]">
                {formatPrice(product.finalPrice)}
            </span>
            <s className="tabular text-xs text-[var(--color-text-muted)]">
                {formatPrice(product.price)}
            </s>
        </p>
    );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
    return (
        <>
            <dt className="text-[var(--color-text-muted)]">{label}</dt>
            <dd className="tabular text-right text-[var(--color-text-primary)]">{value}</dd>
        </>
    );
}

/**
 * The hover modal: everything the tile had to truncate or round.
 *
 * The tile clamps the title to two lines, rounds the rating to a picture and bands the stock —
 * all correct for scanning a wall of products, all lossy. This is where the exact figures live,
 * so the moderator never has to open a product to answer "how much is off, and how many left?".
 */
function TileDetail({ product }: { product: Product }) {
    const t = useTranslations('products');

    return (
        <div className="space-y-2.5">
            <div className="space-y-0.5">
                <p className="eyebrow text-[0.55rem]">{product.category}</p>
                <p className="heading-primary text-sm text-[var(--color-text-primary)]">
                    {product.title}
                </p>
            </div>

            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <Detail label={t('brand')} value={product.brand ?? '—'} />
                {/* The catalogue id, not an invented SKU: the API ships no `sku`, and minting
                    one here would print an identifier that matches nothing upstream. */}
                <Detail label={t('reference')} value={`#${product.id}`} />
                <Detail label={t('price')} value={formatPrice(product.finalPrice)} />
                {product.discountPercentage > 0 && (
                    <Detail
                        label={t('discount')}
                        value={`−${product.discountPercentage.toFixed(2)}%`}
                    />
                )}
                <Detail label={t('rating')} value={product.rating.toFixed(2)} />
                <Detail label={t('stock')} value={product.stock} />
            </dl>

            <StockBadge stock={product.stock} level={product.stockLevel} />
        </div>
    );
}

function TileCard({ product }: { product: Product }) {
    const discounted = product.discountPercentage > 0;

    return (
        <article
            className={cn(
                'flex h-full flex-col overflow-hidden rounded-[var(--radius-md)]',
                'border border-[var(--color-border)] bg-[var(--color-bg-card)]',
                'shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-150',
                'ease-[var(--ease-editorial)] hover:border-[var(--color-accent)]',
                'hover:shadow-[var(--shadow-sm)]',
            )}
        >
            <div className="relative aspect-square bg-[var(--color-bg-elevated)]">
                {/* `unoptimized`: these are already CDN-sized thumbnails of ~40KB. Routing 194 of
                    them through the image optimiser would spend a function invocation each to
                    re-encode pixels that are the right size — cost with no payoff.
                    `alt=""`: the title sits directly beneath, so a description here would make a
                    screen reader read every product twice. */}
                <Image
                    src={product.thumbnail}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover"
                />

                {discounted && (
                    <span className="tabular absolute left-2 top-2 rounded-[var(--radius-xs)] bg-[var(--color-accent)] px-1.5 py-0.5 text-[0.65rem] font-semibold text-white shadow-[var(--shadow-xs)]">
                        −{Math.round(product.discountPercentage)}%
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-3">
                <p className="eyebrow truncate text-[0.55rem]">{product.category}</p>
                <h3 className="heading-primary line-clamp-2 text-sm break-words text-[var(--color-text-primary)]">
                    {product.title}
                </h3>
                <Rating value={product.rating} />

                {/* `mt-auto` pins price and stock to the bottom edge: titles run one or two lines,
                    and a price that floats with the title turns the grid into a ragged mess. */}
                <div className="mt-auto space-y-1.5 pt-1">
                    <Price product={product} />
                    <StockBadge stock={product.stock} level={product.stockLevel} />
                </div>
            </div>
        </article>
    );
}

export function ProductTile({ product }: { product: Product }) {
    return (
        <HoverCard as="div" triggerClassName="h-full" trigger={<TileCard product={product} />}>
            <TileDetail product={product} />
        </HoverCard>
    );
}

/** The tile's silhouette: image square, eyebrow, two title lines, rating, price, stock pill. */
export function ProductTileSkeleton() {
    return (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-card)]">
            <Skeleton className="aspect-square w-full rounded-none" />
            <div className="space-y-2 p-3">
                <Skeleton className="h-2 w-12" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-4 w-20 rounded-full" />
            </div>
        </div>
    );
}
