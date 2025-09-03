import { NextRequest } from 'next/server';
import { pilotsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validatePilot } from '@/lib/utils/validation';
import { Pilot } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const pilots = await pilotsService.getAllPilots();
    return createSuccessResponse(pilots);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    validateMethod(request, ['POST']);
    await requireAdminAuth(request);

    const body = await parseRequestBody<Omit<Pilot, 'id'>>(request);
    const validatedData = validatePilot(body);

    const pilotId = await pilotsService.create(validatedData);
    const createdPilot = await pilotsService.getById(pilotId);

    return createSuccessResponse(
      createdPilot,
      'Pilot created successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleApiError(error);
  }
}