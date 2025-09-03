'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-iame-blue"></div>
  </div>
);

const UnauthorizedMessage = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">
        Acceso No Autorizado
      </h1>
      <p className="text-gray-600 mb-6">
        No tienes permisos para acceder a esta página.
      </p>
      <button
        onClick={() => window.location.href = '/'}
        className="bg-iame-blue text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Volver al Inicio
      </button>
    </div>
  </div>
);

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAdmin = false 
}) => {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!loading && !user && !redirecting) {
      setRedirecting(true);
      router.push('/admin/login');
    }
  }, [user, loading, router, redirecting]);

  // Show loading spinner while checking authentication or redirecting
  if (loading || redirecting) {
    return <LoadingSpinner />;
  }

  // Redirect to login if not authenticated
  if (!user) {
    return null; // Will redirect in useEffect
  }

  // Check admin permissions if required
  if (requireAdmin && !isAdmin) {
    return <UnauthorizedMessage />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;