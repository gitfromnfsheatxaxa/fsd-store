'use client';

import { AlertTriangle, Inbox, WifiOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ApiError } from '@/src/shared/api/client';
import { AdminButton } from '../AdminButton';

/**
 * The three states every query must render besides its data (TZ: «Состояния загрузки»).
 * Colocated in one file because they are one contract — a page that imports Skeleton but
 * forgets ErrorState is the bug this file exists to make obvious.
 */

/**
 * Skeletons mirror the *shape* of the content they replace, so the layout does not jump when
 * data lands. A centred spinner would shift every row on arrival (CLS) and tells the user
 * nothing about what is coming.
 */
export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-[var(--radius-xs)] bg-[var(--color-border)]/70',
                className,
            )}
        />
    );
}

/** Wraps a skeleton tree so assistive tech announces the wait once, not per shimmer block. */
export function SkeletonRegion({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div role="status" aria-busy="true" aria-label={label}>
            {children}
            <span className="sr-only">{label}</span>
        </div>
    );
}

interface EmptyStateProps {
    title: string;
    description: string;
    action?: ReactNode;
    icon?: typeof Inbox;
}

/**
 * An empty state names *why* it is empty and offers the way out — a bare "No data" leaves a
 * moderator unable to tell a broken filter from a genuinely empty table.
 */
export function EmptyState({ title, description, action, icon: Icon = Inbox }: EmptyStateProps) {
    return (
        <div
            role="status"
            className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
        >
            <span className="grid size-11 place-items-center rounded-full bg-[var(--color-bg-elevated)] ring-1 ring-[var(--color-border)]">
                <Icon aria-hidden className="size-5 text-[var(--color-text-muted)]" />
            </span>
            <div className="space-y-1">
                <p className="heading-primary text-base text-[var(--color-text-primary)]">{title}</p>
                <p className="max-w-[36ch] text-sm text-[var(--color-text-muted)]">{description}</p>
            </div>
            {action}
        </div>
    );
}

interface ErrorStateProps {
    error: unknown;
    onRetry?: () => void;
    retrying?: boolean;
    compact?: boolean;
}

/**
 * A network failure and a rejected request are different problems with different fixes, so
 * they get different copy — «Обработку ошибок сети» in the TZ is a distinct requirement from
 * generic error handling, and telling a moderator "check your connection" when the server
 * returned 500 sends them to fix the wrong thing.
 */
export function ErrorState({ error, onRetry, retrying = false, compact = false }: ErrorStateProps) {
    const t = useTranslations('errors');
    const tCommon = useTranslations('common');

    const isNetwork = error instanceof ApiError && error.isNetwork;
    const Icon = isNetwork ? WifiOff : AlertTriangle;

    const title = isNetwork ? t('networkTitle') : t('loadTitle');
    // An `ApiError` carries what the service actually said, which beats any copy we could write
    // for the same failure; the generic line is only for the errors that arrive without one.
    const description = isNetwork
        ? t('networkBody')
        : error instanceof ApiError
          ? error.message
          : t('loadBody');

    return (
        <div
            role="alert"
            className={cn(
                'flex flex-col items-center justify-center gap-3 text-center',
                compact ? 'px-4 py-8' : 'px-6 py-16',
            )}
        >
            <span className="grid size-11 place-items-center rounded-full bg-[var(--tone-critical)]/10 ring-1 ring-[var(--tone-critical)]/25">
                <Icon aria-hidden className="size-5 text-[var(--tone-critical-ink)]" />
            </span>
            <div className="space-y-1">
                <p className="heading-primary text-base text-[var(--color-text-primary)]">{title}</p>
                <p className="max-w-[42ch] text-sm text-[var(--color-text-muted)]">{description}</p>
            </div>
            {onRetry && (
                <AdminButton variant="outline" size="sm" loading={retrying} onClick={onRetry}>
                    {tCommon('retry')}
                </AdminButton>
            )}
        </div>
    );
}
