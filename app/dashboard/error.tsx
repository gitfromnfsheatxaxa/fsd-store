'use client';

import { AlertTriangle, ArrowLeft, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { DASHBOARD_ROOT } from '@/src/shared/config/navigation';
import { AdminButton } from '@/src/shared/ui/AdminButton';
import { Panel } from '@/src/shared/ui/Panel';

interface DashboardErrorProps {
    error: Error & { digest?: string };
    /** Next 16 (`v16.2.0`): re-fetches *and* re-renders the segment. `reset()` only re-renders. */
    unstable_retry: () => void;
}

/**
 * The section boundary.
 *
 * It renders *inside* the dashboard layout — `error.tsx` wraps the segment's page, not the layout
 * above it — so the sidebar, the topbar and the providers all survive. That is the whole point:
 * one section failing must not cost the reader their navigation, and it is why `useTranslations`
 * works here (`NextIntlClientProvider` lives in the layout, above this boundary).
 *
 * `unstable_retry` over the demoted `reset`: everything on this panel fails for one reason — a
 * fetch did not come back. `reset()` would re-render the same component against the same dead
 * cache and land right back here; `unstable_retry()` re-fetches first, which is the only thing
 * that can actually change the outcome.
 */
export default function DashboardError({ error, unstable_retry }: DashboardErrorProps) {
    const t = useTranslations('errors');
    const tc = useTranslations('common');

    // The stand-in for an error reporting service. Errors thrown on the server reach the client
    // with their message stripped and only `digest` intact, so without this the browser console
    // is the one place the failure leaves no trace at all.
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="mx-auto max-w-[34rem] py-6 md:py-10">
            <Panel>
                <div role="alert" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                    <span className="grid size-11 place-items-center rounded-full bg-[var(--tone-critical)]/10 ring-1 ring-[var(--tone-critical)]/25">
                        <AlertTriangle aria-hidden className="size-5 text-[var(--tone-critical-ink)]" />
                    </span>

                    <div className="space-y-1.5">
                        <h2 className="heading-primary text-lg text-[var(--color-text-primary)]">
                            {t('sectionTitle')}
                        </h2>
                        <p className="mx-auto max-w-[42ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
                            {t('sectionBody')}
                        </p>
                    </div>

                    <div className="mt-1 flex flex-wrap justify-center gap-2">
                        <AdminButton variant="solid" onClick={() => unstable_retry()}>
                            <RotateCw aria-hidden />
                            {tc('retry')}
                        </AdminButton>
                        <AdminButton variant="outline" render={<Link href={DASHBOARD_ROOT} />}>
                            <ArrowLeft aria-hidden />
                            {t('backToDashboard')}
                        </AdminButton>
                    </div>

                    {/* Only shown when it exists — a "Reference: undefined" is worse than silence.
                        This hash is the only thread connecting what the reader saw to the server
                        log that explains it, so it is selectable text, not a tooltip. */}
                    {error.digest && (
                        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                            {t('reference')}{' '}
                            <code className="tabular rounded-[var(--radius-xs)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 text-[var(--color-text-primary)]">
                                {error.digest}
                            </code>
                        </p>
                    )}
                </div>
            </Panel>
        </div>
    );
}
