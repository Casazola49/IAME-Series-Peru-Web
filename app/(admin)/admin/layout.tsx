'use client';

import React from 'react';
import { AuthProvider } from '@/lib/contexts/AuthContext';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/components/admin/AdminLayout';
import { usePathname } from 'next/navigation';

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
}

export default function AdminLayoutWrapper({ children }: AdminLayoutWrapperProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  return (
    <AuthProvider>
      {isLoginPage ? (
        children
      ) : (
        <AdminGuard>
          <AdminLayout>
            {children}
          </AdminLayout>
        </AdminGuard>
      )}
    </AuthProvider>
  );
}