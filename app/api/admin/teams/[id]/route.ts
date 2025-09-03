import { NextRequest } from 'next/server';
import { teamsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateTeamUpdate } from '@/lib/utils/validation';
import { Team } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const { id } = await params;
    const team = await teamsService.getById(id);

    if (!team) {
      return createErrorResponse('Team not found', HTTP_STATUS.NOT_FOUND, 'TEAM_NOT_FOUND');
    }

    return createSuccessResponse(team);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['PUT']);
    await requireAdminAuth(request);

    const { id } = await params;
    const body = await parseRequestBody<Partial<Omit<Team, 'id'>>>(request);
    const validatedData = validateTeamUpdate(body);

    const existingTeam = await teamsService.getById(id);
    if (!existingTeam) {
      return createErrorResponse('Team not found', HTTP_STATUS.NOT_FOUND, 'TEAM_NOT_FOUND');
    }

    await teamsService.update(id, validatedData);
    const updatedTeam = await teamsService.getById(id);

    return createSuccessResponse(updatedTeam, 'Team updated successfully');
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['DELETE']);
    await requireAdminAuth(request);

    const { id } = await params;

    const existingTeam = await teamsService.getById(id);
    if (!existingTeam) {
      return createErrorResponse('Team not found', HTTP_STATUS.NOT_FOUND, 'TEAM_NOT_FOUND');
    }

    await teamsService.delete(id);
    return createSuccessResponse(null, 'Team deleted successfully');
  } catch (error) {
    return handleApiError(error);
  }
}