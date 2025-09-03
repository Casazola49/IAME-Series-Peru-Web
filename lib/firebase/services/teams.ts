import { orderBy, where, QueryConstraint } from 'firebase/firestore';
import { FirestoreService, COLLECTIONS } from '../firestore';
import { Team } from '../../types';

class TeamsService extends FirestoreService<Team> {
  constructor() {
    super(COLLECTIONS.TEAMS);
  }

  // Get all active teams ordered by name
  async getActiveTeams(): Promise<Team[]> {
    return this.getAll([
      where('status', '==', 'active'),
      orderBy('name', 'asc')
    ]);
  }

  // Get all teams (including inactive) ordered by name
  async getAllTeams(): Promise<Team[]> {
    return this.getAll([orderBy('name', 'asc')]);
  }

  // Get teams by origin/location
  async getTeamsByOrigin(origin: string): Promise<Team[]> {
    return this.getAll([
      where('origin', '==', origin),
      where('status', '==', 'active'),
      orderBy('name', 'asc')
    ]);
  }

  // Search teams by name (client-side filtering)
  async searchTeams(searchTerm: string): Promise<Team[]> {
    const allTeams = await this.getActiveTeams();
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    return allTeams.filter(team =>
      team.name.toLowerCase().includes(lowerSearchTerm) ||
      team.origin.toLowerCase().includes(lowerSearchTerm)
    );
  }

  // Get teams with websites
  async getTeamsWithWebsites(): Promise<Team[]> {
    const allTeams = await this.getActiveTeams();
    return allTeams.filter(team => team.website);
  }

  // Get unique origins for filtering
  async getUniqueOrigins(): Promise<string[]> {
    const allTeams = await this.getActiveTeams();
    const origins = allTeams.map(team => team.origin);
    return [...new Set(origins)].sort();
  }
}

export const teamsService = new TeamsService();