import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrdersTable, OrdersTableSkeleton } from '@/src/widgets/orders-table';

export const metadata: Metadata = {
    title: 'Orders',
};

/**
 * A Server Component that composes one widget — per ARCHITECTURE.md the `app/` layer stays thin:
 * no data fetching, no business logic.
 *
 * The `<Suspense>` boundary is not optional decoration: the widget reads `useSearchParams` (the
 * table's whole state lives in the URL), which opts its subtree into client rendering, and Next
 * 16 fails the build if that is unguarded on a prerendered route.
 */
export default function OrdersPage() {
    return (
        <Suspense fallback={<OrdersTableSkeleton />}>
            <OrdersTable />
        </Suspense>
    );
}
