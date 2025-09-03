import { NextRequest } from 'next/server';
import { pilotsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validatePilotUpdate } from '@/lib/utils/validation';
import { Pilot } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const { id } = await params;
    const pilot = await pilotsService.getById(id);

    if (!pilot) {
      return createErrorResponse('Pilot not found', HTTP_STATUS.NOT_FOUND, 'PILOT_NOT_FOUND');
    }

    return createSuccessResponse(pilot);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['PUT']);
    await requireAdminAuth(request);

    const { id } = await params;
    const body = await parseRequestBody<Partial<Omit<Pilot, 'id'>>>(request);
    const validatedData = validatePilotUpdate(body);

    const existingPilot = await pilotsService.getById(id);
    if (!existingPilot) {
      return createErrorResponse('Pilot not found', HTTP_STATUS.NOT_FOUND, 'PILOT_NOT_FOUND');
    }

    await pilotsService.update(id, validatedData);
    const updatedPilot = await pilotsService.getById(id);

    return createSuccessResponse(updatedPilot, 'Pilot updated successfully');
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['DELETE']);
    await requireAdminAuth(request);

    const { id } = await params;

    const existingPilot = await pilotsService.getById(id);
    if (!existingPilot) {
      return createErrorResponse('Pilot not found', HTTP_STATUS.NOT_FOUND, 'PILOT_NOT_FOUND');
    }

    await pilotsService.delete(id);
    return createSuccessResponse(null, 'Pilot deleted successfully');
  } catch (error) {
    return handleApiError(error);
  }
}