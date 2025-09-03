'use client';

import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { cn } from '../../lib/utils';

export interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  headerVariant?: 'default' | 'transparent' | 'minimal';
  showFooter?: boolean;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  className,
  headerVariant = 'default',
  showFooter = true,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header variant={headerVariant} />
      
      <main className={cn('flex-1', className)}>
        {children}
      </main>
      
      {showFooter && <Footer />}
    </div>
  );
};

export default Layout;