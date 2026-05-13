import { Suspense } from 'react';
import ShopPageClient from '@/src/app/(customer)/shop/page';

export default function ShopPage() {
    return (
        <Suspense fallback={null}>
            <ShopPageClient />
        </Suspense>
    );
}
