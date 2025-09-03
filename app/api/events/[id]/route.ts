import { NextRequest } from 'next/server';
import { eventsService } from '@/lib/firebase/services';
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
    const event = await eventsService.getById(id);

    if (!event) {
      return createErrorResponse(
        'Event not found',
        HTTP_STATUS.NOT_FOUND,
        'EVENT_NOT_FOUND'
      );
    }

    return createSuccessResponse(event);
  } catch (error) {
    return handleApiError(error);
  }
}