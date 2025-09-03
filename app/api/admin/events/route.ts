import { NextRequest } from 'next/server';
import { eventsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateEvent } from '@/lib/utils/validation';
import { Event } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

    const events = await eventsService.getAllEvents();
    return createSuccessResponse(events);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    validateMethod(request, ['POST']);
    await requireAdminAuth(request);

    const body = await parseRequestBody<Omit<Event, 'id'>>(request);
    const validatedData = validateEvent(body);

    const eventId = await eventsService.create(validatedData);
    const createdEvent = await eventsService.getById(eventId);

    return createSuccessResponse(
      createdEvent,
      'Event created successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleApiError(error);
  }
}