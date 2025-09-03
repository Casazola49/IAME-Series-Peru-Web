import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { auth } from './config';
import { setAuthToken, clearAuthToken } from '@/lib/utils/auth';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

// Sign in with email and password
export const signInWithEmail = async (email: string, password: string): Promise<AuthUser> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get ID token for server-side authentication
    const idToken = await user.getIdToken();
    
    // Set auth cookie for middleware
    setAuthToken(idToken);
    
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    };
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
};

// Sign out
export const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
    
    // Clear auth cookie
    clearAuthToken();
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

// Auth state observer
export const onAuthStateChange = (callback: (user: AuthUser | null) => void) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      callback({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      });
    } else {
      callback(null);
    }
  });
};

// Check if user is admin (you can customize this logic)
export const isAdminUser = (user: AuthUser | null): boolean => {
  if (!user || !user.email) return false;
  
  // For now, check against environment variable
  const adminEmail = process.env.ADMIN_EMAIL;
  return user.email === adminEmail;
};

// Get current user
export const getCurrentUser = (): Promise<AuthUser | null> => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      if (user) {
        resolve({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        });
      } else {
        resolve(null);
      }
    });
  });
};