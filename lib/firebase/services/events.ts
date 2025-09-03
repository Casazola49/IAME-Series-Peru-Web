import { orderBy, where, limit, QueryConstraint } from 'firebase/firestore';
import { FirestoreService, COLLECTIONS } from '../firestore';
import { Event } from '../../types';

class EventsService extends FirestoreService<Event> {
  constructor() {
    super(COLLECTIONS.EVENTS);
  }

  // Get events ordered by date (newest first)
  async getAllEvents(): Promise<Event[]> {
    return this.getAll([orderBy('date', 'desc')]);
  }

  // Get past events
  async getPastEvents(): Promise<Event[]> {
    return this.getAll([
      where('status', '==', 'past'),
      orderBy('date', 'desc')
    ]);
  }

  // Get future events
  async getFutureEvents(): Promise<Event[]> {
    return this.getAll([
      where('status', 'in', ['future', 'confirmed', 'tbc']),
      orderBy('date', 'asc')
    ]);
  }

  // Get events by track
  async getEventsByTrack(trackId: string): Promise<Event[]> {
    return this.getAll([
      where('trackId', '==', trackId),
      orderBy('date', 'desc')
    ]);
  }

  // Get upcoming events (limited number)
  async getUpcomingEvents(limitCount: number = 3): Promise<Event[]> {
    const now = new Date();
    return this.getAll([
      where('date', '>=', now),
      orderBy('date', 'asc'),
      limit(limitCount)
    ]);
  }
}

export const eventsService = new EventsService();