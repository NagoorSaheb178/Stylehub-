import HeroSection from '@/components/HeroSection';
import ProductCarousel from '@/components/ProductCarousel';
import ProductGrid from '@/components/ProductGrid';

export default function Index() {
  return (
    <main className="min-h-screen">
      {/* Hero Section with Parallax */}
      <HeroSection />

      {/* Featured Products Carousel */}
      <ProductCarousel />

      {/* Popular Products Grid */}
      <ProductGrid />
    </main>
  );
}
