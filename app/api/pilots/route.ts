import { NextRequest } from 'next/server';
import { pilotsService } from '@/lib/firebase/services';
import {
  createSuccessResponse,
  handleApiError,
  validateMethod,
  getQueryParam,
} from '@/lib/utils/api-helpers';

export async function GET(request: NextRequest) {
  try {
    validateMethod(request, ['GET']);

    const teamId = getQueryParam(request, 'teamId');
    const number = getQueryParam(request, 'number');
    const search = getQueryParam(request, 'search');
    const withAchievements = getQueryParam(request, 'withAchievements');

    let pilots;

    if (search) {
      pilots = await pilotsService.searchPilots(search);
    } else if (withAchievements === 'true') {
      pilots = await pilotsService.getPilotsWithAchievements();
    } else if (teamId) {
      pilots = await pilotsService.getPilotsByTeam(teamId);
    } else if (number) {
      const pilot = await pilotsService.getPilotByNumber(parseInt(number));
      pilots = pilot ? [pilot] : [];
    } else {
      // Mock data for testing
      pilots = [
        {
          id: 'pilot1',
          fullName: 'Carlos Mendoza',
          number: 7,
          photo: '/images/pilots/carlos.jpg',
          teamId: 'team1',
          status: 'active' as const,
          biography: 'Piloto experimentado con 5 años en karting',
          achievements: ['Campeón 2023', 'Subcampeón 2022'],
        },
        {
          id: 'pilot2',
          fullName: 'Ana García',
          number: 12,
          photo: '/images/pilots/ana.jpg',
          teamId: 'team2',
          status: 'active' as const,
          biography: 'Joven promesa del karting peruano',
          achievements: ['Rookie del Año 2023'],
        },
        {
          id: 'pilot3',
          fullName: 'Luis Rodríguez',
          number: 3,
          photo: '/images/pilots/luis.jpg',
          teamId: 'team1',
          status: 'active' as const,
          biography: 'Veterano con múltiples victorias',
          achievements: ['Campeón 2021', 'Campeón 2020'],
        },
        {
          id: 'pilot4',
          fullName: 'María Fernández',
          number: 18,
          photo: '/images/pilots/maria.jpg',
          teamId: 'team3',
          status: 'active' as const,
          biography: 'Especialista en carreras nocturnas',
          achievements: ['Mejor Tiempo 2023'],
        }
      ];
    }

    return createSuccessResponse(pilots);
  } catch (error) {
    return handleApiError(error);
  }
}