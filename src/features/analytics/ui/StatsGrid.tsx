'use client';

import { DollarSign, Package, PackageX, ShoppingCart, Star, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LOW_STOCK_THRESHOLD } from '@/src/entities/product';
import { formatCurrency, formatNumber } from '@/src/shared/lib/format';
import { Skeleton, SkeletonRegion } from '@/src/shared/ui/states/QueryStates';
import type { Kpis } from '../lib/aggregate';
import { StatCard } from './StatCard';

/**
 * The six KPIs the TZ asks for, in scanning order: reach (users, products), then activity
 * (orders, revenue), then quality signals (rating, low stock).
 *
 * Low stock is the only tile with an accent treatment, because it is the only one that is a
 * *task* — the other five are context. Giving every tile equal emphasis is how a dashboard
 * ends up saying nothing.
 */
export function StatsGrid({ kpis }: { kpis: Kpis }) {
    const t = useTranslations('kpi');

    return (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
                label={t('totalUsers')}
                value={formatNumber(kpis.totalUsers)}
                icon={Users}
                explain="Every registered account, live from the users API. Includes active, inactive and pending registrations."
            />
            <StatCard
                label={t('totalProducts')}
                value={formatNumber(kpis.totalProducts)}
                icon={Package}
                explain="Every product in the catalogue across all 24 categories, regardless of stock level."
            />
            <StatCard
                label={t('totalOrders')}
                value={formatNumber(kpis.totalOrders)}
                icon={ShoppingCart}
                explain="Every order placed in the last twelve months, cancellations included — this measures demand, not income."
            />
            <StatCard
                label={t('totalRevenue')}
                value={formatCurrency(kpis.totalRevenue)}
                icon={DollarSign}
                trend={kpis.revenueTrend}
                trendLabel={t('vsPrevMonth')}
                explain={
                    <>
                        Sum of every order&apos;s discounted total, excluding cancellations. The trend
                        compares the last two <em>complete</em> months — the current month is still
                        accruing and would always look like a collapse.
                    </>
                }
            />
            <StatCard
                label={t('averageRating')}
                value={kpis.averageRating.toFixed(2)}
                icon={Star}
                explain="The mean customer rating across the whole catalogue, unweighted — each product counts once regardless of how much it sells."
            />
            <StatCard
                label={t('lowStock')}
                value={formatNumber(kpis.lowStockCount)}
                icon={PackageX}
                accent
                explain={
                    <>
                        Products at or below {LOW_STOCK_THRESHOLD} units, plus everything already out
                        of stock. This is the one tile that is a to-do rather than a fact.
                    </>
                }
            />
        </div>
    );
}

export function StatsGridSkeleton() {
    return (
        <SkeletonRegion label="Loading key indicators">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                {Array.from({ length: 6 }).map((_, index) => (
                    <div
                        key={index}
                        className="flex h-[104px] flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"
                    >
                        <Skeleton className="h-2 w-16" />
                        <Skeleton className="h-7 w-20" />
                    </div>
                ))}
            </div>
        </SkeletonRegion>
    );
}
