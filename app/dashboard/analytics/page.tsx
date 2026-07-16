import type { Metadata } from 'next';
import { AnalyticsBoard } from '@/src/widgets/analytics-board';

export const metadata: Metadata = {
    title: 'Analytics',
    description: 'Revenue, orders, signups and product performance over the last twelve months.',
};

/**
 * The analytics route.
 *
 * Thin by contract (ARCHITECTURE.md): the FSD pages layer collapses into `app/`, so this file
 * composes a widget and owns no data, state or business logic. It stays a Server Component —
 * `AnalyticsBoard` opens the client boundary itself, and nothing here needs to cross it.
 */
export default function AnalyticsPage() {
    return <AnalyticsBoard />;
}
