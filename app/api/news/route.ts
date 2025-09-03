import { NextRequest } from 'next/server';
import { newsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  getQueryParam,
} from '@/lib/utils/api-helpers';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);

    const tag = getQueryParam(request, 'tag');
    const author = getQueryParam(request, 'author');
    const limit = getQueryParam(request, 'limit');

    let news;

    if (tag) {
      news = await newsService.getNewsByTag(tag);
    } else if (author) {
      news = await newsService.getNewsByAuthor(author);
    } else if (limit) {
      news = await newsService.getRecentNews(parseInt(limit));
    } else {
      news = await newsService.getPublishedNews();
    }

    return createSuccessResponse(news);
  } catch (error) {
    return handleApiError(error);
  }
}