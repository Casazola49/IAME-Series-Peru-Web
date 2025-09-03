import { NextRequest } from 'next/server';
import { eventsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  createErrorResponse,
  handleApiError,
  validateMethod,
  parseRequestBody,
  HTTP_STATUS,
} from '@/lib/utils/api-helpers';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { validateEventUpdate } from '@/lib/utils/validation';
import { Event } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['GET']);
    await requireAdminAuth(request);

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

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['PUT']);
    await requireAdminAuth(request);

    const { id } = await params;
    const body = await parseRequestBody<Partial<Omit<Event, 'id'>>>(request);
    const validatedData = validateEventUpdate(body);

    // Check if event exists
    const existingEvent = await eventsService.getById(id);
    if (!existingEvent) {
      return createErrorResponse(
        'Event not found',
        HTTP_STATUS.NOT_FOUND,
        'EVENT_NOT_FOUND'
      );
    }

    await eventsService.update(id, validatedData);
    const updatedEvent = await eventsService.getById(id);

    return createSuccessResponse(
      updatedEvent,
      'Event updated successfully'
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    validateMethod(request, ['DELETE']);
    await requireAdminAuth(request);

    const { id } = await params;

    // Check if event exists
    const existingEvent = await eventsService.getById(id);
    if (!existingEvent) {
      return createErrorResponse(
        'Event not found',
        HTTP_STATUS.NOT_FOUND,
        'EVENT_NOT_FOUND'
      );
    }

    await eventsService.delete(id);

    return createSuccessResponse(
      null,
      'Event deleted successfully'
    );
  } catch (error) {
    return handleApiError(error);
  }
}