import { NextRequest } from 'next/server';
import { tracksService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['GET']);

    const { id } = await params;
    const track = await tracksService.getById(id);

    if (!track) {
      return createErrorResponse(
        'Track not found',
        HTTP_STATUS.NOT_FOUND,
        'TRACK_NOT_FOUND'
      );
    }

    return createSuccessResponse(track);
  } catch (error) {
    return handleApiError(error);
  }
}