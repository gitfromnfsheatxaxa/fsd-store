import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductsGrid, ProductsGridSkeleton } from '@/src/widgets/products-grid';

export const metadata: Metadata = { title: 'Products' };

/**
 * The products page (TZ: «Страница товаров»).
 *
 * Thin by the rule in ARCHITECTURE.md — the FSD pages layer lives in `app/`, and composes
 * widgets without fetching or deriving anything itself.
 *
 * The `<Suspense>` boundary is not optional: the grid reads its filters from the URL through
 * `useSearchParams`, which opts everything beneath it into client rendering, and Next 16 fails
 * the build on an unguarded read in a prerendered route. The fallback carries the panel's whole
 * shape so the first paint and the hydrated page occupy the same box.
 *
 * The heading is the topbar's, not this page's: it derives the title from the route so a page
 * can never disagree with the nav item highlighted beside it.
 */
export default function ProductsPage() {
    return (
        <Suspense fallback={<ProductsGridSkeleton />}>
            <ProductsGrid />
        </Suspense>
    );
}
