import { NextRequest } from 'next/server';
import { teamsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateTeam } from '@/lib/utils/validation';
import { Team } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const teams = await teamsService.getAllTeams();
    return createSuccessResponse(teams);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    validateMethod(request, ['POST']);
    await requireAdminAuth(request);

    const body = await parseRequestBody<Omit<Team, 'id'>>(request);
    const validatedData = validateTeam(body);

    const teamId = await teamsService.create(validatedData);
    const createdTeam = await teamsService.getById(teamId);

    return createSuccessResponse(
      createdTeam,
      'Team created successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleApiError(error);
  }
}