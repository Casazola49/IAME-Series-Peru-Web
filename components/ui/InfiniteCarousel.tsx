'use client';

import { useEffect, useRef, useState } from 'react';
import { Product } from '@/lib/types';
import ResponsiveImage from './ResponsiveImage';
import Button from './Button';

interface InfiniteCarouselProps {
  products: Product[];
  onProductClick?: (product: Product) => void;
}

interface ProductCarouselCardProps {
  product: Product;
  onClick?: (product: Product) => void;
}

function ProductCarouselCard({ product, onClick }: ProductCarouselCardProps) {
  return (
    <div 
      className="flex-shrink-0 w-80 bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition-transform hover:scale-105"
      onClick={() => onClick?.(product)}
    >
      <div className="relative h-48">
        <ResponsiveImage
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover"
        />
        {product.featured && (
          <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
            Destacado
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-blue-600">
            ${product.price.toLocaleString()}
          </span>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {product.category}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function InfiniteCarousel({ products, onProductClick }: InfiniteCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Duplicate products for infinite effect
  const duplicatedProducts = [...products, ...products, ...products];

  const checkScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scrollLeft = () => {
    if (scrollRef.current && !isScrolling) {
      setIsScrolling(true);
      scrollRef.current.scrollBy({
        left: -320, // Card width + gap
        behavior: 'smooth'
      });
      setTimeout(() => setIsScrolling(false), 300);
    }
  };

  const scrollRight = () => {
    if (scrollRef.current && !isScrolling) {
      setIsScrolling(true);
      scrollRef.current.scrollBy({
        left: 320, // Card width + gap
        behavior: 'smooth'
      });
      setTimeout(() => setIsScrolling(false), 300);
    }
  };

  // Auto-scroll functionality
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current && !isScrolling) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        
        if (scrollLeft >= scrollWidth - clientWidth - 1) {
          // Reset to beginning for infinite effect
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollRight();
        }
      }
    }, 4000); // Auto-scroll every 4 seconds

    return () => clearInterval(interval);
  }, [isScrolling]);

  useEffect(() => {
    const scrollElement = scrollRef.current;
    if (scrollElement) {
      scrollElement.addEventListener('scroll', checkScrollButtons);
      checkScrollButtons(); // Initial check
      
      return () => {
        scrollElement.removeEventListener('scroll', checkScrollButtons);
      };
    }
  }, []);

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No hay productos destacados disponibles</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Navigation Buttons */}
      <Button
        variant="outline"
        size="sm"
        className={`absolute left-2 top-1/2 transform -translate-y-1/2 z-10 rounded-full w-10 h-10 p-0 bg-white/90 backdrop-blur-sm ${
          !canScrollLeft ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white'
        }`}
        onClick={scrollLeft}
        disabled={!canScrollLeft || isScrolling}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </Button>

      <Button
        variant="outline"
        size="sm"
        className={`absolute right-2 top-1/2 transform -translate-y-1/2 z-10 rounded-full w-10 h-10 p-0 bg-white/90 backdrop-blur-sm ${
          !canScrollRight ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white'
        }`}
        onClick={scrollRight}
        disabled={!canScrollRight || isScrolling}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Button>

      {/* Carousel Container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {duplicatedProducts.map((product, index) => (
          <ProductCarouselCard
            key={`${product.id}-${index}`}
            product={product}
            onClick={onProductClick}
          />
        ))}
      </div>
    </div>
  );
}