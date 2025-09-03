'use client';

import React from 'react';
import { AuthProvider } from '@/lib/contexts/AuthContext';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}