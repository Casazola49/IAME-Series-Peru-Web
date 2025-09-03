'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthUser, onAuthStateChange, isAdminUser } from '@/lib/firebase/auth';
import { auth } from '@/lib/firebase/config';

interface AuthContextType {
  user: AuthUser | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      if (user) {
        try {
          // Refresh token periodically
          const idToken = await auth.currentUser?.getIdToken(true);
          if (idToken) {
            const { setAuthToken } = await import('@/lib/utils/auth');
            setAuthToken(idToken);
          }
        } catch (error) {
          console.error('Token refresh error:', error);
        }
      }
      
      setUser(user);
      setLoading(false);
    });

    // Set up token refresh interval (every 50 minutes)
    const tokenRefreshInterval = setInterval(async () => {
      if (auth.currentUser) {
        try {
          const idToken = await auth.currentUser.getIdToken(true);
          const { setAuthToken } = await import('@/lib/utils/auth');
          setAuthToken(idToken);
        } catch (error) {
          console.error('Token refresh error:', error);
        }
      }
    }, 50 * 60 * 1000); // 50 minutes

    return () => {
      unsubscribe();
      clearInterval(tokenRefreshInterval);
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { signInWithEmail } = await import('@/lib/firebase/auth');
      const user = await signInWithEmail(email, password);
      setUser(user);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      const { signOutUser } = await import('@/lib/firebase/auth');
      await signOutUser();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isAdmin: isAdminUser(user),
    loading,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};