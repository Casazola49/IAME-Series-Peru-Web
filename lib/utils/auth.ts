/**
 * Utility functions for authentication token management
 */

/**
 * Get auth token from cookies
 */
export const getAuthToken = (): string | null => {
  if (typeof document === 'undefined') return null;
  
  const cookies = document.cookie.split(';');
  const authCookie = cookies.find(cookie => 
    cookie.trim().startsWith('auth-token=')
  );
  
  return authCookie ? authCookie.split('=')[1] : null;
};

/**
 * Set auth token in cookies
 */
export const setAuthToken = (token: string): void => {
  if (typeof document === 'undefined') return;
  
  document.cookie = `auth-token=${token}; path=/; max-age=3600; secure; samesite=strict`;
};

/**
 * Clear auth token from cookies
 */
export const clearAuthToken = (): void => {
  if (typeof document === 'undefined') return;
  
  document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
};

/**
 * Verify token with server
 */
export const verifyAuthToken = async (token: string): Promise<boolean> => {
  try {
    const response = await fetch('/api/auth/verify', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    return response.ok;
  } catch (error) {
    console.error('Token verification error:', error);
    return false;
  }
};

/**
 * Check if user has admin permissions
 */
export const checkAdminPermissions = async (token: string): Promise<boolean> => {
  try {
    const response = await fetch('/api/auth/verify', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) return false;

    const data = await response.json();
    return data.isAdmin === true;
  } catch (error) {
    console.error('Admin permission check error:', error);
    return false;
  }
};