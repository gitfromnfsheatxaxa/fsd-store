import { Navbar } from '@/src/features/navbar/ui/Navbar';
import { Footer } from '@/src/features/footer/ui/Footer';
import { Hero } from '@/src/app/(customer)/HomePage/sections/Hero/Hero';
import { FeaturedProducts } from '@/src/app/(customer)/HomePage/sections/FeaturedProducts/FeaturedProducts';

export default function HomePage() {
    return (
        <div className="min-h-screen overflow-x-hidden bg-[var(--color-bg)] pb-20 md:pb-0">
            <Navbar />
            <Hero />
            <FeaturedProducts />
            <Footer />
        </div>
    );
}
