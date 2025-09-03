import { orderBy, where, QueryConstraint } from 'firebase/firestore';
import { FirestoreService, COLLECTIONS } from '../firestore';
import { Pilot } from '../../types';

class PilotsService extends FirestoreService<Pilot> {
  constructor() {
    super(COLLECTIONS.PILOTS);
  }

  // Get all active pilots ordered by number
  async getActivePilots(): Promise<Pilot[]> {
    return this.getAll([
      where('status', '==', 'active'),
      orderBy('number', 'asc')
    ]);
  }

  // Get all pilots (including inactive) ordered by number
  async getAllPilots(): Promise<Pilot[]> {
    return this.getAll([orderBy('number', 'asc')]);
  }

  // Get pilots by team
  async getPilotsByTeam(teamId: string): Promise<Pilot[]> {
    return this.getAll([
      where('teamId', '==', teamId),
      where('status', '==', 'active'),
      orderBy('number', 'asc')
    ]);
  }

  // Get pilot by number
  async getPilotByNumber(number: number): Promise<Pilot | null> {
    const pilots = await this.getAll([
      where('number', '==', number),
      where('status', '==', 'active')
    ]);
    
    return pilots.length > 0 ? pilots[0] : null;
  }

  // Search pilots by name (client-side filtering)
  async searchPilots(searchTerm: string): Promise<Pilot[]> {
    const allPilots = await this.getActivePilots();
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    return allPilots.filter(pilot =>
      pilot.fullName.toLowerCase().includes(lowerSearchTerm) ||
      pilot.number.toString().includes(searchTerm)
    );
  }

  // Get pilots with achievements
  async getPilotsWithAchievements(): Promise<Pilot[]> {
    const allPilots = await this.getActivePilots();
    return allPilots.filter(pilot => pilot.achievements && pilot.achievements.length > 0);
  }
}

export const pilotsService = new PilotsService();