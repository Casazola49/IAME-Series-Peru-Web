import { NextRequest } from 'next/server';
import { newsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
} from '@/lib/utils/api-helpers';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    validateMethod(request, ['GET']);

    const { slug } = await params;

    if (!slug) {
      return createErrorResponse('Slug is required', 400);
    }

    const article = await newsService.getBySlug(slug);

    if (!article) {
      return createErrorResponse('Article not found', 404);
    }

    return createSuccessResponse(article);
  } catch (error) {
    return handleApiError(error);
  }
}