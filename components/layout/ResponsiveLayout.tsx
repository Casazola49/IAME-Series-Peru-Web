'use client';

import React, { ReactNode } from 'react';
import { useIsMobile, useIsTablet, useViewportSize } from '@/lib/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import Header from './Header';
import Footer from './Footer';
import MobileNavigation from './MobileNavigation';

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
  showHeader?: boolean;
  showFooter?: boolean;
  showMobileNav?: boolean;
  headerVariant?: 'default' | 'transparent' | 'minimal';
}

export default function ResponsiveLayout({
  children,
  className,
  showHeader = true,
  showFooter = true,
  showMobileNav = true,
  headerVariant = 'default'
}: ResponsiveLayoutProps) {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const { width, height } = useViewportSize();

  // Calculate responsive container classes
  const getContainerClasses = () => {
    const baseClasses = 'min-h-screen flex flex-col';
    
    if (isMobile) {
      return cn(baseClasses, 'px-4 sm:px-6');
    } else if (isTablet) {
      return cn(baseClasses, 'px-6 lg:px-8');
    } else {
      return cn(baseClasses, 'px-8');
    }
  };

  // Calculate main content classes
  const getMainClasses = () => {
    const baseClasses = 'flex-1 w-full';
    
    if (isMobile) {
      return cn(baseClasses, 'pt-16'); // Account for mobile nav
    }
    
    return baseClasses;
  };

  return (
    <div className={cn(getContainerClasses(), className)}>
      {/* Desktop/Tablet Header */}
      {showHeader && !isMobile && (
        <Header variant={headerVariant} />
      )}

      {/* Mobile Navigation */}
      {showMobileNav && isMobile && (
        <MobileNavigation />
      )}

      {/* Main Content */}
      <main className={getMainClasses()}>
        {children}
      </main>

      {/* Footer */}
      {showFooter && (
        <Footer />
      )}

      {/* Mobile-specific viewport meta adjustments */}
      {isMobile && (
        <style jsx global>{`
          @media (max-width: 768px) {
            html {
              -webkit-text-size-adjust: 100%;
              -ms-text-size-adjust: 100%;
            }
            
            body {
              -webkit-font-smoothing: antialiased;
              -moz-osx-font-smoothing: grayscale;
            }
            
            /* Prevent zoom on input focus */
            input[type="text"],
            input[type="email"],
            input[type="tel"],
            input[type="password"],
            textarea,
            select {
              font-size: 16px !important;
            }
            
            /* Improve touch targets */
            button,
            a,
            input,
            textarea,
            select {
              min-height: 44px;
              min-width: 44px;
            }
            
            /* Optimize scrolling */
            * {
              -webkit-overflow-scrolling: touch;
            }
          }
          
          @media (max-width: 768px) and (orientation: landscape) {
            /* Landscape mobile optimizations */
            .mobile-landscape-adjust {
              height: 100vh;
              height: 100dvh; /* Dynamic viewport height */
            }
          }
        `}</style>
      )}
    </div>
  );
}

// Responsive grid component
interface ResponsiveGridProps {
  children: ReactNode;
  className?: string;
  cols?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
}

export function ResponsiveGrid({
  children,
  className,
  cols = { xs: 1, sm: 2, md: 3, lg: 4, xl: 5 },
  gap = { xs: 4, sm: 4, md: 6, lg: 6, xl: 8 }
}: ResponsiveGridProps) {
  const gridClasses = cn(
    'grid',
    // Columns
    cols.xs && `grid-cols-${cols.xs}`,
    cols.sm && `sm:grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
    // Gaps
    gap.xs && `gap-${gap.xs}`,
    gap.sm && `sm:gap-${gap.sm}`,
    gap.md && `md:gap-${gap.md}`,
    gap.lg && `lg:gap-${gap.lg}`,
    gap.xl && `xl:gap-${gap.xl}`,
    className
  );

  return (
    <div className={gridClasses}>
      {children}
    </div>
  );
}

// Responsive container component
interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: boolean;
}

export function ResponsiveContainer({
  children,
  className,
  size = 'xl',
  padding = true
}: ResponsiveContainerProps) {
  const containerClasses = cn(
    'mx-auto w-full',
    // Max widths
    size === 'sm' && 'max-w-2xl',
    size === 'md' && 'max-w-4xl',
    size === 'lg' && 'max-w-6xl',
    size === 'xl' && 'max-w-7xl',
    size === 'full' && 'max-w-full',
    // Padding
    padding && 'px-4 sm:px-6 lg:px-8',
    className
  );

  return (
    <div className={containerClasses}>
      {children}
    </div>
  );
}

// Responsive text component
interface ResponsiveTextProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
  className?: string;
  responsive?: boolean;
}

export function ResponsiveText({
  children,
  as: Component = 'p',
  size = 'base',
  className,
  responsive = true
}: ResponsiveTextProps) {
  const textClasses = cn(
    // Base size
    size === 'xs' && 'text-xs',
    size === 'sm' && 'text-sm',
    size === 'base' && 'text-base',
    size === 'lg' && 'text-lg',
    size === 'xl' && 'text-xl',
    size === '2xl' && 'text-2xl',
    size === '3xl' && 'text-3xl',
    size === '4xl' && 'text-4xl',
    size === '5xl' && 'text-5xl',
    // Responsive adjustments
    responsive && size === '4xl' && 'text-2xl sm:text-3xl md:text-4xl',
    responsive && size === '5xl' && 'text-3xl sm:text-4xl md:text-5xl',
    responsive && size === '3xl' && 'text-xl sm:text-2xl md:text-3xl',
    className
  );

  return (
    <Component className={textClasses}>
      {children}
    </Component>
  );
}