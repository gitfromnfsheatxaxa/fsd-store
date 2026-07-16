'use client';

import { useTranslations } from 'next-intl';
import { useMemo, type ReactNode } from 'react';
import { StatsGrid, StatsGridSkeleton, useAnalytics, type SeriesPoint } from '@/src/features/analytics';
import type { TrendDatum } from '@/src/shared/ui/charts/TrendChart';
import { Panel } from '@/src/shared/ui/Panel';
import { SharePanel } from '@/src/shared/ui/charts/SharePanel';
import { TrendPanel } from '@/src/shared/ui/charts/TrendPanel';
import { ErrorState, Skeleton, SkeletonRegion } from '@/src/shared/ui/states/QueryStates';
import { TopProductsPanel } from './TopProductsPanel';

/** Module-scope so the projections below keep one array identity across the loading pass. */
const NO_SERIES: SeriesPoint[] = [];

/**
 * The analytics board.
 *
 * Two chart shapes carry the whole page: a trend (bar ⇄ line) for anything over time, a donut for
 * anything that is a composition. That vocabulary is a deliberate constraint — a reader who has
 * learned to read two shapes reads the sixth panel as fast as the first, and every extra chart
 * type would buy a marginal insight at the cost of re-teaching the page.
 *
 * The KPIs lead, repeating the Dashboard's numbers from the same `useAnalytics` cache entries.
 * Two pages quoting one total from one source is the only way they can never disagree.
 */
export function AnalyticsBoard() {
    const t = useTranslations('analytics');
    const { data, error, isFetching, refetch } = useAnalytics();

    const series = data?.series ?? NO_SERIES;

    // Three panels each read one column of the same twelve rows. Projecting inline would mint a
    // fresh array on every render — a hover, a mode toggle, a theme flip — and Recharts would
    // re-animate all three charts because the identity changed, not the data.
    const revenue = useMemo<TrendDatum[]>(
        () => series.map((point) => ({ label: point.label, value: point.revenue })),
        [series],
    );
    const orders = useMemo<TrendDatum[]>(
        () => series.map((point) => ({ label: point.label, value: point.orders })),
        [series],
    );
    const users = useMemo<TrendDatum[]>(
        () => series.map((point) => ({ label: point.label, value: point.users })),
        [series],
    );

    let body: ReactNode;

    // Error wins over stale figures, and the order of these branches is the whole guarantee: the
    // cache keeps `data` populated after a failed refetch, so testing it first would leave the
    // board quoting last hour's revenue with no banner and no retry — the one failure mode where
    // the reader cannot tell that the numbers have stopped being true.
    if (error) {
        // One failed collection sinks every figure on the page — the KPIs, the series and the
        // breakdowns are all reductions of the same three fetches, so a partial board would be a
        // lie rather than a degraded view.
        body = (
            <Panel>
                <ErrorState error={error} onRetry={refetch} retrying={isFetching} />
            </Panel>
        );
    } else if (data) {
        body = (
            <>
                <StatsGrid kpis={data.kpis} />

                <div className="grid gap-4 lg:grid-cols-2">
                    {/* Revenue is the question the page exists to answer, so it gets the full
                        measure and everything below reads as its supporting cast. */}
                    <div className="lg:col-span-2">
                        <TrendPanel
                            id="a-revenue"
                            title={t('revenueTrend')}
                            eyebrow={t('window')}
                            seriesName={t('revenue')}
                            data={revenue}
                            kind="currency"
                            defaultMode="line"
                            color="var(--color-accent)"
                        />
                    </div>

                    {/* Discrete months compared against each other — bars, not a shape. */}
                    <TrendPanel
                        id="a-orders"
                        title={t('orderVolume')}
                        eyebrow={t('window')}
                        seriesName={t('orders')}
                        data={orders}
                        defaultMode="bar"
                    />

                    <TrendPanel
                        id="a-users"
                        title={t('userGrowth')}
                        eyebrow={t('window')}
                        seriesName={t('users')}
                        data={users}
                        defaultMode="line"
                        color="var(--color-primary-light)"
                    />

                    <SharePanel
                        title={t('popularCategories')}
                        eyebrow={t('composition')}
                        data={data.categories}
                        centerLabel={t('products')}
                        emptyMessage={t('categoriesEmpty')}
                        emptyHint={t('compositionEmptyHint')}
                    />

                    <TopProductsPanel products={data.top} />

                    <SharePanel
                        title={t('usersByCountry')}
                        eyebrow={t('composition')}
                        data={data.countries}
                        centerLabel={t('users')}
                        emptyMessage={t('countriesEmpty')}
                        emptyHint={t('compositionEmptyHint')}
                    />

                    <SharePanel
                        title={t('ordersByStatus')}
                        eyebrow={t('composition')}
                        data={data.statuses}
                        centerLabel={t('orders')}
                        emptyMessage={t('statusesEmpty')}
                        emptyHint={t('compositionEmptyHint')}
                    />
                </div>
            </>
        );
    } else {
        body = <BoardSkeleton />;
    }

    return (
        <div className="space-y-5 md:space-y-6">
            {/* The topbar already renders this page's <h1> from the route, so this is a
                standfirst, not a second title: naming the page twice would make the two
                disagree the moment one changes. */}
            <div>
                <p className="max-w-[52ch] text-sm text-[var(--color-text-muted)]">{t('subtitle')}</p>
            </div>

            {body}
        </div>
    );
}

/** One panel-shaped placeholder, holding the chart's exact height so nothing shifts on arrival. */
function PanelSkeleton({ action = false, children }: { action?: boolean; children: ReactNode }) {
    return (
        <Panel>
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-4 py-3.5 md:px-5">
                <div className="space-y-1.5">
                    <Skeleton className="h-2 w-16" />
                    <Skeleton className="h-3.5 w-32" />
                </div>
                {action && <Skeleton className="h-7 w-[7.5rem] rounded-[var(--radius-sm)]" />}
            </div>
            <div className="p-4 md:p-5">{children}</div>
        </Panel>
    );
}

function BoardSkeleton() {
    const t = useTranslations('analytics');

    return (
        <div className="space-y-5 md:space-y-6">
            <StatsGridSkeleton />

            {/* One region for the whole board: six separate live regions would announce the same
                wait six times over. */}
            <SkeletonRegion label={t('loadingBoard')}>
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="lg:col-span-2">
                        <PanelSkeleton action>
                            <Skeleton className="h-[260px] w-full" />
                        </PanelSkeleton>
                    </div>

                    {Array.from({ length: 2 }).map((_, index) => (
                        <PanelSkeleton key={index} action>
                            <Skeleton className="h-[260px] w-full" />
                        </PanelSkeleton>
                    ))}

                    <PanelSkeleton>
                        <Skeleton className="h-[260px] w-full" />
                    </PanelSkeleton>

                    <PanelSkeleton>
                        <div className="space-y-4">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <Skeleton className="size-10 shrink-0" />
                                    <Skeleton className="h-3 flex-1" />
                                    <Skeleton className="h-3 w-14 shrink-0" />
                                </div>
                            ))}
                        </div>
                    </PanelSkeleton>

                    {Array.from({ length: 2 }).map((_, index) => (
                        <PanelSkeleton key={index}>
                            <Skeleton className="h-[260px] w-full" />
                        </PanelSkeleton>
                    ))}
                </div>
            </SkeletonRegion>
        </div>
    );
}
