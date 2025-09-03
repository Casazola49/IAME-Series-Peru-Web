'use client';

import React from 'react';
import { useAuth } from '@/lib/hooks/useAuth';

interface AuthStatusProps {
  showDetails?: boolean;
  className?: string;
}

const AuthStatus: React.FC<AuthStatusProps> = ({ 
  showDetails = false, 
  className = '' 
}) => {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className="animate-pulse flex space-x-2">
          <div className="rounded-full bg-gray-300 h-3 w-3"></div>
          <div className="h-3 bg-gray-300 rounded w-20"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
        <span className="text-sm text-gray-600">No autenticado</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className={`w-3 h-3 rounded-full ${isAdmin ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
      <div className="flex flex-col">
        <span className="text-sm font-medium text-gray-900">
          {user.displayName || user.email}
        </span>
        {showDetails && (
          <span className="text-xs text-gray-500">
            {isAdmin ? 'Administrador' : 'Usuario'}
          </span>
        )}
      </div>
    </div>
  );
};

export default AuthStatus;