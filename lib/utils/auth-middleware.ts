import { NextRequest } from 'next/server';
import { auth } from '../firebase/config';
import { ApiError, HTTP_STATUS } from './api-helpers';

// Server-side Firebase Admin SDK for token verification
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, cert } from 'firebase-admin/app';

// Initialize Firebase Admin SDK
if (getApps().length === 0) {
  const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  };

  initializeApp({
    credential: cert(serviceAccount),
    projectId: process.env.FIREBASE_PROJECT_ID,
  });
}

const adminAuth = getAuth();

export async function verifyAuthToken(request: NextRequest): Promise<string> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Missing or invalid authorization header',
      'UNAUTHORIZED'
    );
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    return decodedToken.uid;
  } catch (error) {
    console.error('Token verification failed:', error);
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Invalid or expired token',
      'INVALID_TOKEN'
    );
  }
}

// Check if user is admin (you can customize this logic)
export async function verifyAdminAccess(uid: string): Promise<void> {
  try {
    const userRecord = await adminAuth.getUser(uid);
    
    // Check if user has admin custom claims or is in admin list
    const customClaims = userRecord.customClaims;
    const isAdmin = customClaims?.admin === true;
    
    // You can also check against a list of admin emails
    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
    const isAdminEmail = adminEmails.includes(userRecord.email || '');
    
    if (!isAdmin && !isAdminEmail) {
      throw new ApiError(
        HTTP_STATUS.FORBIDDEN,
        'Admin access required',
        'ADMIN_ACCESS_REQUIRED'
      );
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    console.error('Admin verification failed:', error);
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      'Admin access verification failed',
      'ADMIN_VERIFICATION_FAILED'
    );
  }
}

// Combined auth and admin check
export async function requireAdminAuth(request: NextRequest): Promise<string> {
  const uid = await verifyAuthToken(request);
  await verifyAdminAccess(uid);
  return uid;
}