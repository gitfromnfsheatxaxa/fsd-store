'use client';

import { Popover } from '@base-ui/react/popover';
import { Eye } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, type ReactNode } from 'react';
import { UserAvatar, UserStatusBadge, type User } from '@/src/entities/user';
import type { ColumnDef } from '@/src/features/data-table';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { HoverCard } from '@/src/shared/ui/HoverCard';

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <dt className="eyebrow shrink-0 text-[0.55rem]">{label}</dt>
            <dd className="min-w-0 truncate text-right text-xs text-[var(--color-text-primary)]">
                {children}
            </dd>
        </div>
    );
}

/**
 * The row's user, in full.
 *
 * Rendered by both triggers below — the name's hover card and the row's action button — so the
 * two views of one user can never drift apart.
 */
function UserDetail({ user }: { user: User }) {
    const t = useTranslations('users');

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-3">
                <UserAvatar name={user.fullName} src={user.image} size="lg" />
                <div className="min-w-0">
                    <p className="heading-primary truncate text-sm text-[var(--color-text-primary)]">
                        {user.fullName}
                    </p>
                    <p className="truncate text-xs text-[var(--color-text-muted)]">{user.email}</p>
                    <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                        {user.company.title} · {user.company.department}
                    </p>
                </div>
            </div>

            <dl className="space-y-1.5 border-t border-[var(--color-border)] pt-2.5">
                <DetailRow label={t('company')}>{user.company.name}</DetailRow>
                <DetailRow label={t('phone')}>
                    <span className="tabular">{user.phone}</span>
                </DetailRow>
                <DetailRow label={t('country')}>
                    {user.address.city}, {user.address.country}
                </DetailRow>
                <DetailRow label={t('status')}>
                    <UserStatusBadge status={user.status} />
                </DetailRow>
            </dl>
        </div>
    );
}

/**
 * The row action: the same detail, on click.
 *
 * A popover rather than a second hover card, because this is the trigger that has to work where
 * hover does not exist — on a touch device the name's preview card is unreachable, and this
 * button is the only way in. It is also why the button is not a menu of pretend operations:
 * opening the detail is something this panel can actually do, so that is what it does.
 */
function UserDetailPopover({ user }: { user: User }) {
    const t = useTranslations('users');

    return (
        <Popover.Root>
            <Popover.Trigger
                render={
                    <AdminButton
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t('viewDetail', { name: user.fullName })}
                    >
                        <Eye aria-hidden />
                    </AdminButton>
                }
            />

            <Popover.Portal>
                <Popover.Positioner side="left" align="center" sideOffset={6} collisionPadding={12}>
                    <Popover.Popup className="z-50 w-72 origin-[var(--transform-origin)] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-card)] p-3.5 shadow-[var(--shadow-lg)] transition-[transform,opacity] duration-150 ease-[var(--ease-editorial)] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                        <UserDetail user={user} />
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    );
}

/**
 * The users table's columns.
 *
 * A hook rather than a constant because every header is translated, and a module-scope array
 * would freeze the panel into whichever locale loaded first.
 *
 * `sortField` is set only on `firstName` and `email`: those are the two of this table's columns
 * the API can order by (`USER_SORT_FIELDS`). Marking `phone` or `company` sortable would render
 * a control that silently sorts by something else — the table would reorder, just not by the
 * column the moderator clicked.
 *
 * The widths sum to ~58rem so the full set fits a laptop without scrolling, and the table's own
 * `overflow-x-auto` takes over below that.
 */
export function useUserColumns(): ColumnDef<User>[] {
    const t = useTranslations('users');

    return useMemo<ColumnDef<User>[]>(
        () => [
            {
                id: 'avatar',
                header: t('avatar'),
                locked: true,
                width: '3.5rem',
                cell: (user) => <UserAvatar name={user.fullName} src={user.image} size="sm" />,
                // The URL is the only text form an avatar has. Dropping it would make the export
                // quietly lossy against a column the moderator can see.
                csv: (user) => user.image,
            },
            {
                id: 'name',
                header: t('name'),
                sortField: 'firstName',
                locked: true,
                width: '10.5rem',
                cell: (user) => (
                    <HoverCard
                        side="right"
                        align="start"
                        trigger={
                            <span className="font-medium underline decoration-[var(--color-border-strong)] decoration-dotted underline-offset-4">
                                {user.fullName}
                            </span>
                        }
                    >
                        <UserDetail user={user} />
                    </HoverCard>
                ),
                csv: (user) => user.fullName,
            },
            {
                id: 'email',
                header: t('email'),
                sortField: 'email',
                width: '12rem',
                cell: (user) => <span className="text-[var(--color-text-muted)]">{user.email}</span>,
                csv: (user) => user.email,
            },
            {
                id: 'phone',
                header: t('phone'),
                width: '7.5rem',
                cell: (user) => (
                    <span className="tabular text-[var(--color-text-muted)]">{user.phone}</span>
                ),
                csv: (user) => user.phone,
            },
            {
                id: 'company',
                header: t('company'),
                width: '8rem',
                cell: (user) => user.company.name,
                csv: (user) => user.company.name,
            },
            {
                id: 'country',
                header: t('country'),
                width: '6.5rem',
                cell: (user) => user.address.country,
                csv: (user) => user.address.country,
            },
            {
                id: 'status',
                header: t('status'),
                width: '6rem',
                cell: (user) => <UserStatusBadge status={user.status} />,
                // The value, not the badge — see `ColumnDef.csv`.
                csv: (user) => user.status,
            },
            {
                id: 'actions',
                header: t('actions'),
                align: 'end',
                width: '3.75rem',
                cell: (user) => <UserDetailPopover user={user} />,
            },
        ],
        [t],
    );
}
