import { NextRequest } from 'next/server';
import { newsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateNews } from '@/lib/utils/validation';
import { NewsArticle } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const news = await newsService.getAllNewsAdmin();
    return createSuccessResponse(news);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    validateMethod(request, ['POST']);
    await requireAdminAuth(request);

    const body = await parseRequestBody<Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>>(request);
    const validatedData = validateNews(body);

    // Add timestamp fields that will be set by the service
    const dataForCreation = {
      ...validatedData,
      createdAt: new Date(), // This will be overridden by the service
      updatedAt: new Date(), // This will be overridden by the service
    } as Omit<NewsArticle, 'id'>;
    
    const articleId = await newsService.create(dataForCreation);
    const createdArticle = await newsService.getById(articleId);

    return createSuccessResponse(
      createdArticle,
      'News article created successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleApiError(error);
  }
}