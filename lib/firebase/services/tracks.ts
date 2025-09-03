import { orderBy, where, QueryConstraint } from 'firebase/firestore';
import { FirestoreService, COLLECTIONS } from '../firestore';
import { Track } from '../../types';

class TracksService extends FirestoreService<Track> {
  constructor() {
    super(COLLECTIONS.TRACKS);
  }

  // Get all tracks ordered by name
  async getAllTracks(): Promise<Track[]> {
    return this.getAll([orderBy('name', 'asc')]);
  }

  // Get tracks by location
  async getTracksByLocation(location: string): Promise<Track[]> {
    return this.getAll([
      where('location', '==', location),
      orderBy('name', 'asc')
    ]);
  }

  // Get tracks with 3D models
  async getTracksWith3D(): Promise<Track[]> {
    return this.getAll([
      where('model3dUrl', '!=', null),
      orderBy('name', 'asc')
    ]);
  }

  // Search tracks by name or location (client-side filtering)
  async searchTracks(searchTerm: string): Promise<Track[]> {
    const allTracks = await this.getAllTracks();
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    return allTracks.filter(track =>
      track.name.toLowerCase().includes(lowerSearchTerm) ||
      track.location.toLowerCase().includes(lowerSearchTerm)
    );
  }

  // Get tracks with lap records
  async getTracksWithRecords(): Promise<Track[]> {
    const allTracks = await this.getAllTracks();
    return allTracks.filter(track => track.lapRecord);
  }

  // Get unique locations for filtering
  async getUniqueLocations(): Promise<string[]> {
    const allTracks = await this.getAllTracks();
    const locations = allTracks.map(track => track.location);
    return [...new Set(locations)].sort();
  }

  // Get tracks ordered by length
  async getTracksByLength(): Promise<Track[]> {
    return this.getAll([orderBy('length', 'desc')]);
  }
}

export const tracksService = new TracksService();