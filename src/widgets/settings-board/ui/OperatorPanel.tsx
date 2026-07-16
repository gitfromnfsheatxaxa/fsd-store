'use client';

import { useQuery } from '@tanstack/react-query';
import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getAllUsers, UserAvatar, type User } from '@/src/entities/user';
import { queryKeys } from '@/src/shared/api/query-keys';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { StatusDot } from '@/src/shared/ui/StatusDot';
import { EmptyState, ErrorState, Skeleton, SkeletonRegion } from '@/src/shared/ui/states/QueryStates';

/**
 * The operator card (TZ: «Информацию о пользователе»).
 *
 * There is no auth layer in this panel and dummyjson has no notion of a current user, so there is
 * no signed-in identity to render. Inventing a plausible one — a name, an avatar, a role — would
 * be the single most dishonest pixel in the build: it is the one section a reader would take at
 * face value, because every other panel is visibly derived from the API. So the first record from
 * the users collection stands in, unmodified, and says so. The section can then be judged on real
 * data without claiming something the app cannot do.
 *
 * The query reuses `queryKeys.users.stats()` — the same cache entry the users table and the
 * analytics hook already fill, so this card costs no extra request.
 */
export function OperatorPanel() {
    const t = useTranslations('settings');
    const tu = useTranslations('users');
    const tc = useTranslations('common');

    const { data, isLoading, error, refetch, isFetching } = useQuery({
        queryKey: queryKeys.users.stats(),
        queryFn: getAllUsers,
    });

    const operator: User | undefined = data?.[0];

    return (
        <Panel>
            <PanelHeader title={t('profile')} description={t('profileHint')} />

            {isLoading ? (
                <OperatorSkeleton label={tc('loading')} />
            ) : error ? (
                <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} compact />
            ) : !operator ? (
                <EmptyState title={tc('noResults')} description={t('operatorEmpty')} />
            ) : (
                <div className="space-y-4 p-4 md:p-5">
                    <div className="flex items-start gap-3.5">
                        <UserAvatar name={operator.fullName} src={operator.image} size="lg" />

                        <div className="min-w-0 space-y-1.5">
                            <p className="heading-primary truncate text-lg text-[var(--color-text-primary)]">
                                {operator.fullName}
                            </p>
                            <p className="truncate text-xs text-[var(--color-text-muted)]">
                                {operator.email}
                            </p>
                            {/* Brass, because this is the one label on the page a reader must not
                                skim past. */}
                            <StatusDot tone="waiting" label={t('demoBadge')} />
                        </div>
                    </div>

                    <dl className="grid gap-x-4 gap-y-2.5 border-t border-[var(--color-border)] pt-4 sm:grid-cols-[8rem_1fr]">
                        <Detail label={t('role')} value={t('roleAdministrator')} />
                        <Detail label={tu('company')} value={operator.company.name} />
                        <Detail label={tu('country')} value={operator.address.country} />
                    </dl>

                    <p className="flex gap-2 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] p-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
                        <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-[var(--color-accent-dark)]" />
                        {t('demoNotice')}
                    </p>
                </div>
            )}
        </Panel>
    );
}

/** `contents` keeps the pair on the grid's tracks, so every label column aligns down the list. */
function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="contents">
            <dt className="eyebrow text-[0.55rem] sm:pt-0.5">{label}</dt>
            <dd className="min-w-0 truncate text-sm text-[var(--color-text-primary)]">{value}</dd>
        </div>
    );
}

/** Shaped like the card above it: avatar disc, name, mail, badge, then three rows. */
function OperatorSkeleton({ label }: { label: string }) {
    return (
        <SkeletonRegion label={label}>
            <div className="space-y-4 p-4 md:p-5">
                <div className="flex items-start gap-3.5">
                    <Skeleton className="size-14 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-4 w-40 max-w-full" />
                        <Skeleton className="h-3 w-52 max-w-full" />
                        <Skeleton className="h-4 w-28 rounded-full" />
                    </div>
                </div>

                <div className="space-y-2.5 border-t border-[var(--color-border)] pt-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="flex items-center gap-4">
                            <Skeleton className="h-2.5 w-20 shrink-0" />
                            <Skeleton className="h-3 flex-1" />
                        </div>
                    ))}
                </div>
            </div>
        </SkeletonRegion>
    );
}
