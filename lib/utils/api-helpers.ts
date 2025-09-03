import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { ApiResponse } from '../types';

// API Error types
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Common HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Success response helper
export function createSuccessResponse<T>(
  data: T,
  message?: string,
  status: number = HTTP_STATUS.OK
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      message,
    },
    { status }
  );
}

// Error response helper
export function createErrorResponse(
  message: string,
  status: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  code?: string
): NextResponse<ApiResponse<null>> {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(code && { code }),
    },
    { status }
  );
}

// Handle API errors
export function handleApiError(error: unknown): NextResponse<ApiResponse<null>> {
  console.error('API Error:', error);

  if (error instanceof ApiError) {
    return createErrorResponse(error.message, error.statusCode, error.code);
  }

  if (error instanceof ZodError) {
    const validationErrors = error.issues.map(err => 
      `${err.path.join('.')}: ${err.message}`
    ).join(', ');
    
    return createErrorResponse(
      `Validation error: ${validationErrors}`,
      HTTP_STATUS.BAD_REQUEST,
      'VALIDATION_ERROR'
    );
  }

  if (error instanceof Error) {
    // Firebase errors
    if (error.message.includes('permission-denied')) {
      return createErrorResponse(
        'Permission denied',
        HTTP_STATUS.FORBIDDEN,
        'PERMISSION_DENIED'
      );
    }

    if (error.message.includes('not-found')) {
      return createErrorResponse(
        'Resource not found',
        HTTP_STATUS.NOT_FOUND,
        'NOT_FOUND'
      );
    }

    return createErrorResponse(error.message);
  }

  return createErrorResponse('Internal server error');
}

// Method validation helper
export function validateMethod(
  request: NextRequest,
  allowedMethods: string[]
): void {
  if (!allowedMethods.includes(request.method)) {
    throw new ApiError(
      HTTP_STATUS.METHOD_NOT_ALLOWED,
      `Method ${request.method} not allowed`,
      'METHOD_NOT_ALLOWED'
    );
  }
}

// Request body parser
export async function parseRequestBody<T>(request: NextRequest): Promise<T> {
  try {
    const body = await request.json();
    return body as T;
  } catch (error) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Invalid JSON in request body',
      'INVALID_JSON'
    );
  }
}

// Query parameter helpers
export function getQueryParam(
  request: NextRequest,
  param: string
): string | null {
  const { searchParams } = new URL(request.url);
  return searchParams.get(param);
}

export function getRequiredQueryParam(
  request: NextRequest,
  param: string
): string {
  const value = getQueryParam(request, param);
  if (!value) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Missing required query parameter: ${param}`,
      'MISSING_PARAMETER'
    );
  }
  return value;
}

// Pagination helpers
export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export function getPaginationParams(request: NextRequest): PaginationParams {
  const page = Math.max(1, parseInt(getQueryParam(request, 'page') || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(getQueryParam(request, 'limit') || '10')));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

// Authentication helper (to be used with middleware)
export function requireAuth(request: NextRequest): void {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Missing or invalid authorization header',
      'UNAUTHORIZED'
    );
  }
}

// CORS headers helper
export function addCorsHeaders(response: NextResponse): NextResponse {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  return response;
}