import { NextRequest } from 'next/server';
import { tracksService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateTrack } from '@/lib/utils/validation';
import { Track } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const tracks = await tracksService.getAllTracks();
    return createSuccessResponse(tracks);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    validateMethod(request, ['POST']);
    await requireAdminAuth(request);

    const body = await parseRequestBody<Omit<Track, 'id'>>(request);
    const validatedData = validateTrack(body);

    const trackId = await tracksService.create(validatedData);
    const createdTrack = await tracksService.getById(trackId);

    return createSuccessResponse(
      createdTrack,
      'Track created successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleApiError(error);
  }
}