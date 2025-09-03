import { NextRequest } from 'next/server';
import { eventsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  getQueryParam,
} from '@/lib/utils/api-helpers';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);

    const status = getQueryParam(request, 'status');
    const trackId = getQueryParam(request, 'trackId');
    const limit = getQueryParam(request, 'limit');

    // Mock data for testing
    const mockEvents = [
      {
        id: '1',
        name: 'Gran Premio de Apertura 2024',
        date: new Date('2024-03-15T10:00:00'),
        trackId: 'track1',
        status: 'past' as const,
        description: 'Primera carrera de la temporada 2024',
        images: ['/images/events/event1.jpg'],
        results: [
          { position: 1, pilotId: 'pilot1', teamId: 'team1', time: '1:23.456', points: 25 },
          { position: 2, pilotId: 'pilot2', teamId: 'team2', time: '1:23.789', points: 18 },
          { position: 3, pilotId: 'pilot3', teamId: 'team1', time: '1:24.123', points: 15 },
        ]
      },
      {
        id: '2',
        name: 'Carrera Nocturna Lima',
        date: new Date('2024-04-20T19:00:00'),
        trackId: 'track2',
        status: 'past' as const,
        description: 'Emocionante carrera bajo las luces de Lima',
        images: ['/images/events/event2.jpg'],
        results: [
          { position: 1, pilotId: 'pilot2', teamId: 'team2', time: '1:22.987', points: 25 },
          { position: 2, pilotId: 'pilot1', teamId: 'team1', time: '1:23.234', points: 18 },
          { position: 3, pilotId: 'pilot4', teamId: 'team3', time: '1:23.567', points: 15 },
        ]
      },
      {
        id: '3',
        name: 'Copa Verano Arequipa',
        date: new Date('2024-05-25T14:00:00'),
        trackId: 'track3',
        status: 'past' as const,
        description: 'Competencia en el circuito de Arequipa',
        images: ['/images/events/event3.jpg'],
        results: []
      },
      {
        id: '4',
        name: 'Gran Premio Nacional',
        date: new Date('2024-06-30T11:00:00'),
        trackId: 'track1',
        status: 'past' as const,
        description: 'El evento más importante del año',
        images: ['/images/events/event4.jpg'],
        results: [
          { position: 1, pilotId: 'pilot3', teamId: 'team1', time: '1:21.456', points: 25 },
          { position: 2, pilotId: 'pilot1', teamId: 'team1', time: '1:21.789', points: 18 },
          { position: 3, pilotId: 'pilot2', teamId: 'team2', time: '1:22.123', points: 15 },
        ]
      },
      {
        id: '5',
        name: 'Carrera de Clausura',
        date: new Date('2025-03-15T10:00:00'),
        trackId: 'track2',
        status: 'confirmed' as const,
        description: 'Última carrera de la temporada 2025',
        images: ['/images/events/event5.jpg'],
      },
      {
        id: '6',
        name: 'Copa Primavera',
        date: new Date('2025-04-20T14:00:00'),
        trackId: 'track3',
        status: 'future' as const,
        description: 'Nueva temporada, nuevos desafíos',
        images: ['/images/events/event6.jpg'],
      },
      {
        id: '7',
        name: 'Carrera Especial',
        date: new Date('2025-05-25T16:00:00'),
        trackId: 'track1',
        status: 'tbc' as const,
        description: 'Evento especial por confirmar',
        images: ['/images/events/event7.jpg'],
      },
    ];

    let events = mockEvents;

    if (status === 'past') {
      events = mockEvents.filter(e => e.status === 'past');
    } else if (status === 'future') {
      events = mockEvents.filter(e => ['future', 'confirmed', 'tbc'].includes(e.status));
    } else if (trackId) {
      events = mockEvents.filter(e => e.trackId === trackId);
    } else if (limit) {
      const now = new Date();
      events = mockEvents
        .filter(e => new Date(e.date) >= now)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, parseInt(limit));
    }

    return createSuccessResponse(events);
  } catch (error) {
    return handleApiError(error);
  }
}