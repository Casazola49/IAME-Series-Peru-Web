import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the request is for admin routes (excluding login page)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    // Check for authentication token in cookies
    const authToken = request.cookies.get('auth-token');
    
    // If no auth token and not on login page, redirect to login
    if (!authToken) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }
  
  // If user is authenticated and trying to access login page, redirect to admin dashboard
  if (pathname === '/admin/login') {
    const authToken = request.cookies.get('auth-token');
    if (authToken) {
      const adminUrl = new URL('/admin', request.url);
      return NextResponse.redirect(adminUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};