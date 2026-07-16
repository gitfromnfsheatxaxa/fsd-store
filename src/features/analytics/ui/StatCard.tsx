'use client';

import { TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { formatPercent } from '@/src/shared/lib/format';
import { HoverCard } from '@/src/shared/ui/HoverCard';

interface StatCardProps {
    label: string;
    value: string;
    icon: typeof TrendingUp;
    /** Signed fraction; omit when the metric has no meaningful period-over-period change. */
    trend?: number;
    trendLabel?: string;
    /** Hover-modal body: what this number means and how it was derived. */
    explain: ReactNode;
    accent?: boolean;
}

/**
 * A KPI tile.
 *
 * The figure is set in Fraunces — the panel's signature move. Every other dashboard sets its
 * numbers in a grotesque; a serif numeral at a tight optical size is what makes this read as
 * NovaStore rather than as a template.
 *
 * Each tile carries a hover modal explaining the number. On a panel where several figures are
 * derived rather than reported, "where did $1.2M come from?" is the first question a moderator
 * asks — answering it in place beats a footnote nobody reads, and beats them not asking and
 * quietly distrusting the whole page.
 */
export function StatCard({
    label,
    value,
    icon: Icon,
    trend,
    trendLabel,
    explain,
    accent = false,
}: StatCardProps) {
    const hasTrend = typeof trend === 'number' && Number.isFinite(trend);
    const up = hasTrend && trend >= 0;
    const TrendIcon = up ? TrendingUp : TrendingDown;

    return (
        <HoverCard
            as="div"
            triggerClassName="h-full"
            side="bottom"
            align="start"
            trigger={
                <div
                    className={cn(
                        'group relative flex h-full flex-col justify-between gap-3 overflow-hidden',
                        'rounded-[var(--radius-md)] border p-4 transition-colors duration-200',
                        'ease-[var(--ease-editorial)]',
                        accent
                            ? 'border-[var(--color-accent)]/35 bg-[var(--color-accent)]/[0.06]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg-card)]',
                        'hover:border-[var(--color-accent)]/60',
                    )}
                >
                    <div className="flex items-start justify-between gap-2">
                        <p className="eyebrow text-[0.55rem] leading-relaxed">{label}</p>
                        <Icon
                            aria-hidden
                            className={cn(
                                'size-3.5 shrink-0 transition-colors',
                                accent
                                    ? 'text-[var(--color-accent-dark)]'
                                    : 'text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)]',
                            )}
                        />
                    </div>

                    <div className="flex items-end justify-between gap-2">
                        <span className="stat-figure text-2xl text-[var(--color-primary)] md:text-[1.75rem]">
                            {value}
                        </span>

                        {hasTrend && (
                            <span
                                className={cn(
                                    'mb-0.5 inline-flex items-center gap-0.5 text-xs font-medium',
                                    up
                                        ? 'text-[var(--tone-positive-ink)]'
                                        : 'text-[var(--tone-critical-ink)]',
                                )}
                            >
                                <TrendIcon aria-hidden className="size-3" />
                                <span className="tabular">{formatPercent(trend)}</span>
                                {/* The arrow and colour are for scanning; the text is what a
                                    screen reader gets, since neither survives serialisation. */}
                                <span className="sr-only">{trendLabel}</span>
                            </span>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-1.5">
                <p className="heading-primary text-sm text-[var(--color-text-primary)]">{label}</p>
                <div className="text-xs leading-relaxed text-[var(--color-text-muted)]">{explain}</div>
            </div>
        </HoverCard>
    );
}
