'use client';

import { useTranslations } from 'next-intl';
import { Skeleton, SkeletonRegion } from '@/src/shared/ui/states/QueryStates';

/**
 * The route-level fallback, shown while a section's code and data are in flight.
 *
 * Deliberately generic: it serves all six sections, and a skeleton that mimicked one of them would
 * be wrong five times out of six — a table outline dissolving into a chart page is worse than no
 * promise at all. So it draws only what every section actually shares: a subtitle line and a band
 * of tiles, at the real heights, so the shell does not jump when the page arrives.
 *
 * A Client Component purely so the busy state is announced in the reader's language — it sits
 * inside the dashboard layout, so the intl provider is already above it.
 */
export default function DashboardLoading() {
    const t = useTranslations('common');

    return (
        <SkeletonRegion label={t('loading')}>
            <div className="space-y-4">
                <Skeleton className="h-3.5 w-56 max-w-full" />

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

                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-card)]">
                    <div className="border-b border-[var(--color-border)] px-4 py-3.5 md:px-5">
                        <Skeleton className="h-3.5 w-40" />
                    </div>
                    <div className="space-y-3 p-4 md:p-5">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <Skeleton key={index} className="h-3.5 w-full" />
                        ))}
                    </div>
                </div>
            </div>
        </SkeletonRegion>
    );
}
