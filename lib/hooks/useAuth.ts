'use client';

import { useAuth as useAuthContext } from '@/lib/contexts/AuthContext';

export const useAuth = () => {
  return useAuthContext();
};

export default useAuth;