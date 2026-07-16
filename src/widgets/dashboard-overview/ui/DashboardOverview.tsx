'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { StatsGrid, StatsGridSkeleton, useAnalytics } from '@/src/features/analytics';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { SharePanel } from '@/src/shared/ui/charts/SharePanel';
import { TrendPanel } from '@/src/shared/ui/charts/TrendPanel';
import { ErrorState, Skeleton, SkeletonRegion } from '@/src/shared/ui/states/QueryStates';
import { RecentActivity, RecentActivitySkeleton } from './RecentActivity';

/**
 * The Dashboard.
 *
 * A Client Component in full: every section here reads `useAnalytics`, so a server shell would
 * buy nothing but an extra boundary. The one hook call is deliberate — the KPI cards, the four
 * charts and the activity feed all render from the same three cached collections, which is what
 * makes a card incapable of disagreeing with the chart beneath it.
 */
export function DashboardOverview() {
    const t = useTranslations('dashboard');
    const tn = useTranslations('nav');
    const tc = useTranslations('common');
    // The `analytics` namespace owns the short metric nouns ("Revenue", "Orders") and the chart
    // furniture. A tooltip reading "Revenue by month — $12,400" repeats the axis it is already
    // sitting on; the series name wants the noun, not the panel title.
    const ta = useTranslations('analytics');
    const { data, isLoading, error, isFetching, refetch } = useAnalytics();

    // `TrendChart` takes `{label, value}` rather than a generic over `SeriesPoint`, so each panel
    // projects the shared series down to its own metric. Memoised on `data`: without it every
    // theme flip or hover would hand Recharts a fresh array identity and re-render both charts.
    const revenueSeries = useMemo(
        () => data?.series.map((point) => ({ label: point.label, value: point.revenue })) ?? [],
        [data],
    );
    const ordersSeries = useMemo(
        () => data?.series.map((point) => ({ label: point.label, value: point.orders })) ?? [],
        [data],
    );

    return (
        <div className="space-y-5 md:space-y-6">
            <header>
                {/* An h2, not an h1: the topbar already emits the route's h1. This is the
                    editorial masthead — the sticky bar's label is what survives scrolling. */}
                <h2 className="heading-primary text-2xl text-[var(--color-text-primary)] md:text-3xl">
                    {t('title')}
                </h2>
                <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">{t('subtitle')}</p>
            </header>

            {error ? (
                <Panel>
                    <ErrorState error={error} onRetry={refetch} retrying={isFetching} />
                </Panel>
            ) : isLoading || !data ? (
                <>
                    <StatsGridSkeleton />
                    <SkeletonRegion label={tc('loading')}>
                        <div className="grid gap-4 lg:grid-cols-2">
                            <ChartPanelSkeleton title={t('revenueByMonth')} eyebrow={ta('window')} />
                            <ChartPanelSkeleton title={t('ordersByMonth')} eyebrow={ta('window')} />
                            <ChartPanelSkeleton title={t('productsByCategory')} eyebrow={ta('composition')} />
                            <ChartPanelSkeleton title={t('usersByCountry')} eyebrow={ta('composition')} />
                        </div>
                    </SkeletonRegion>
                    <RecentActivitySkeleton />
                </>
            ) : (
                <>
                    <StatsGrid kpis={data.kpis} />

                    <div className="grid gap-4 lg:grid-cols-2">
                        {/* Revenue leads in brass and as a line: it is the page's headline number,
                            and shape ("are we growing?") is the question asked of money. Orders
                            stay navy bars — discrete months, compared. */}
                        <TrendPanel
                            id="revenue"
                            title={t('revenueByMonth')}
                            eyebrow={ta('window')}
                            seriesName={ta('revenue')}
                            data={revenueSeries}
                            kind="currency"
                            color="var(--color-accent)"
                            defaultMode="line"
                        />
                        <TrendPanel
                            id="orders"
                            title={t('ordersByMonth')}
                            eyebrow={ta('window')}
                            seriesName={ta('orders')}
                            data={ordersSeries}
                            kind="count"
                            defaultMode="bar"
                        />
                        <SharePanel
                            title={t('productsByCategory')}
                            eyebrow={ta('composition')}
                            data={data.categories}
                            centerLabel={tn('products')}
                            emptyMessage={ta('categoriesEmpty')}
                            emptyHint={ta('compositionEmptyHint')}
                        />
                        <SharePanel
                            title={t('usersByCountry')}
                            eyebrow={ta('composition')}
                            data={data.countries}
                            centerLabel={tn('users')}
                            emptyMessage={ta('countriesEmpty')}
                            emptyHint={ta('compositionEmptyHint')}
                        />
                    </div>

                    <RecentActivity users={data.users} products={data.products} orders={data.orders} />
                </>
            )}
        </div>
    );
}

/**
 * Holds the exact geometry of a `TrendPanel` — real header, real 260px plot, real toggle — so
 * the swap to live charts costs no layout shift. Recharts also mounts lazily behind its own
 * skeleton, and a placeholder of a different height would make the page jump twice.
 */
function ChartPanelSkeleton({ title, eyebrow }: { title: string; eyebrow: string }) {
    return (
        <Panel>
            {/* The real title and eyebrow, not placeholder bars: they are already resolved, and a
                shimmering rectangle where a known word belongs is a worse wait than the word. */}
            <PanelHeader title={title} eyebrow={eyebrow} action={<Skeleton className="h-8 w-[8.5rem]" />} />
            <div className="p-4 md:p-5">
                <Skeleton className="h-[260px] w-full" />
            </div>
        </Panel>
    );
}
