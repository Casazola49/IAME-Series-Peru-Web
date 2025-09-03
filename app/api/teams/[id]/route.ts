import { NextRequest } from 'next/server';
import { teamsService } from '@/lib/firebase/services';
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
    const team = await teamsService.getById(id);

    if (!team) {
      return createErrorResponse(
        'Team not found',
        HTTP_STATUS.NOT_FOUND,
        'TEAM_NOT_FOUND'
      );
    }

    return createSuccessResponse(team);
  } catch (error) {
    return handleApiError(error);
  }
}