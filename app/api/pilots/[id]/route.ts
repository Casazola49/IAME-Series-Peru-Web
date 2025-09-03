import { NextRequest } from 'next/server';
import { pilotsService } from '@/lib/firebase/services';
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
    const pilot = await pilotsService.getById(id);

    if (!pilot) {
      return createErrorResponse(
        'Pilot not found',
        HTTP_STATUS.NOT_FOUND,
        'PILOT_NOT_FOUND'
      );
    }

    return createSuccessResponse(pilot);
  } catch (error) {
    return handleApiError(error);
  }
}