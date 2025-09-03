import { NextRequest } from 'next/server';
import { teamsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  getQueryParam,
} from '@/lib/utils/api-helpers';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);

    const origin = getQueryParam(request, 'origin');
    const search = getQueryParam(request, 'search');
    const withWebsites = getQueryParam(request, 'withWebsites');
    const origins = getQueryParam(request, 'origins');

    let teams;

    if (origins === 'true') {
      const uniqueOrigins = await teamsService.getUniqueOrigins();
      return createSuccessResponse(uniqueOrigins);
    } else if (search) {
      teams = await teamsService.searchTeams(search);
    } else if (withWebsites === 'true') {
      teams = await teamsService.getTeamsWithWebsites();
    } else if (origin) {
      teams = await teamsService.getTeamsByOrigin(origin);
    } else {
      // Mock data for testing
      teams = [
        {
          id: 'team1',
          name: 'Racing Perú',
          logo: '/images/teams/racing-peru.jpg',
          origin: 'Lima',
          colorHex: '#FF0000',
          status: 'active' as const,
          description: 'Equipo líder en karting nacional',
          pilots: ['pilot1', 'pilot3'],
          website: 'https://racingperu.com'
        },
        {
          id: 'team2',
          name: 'Speed Demons',
          logo: '/images/teams/speed-demons.jpg',
          origin: 'Arequipa',
          colorHex: '#0000FF',
          status: 'active' as const,
          description: 'Equipo joven con gran potencial',
          pilots: ['pilot2'],
          website: 'https://speeddemons.pe'
        },
        {
          id: 'team3',
          name: 'Karting Elite',
          logo: '/images/teams/karting-elite.jpg',
          origin: 'Trujillo',
          colorHex: '#00FF00',
          status: 'active' as const,
          description: 'Equipo profesional del norte',
          pilots: ['pilot4'],
        }
      ];
    }

    return createSuccessResponse(teams);
  } catch (error) {
    return handleApiError(error);
  }
}