'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { TopProduct } from '@/src/features/analytics';
import { formatCurrency, formatNumber } from '@/src/shared/lib/format';
import { HoverCard } from '@/src/shared/ui/HoverCard';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { EmptyState } from '@/src/shared/ui/states/QueryStates';

function DetailRow({ term, children }: { term: string; children: ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[var(--color-text-muted)]">{term}</dt>
            <dd className="tabular font-medium text-[var(--color-text-primary)]">{children}</dd>
        </div>
    );
}

/**
 * The best sellers, as a ranking rather than a chart.
 *
 * A bar chart of five product titles spends most of its width on an axis and truncates the names
 * anyway; a list reads in the order the question is asked and leaves room for both numbers that
 * matter. The brass rule under each title is the only chart-like thing here — it carries the
 * *shape* of the ranking (is first double second, or a nose ahead?) before any number is read.
 */
export function TopProductsPanel({ products }: { products: TopProduct[] }) {
    const t = useTranslations('analytics');

    // Every bar is measured against the leader, not against the panel: scaling to the track
    // width would draw a full bar for first place regardless of how far ahead it actually is.
    const leader = products[0]?.unitsSold ?? 0;

    return (
        <Panel>
            <PanelHeader title={t('topProducts')} eyebrow={t('byUnits')} />

            {products.length === 0 ? (
                <EmptyState title={t('topProductsEmpty')} description={t('topProductsEmptyHint')} />
            ) : (
                // `role="list"` survives Tailwind's `list-style: none`, which Safari reads as an
                // instruction to stop announcing this as a list at all.
                <ol role="list" className="divide-y divide-[var(--color-border)]">
                    {products.map((product, index) => {
                        const share = leader > 0 ? (product.unitsSold / leader) * 100 : 0;

                        return (
                            // `grid` blockifies the hover-card trigger, which renders as a span —
                            // otherwise the row would shrink to its content instead of filling.
                            <li key={product.id} className="grid">
                                <HoverCard
                                    side="top"
                                    align="start"
                                    trigger={
                                        <div className="flex items-center gap-3 px-4 py-3 transition-colors duration-150 ease-[var(--ease-editorial)] hover:bg-[var(--color-bg-elevated)] md:px-5">
                                            <span className="stat-figure w-4 shrink-0 text-right text-sm text-[var(--color-text-muted)]">
                                                {index + 1}
                                            </span>

                                            <Image
                                                src={product.thumbnail}
                                                alt=""
                                                width={40}
                                                height={40}
                                                unoptimized
                                                className="size-10 shrink-0 rounded-[var(--radius-xs)] bg-[var(--color-bg-elevated)] object-contain ring-1 ring-[var(--color-border)]"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm text-[var(--color-text-primary)]">
                                                    {product.title}
                                                </p>
                                                {/* Decorative: the same proportion is stated in
                                                    figures to its right and in the hover card. */}
                                                <div
                                                    aria-hidden
                                                    className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--color-accent)]/10"
                                                >
                                                    <div
                                                        className="h-full rounded-full bg-[var(--color-accent)]/45"
                                                        style={{ width: `${share}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                <p className="tabular text-sm font-medium text-[var(--color-text-primary)]">
                                                    {formatCurrency(product.revenue)}
                                                </p>
                                                <p className="tabular text-xs text-[var(--color-text-muted)]">
                                                    {formatNumber(product.unitsSold)} {t('units')}
                                                </p>
                                            </div>
                                        </div>
                                    }
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex items-center gap-2.5">
                                            <Image
                                                src={product.thumbnail}
                                                alt=""
                                                width={40}
                                                height={40}
                                                unoptimized
                                                className="size-10 shrink-0 rounded-[var(--radius-xs)] bg-[var(--color-bg-elevated)] object-contain ring-1 ring-[var(--color-border)]"
                                            />
                                            <div className="min-w-0">
                                                <p className="eyebrow text-[0.55rem]">#{index + 1}</p>
                                                <p className="heading-primary truncate text-sm text-[var(--color-text-primary)]">
                                                    {product.title}
                                                </p>
                                            </div>
                                        </div>

                                        <dl className="space-y-1 text-xs">
                                            <DetailRow term={t('unitsSold')}>
                                                {formatNumber(product.unitsSold)}
                                            </DetailRow>
                                            <DetailRow term={t('revenue')}>
                                                {formatCurrency(product.revenue)}
                                            </DetailRow>
                                            <DetailRow term={t('shareOfLeader')}>
                                                {Math.round(share)}%
                                            </DetailRow>
                                        </dl>
                                    </div>
                                </HoverCard>
                            </li>
                        );
                    })}
                </ol>
            )}
        </Panel>
    );
}
