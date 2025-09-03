import { NextRequest } from 'next/server';
import { tracksService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateTrackUpdate } from '@/lib/utils/validation';
import { Track } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const { id } = await params;
    const track = await tracksService.getById(id);

    if (!track) {
      return createErrorResponse('Track not found', HTTP_STATUS.NOT_FOUND, 'TRACK_NOT_FOUND');
    }

    return createSuccessResponse(track);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['PUT']);
    await requireAdminAuth(request);

    const { id } = await params;
    const body = await parseRequestBody<Partial<Omit<Track, 'id'>>>(request);
    const validatedData = validateTrackUpdate(body);

    const existingTrack = await tracksService.getById(id);
    if (!existingTrack) {
      return createErrorResponse('Track not found', HTTP_STATUS.NOT_FOUND, 'TRACK_NOT_FOUND');
    }

    await tracksService.update(id, validatedData);
    const updatedTrack = await tracksService.getById(id);

    return createSuccessResponse(updatedTrack, 'Track updated successfully');
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    validateMethod(request, ['DELETE']);
    await requireAdminAuth(request);

    const { id } = await params;

    const existingTrack = await tracksService.getById(id);
    if (!existingTrack) {
      return createErrorResponse('Track not found', HTTP_STATUS.NOT_FOUND, 'TRACK_NOT_FOUND');
    }

    await tracksService.delete(id);
    return createSuccessResponse(null, 'Track deleted successfully');
  } catch (error) {
    return handleApiError(error);
  }
}