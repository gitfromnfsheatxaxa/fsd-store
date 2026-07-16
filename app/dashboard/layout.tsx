import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DashboardProviders } from '@/src/app/dashboard/providers';
import { CommandPalette } from '@/src/features/command-palette';
import { DashboardSidebar, DashboardTopbar } from '@/src/widgets/dashboard-shell';

export const metadata: Metadata = {
    title: { default: 'Dashboard', template: '%s · NovaStore Admin' },
    description: 'NovaStore admin panel — users, products, orders and analytics.',
    robots: { index: false, follow: false },
};

/**
 * The admin shell.
 *
 * A Server Component: it owns no state, so it ships no JavaScript of its own — the client
 * boundary starts at `DashboardProviders` and the interactive widgets beneath it, not here.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <DashboardProviders>
            {/* The first thing a keyboard reaches on every page: the sidebar is ~10 links, and
                without this a keyboard user tabs through all of them on every navigation before
                reaching the table they came for. Visible only once focused. */}
            <a
                href="#dashboard-content"
                className="sr-only z-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-[var(--radius-sm)] focus:bg-[var(--color-primary)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--color-bg-card)]"
            >
                Skip to content
            </a>

            <div className="min-h-dvh bg-[var(--color-bg)]">
                <DashboardSidebar />

                <div className="lg:pl-60">
                    <DashboardTopbar />

                    <main id="dashboard-content" tabIndex={-1} className="px-4 py-6 md:px-6 md:py-8">
                        {children}
                    </main>
                </div>
            </div>

            <CommandPalette />
        </DashboardProviders>
    );
}
