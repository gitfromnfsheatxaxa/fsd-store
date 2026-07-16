'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { DASHBOARD_ROOT } from '@/src/shared/config/navigation';
import { SidebarNav } from './SidebarNav';

/**
 * The desktop rail.
 *
 * Sits on `--color-bg-elevated` — a half-step lighter than the page — so the boundary reads as
 * a fold in the paper rather than a drop shadow. Hidden below `lg`, where the drawer in
 * `DashboardTopbar` takes over.
 */
export function DashboardSidebar() {
    const t = useTranslations('nav');

    return (
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[var(--color-border)] bg-[var(--color-bg-elevated)] lg:flex">
            <div className="flex h-14 shrink-0 items-center border-b border-[var(--color-border)] px-5">
                <Link
                    href={DASHBOARD_ROOT}
                    className="group flex items-center gap-2 rounded-[var(--radius-xs)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-elevated)]"
                >
                    <span
                        aria-hidden
                        className="size-1.5 rounded-full bg-[var(--color-accent)] transition-transform duration-200 group-hover:scale-150"
                    />
                    <span className="heading-primary text-lg tracking-tight text-[var(--color-primary)]">
                        NovaStore
                    </span>
                    <span className="eyebrow ml-0.5 text-[0.55rem] tracking-[0.18em]">Admin</span>
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-5">
                <SidebarNav />
            </div>

            <div className="shrink-0 border-t border-[var(--color-border)] p-3">
                <Link
                    href="/"
                    className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:outline-none"
                >
                    {t('viewStorefront')}
                    <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
            </div>
        </aside>
    );
}
