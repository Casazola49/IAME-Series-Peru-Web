import { NextRequest } from 'next/server';
import { newsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateNewsUpdate } from '@/lib/utils/validation';
import { NewsArticle } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const { id } = await params;
    const article = await newsService.getById(id);

    if (!article) {
      return createErrorResponse(
        'Article not found',
        HTTP_STATUS.NOT_FOUND,
        'ARTICLE_NOT_FOUND'
      );
    }

    return createSuccessResponse(article);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['PUT']);
    await requireAdminAuth(request);

    const { id } = await params;
    const body = await parseRequestBody<Partial<Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>>>(request);
    const validatedData = validateNewsUpdate(body);

    // Check if article exists
    const existingArticle = await newsService.getById(id);
    if (!existingArticle) {
      return createErrorResponse(
        'Article not found',
        HTTP_STATUS.NOT_FOUND,
        'ARTICLE_NOT_FOUND'
      );
    }

    await newsService.update(id, validatedData);
    const updatedArticle = await newsService.getById(id);

    return createSuccessResponse(
      updatedArticle,
      'Article updated successfully'
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['DELETE']);
    await requireAdminAuth(request);

    const { id } = await params;

    // Check if article exists
    const existingArticle = await newsService.getById(id);
    if (!existingArticle) {
      return createErrorResponse(
        'Article not found',
        HTTP_STATUS.NOT_FOUND,
        'ARTICLE_NOT_FOUND'
      );
    }

    await newsService.delete(id);

    return createSuccessResponse(
      null,
      'Article deleted successfully'
    );
  } catch (error) {
    return handleApiError(error);
  }
}