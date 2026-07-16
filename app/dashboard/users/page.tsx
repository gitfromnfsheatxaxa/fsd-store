import type { Metadata } from 'next';
import { Suspense } from 'react';
import { UsersTable, UsersTableSkeleton } from '@/src/widgets/users-table';

export const metadata: Metadata = {
    title: 'Users',
    description: 'Every registered NovaStore account, with search, filters and CSV export.',
};

/**
 * A Server Component holding one widget — the page layer stays thin by design
 * (see ARCHITECTURE.md), so no data fetching or business logic lands here.
 *
 * The Suspense boundary is not decoration: the table reads its state from `useSearchParams`,
 * which opts its subtree into client rendering, and Next 16 fails the build if that is
 * unguarded on a prerendered route. The heading is the topbar's — a second `<h1>` here would
 * announce the page twice.
 */
export default function UsersPage() {
    return (
        <Suspense fallback={<UsersTableSkeleton />}>
            <UsersTable />
        </Suspense>
    );
}
