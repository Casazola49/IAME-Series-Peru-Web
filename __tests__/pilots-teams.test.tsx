import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PilotsTeamsClient from '@/app/(public)/pilotos-y-equipos/PilotsTeamsClient';

// Mock fetch
global.fetch = jest.fn();

const mockPilots = [
  {
    id: 'pilot1',
    fullName: 'Carlos Mendoza',
    number: 7,
    photo: '/images/pilots/carlos.jpg',
    teamId: 'team1',
    status: 'active',
    biography: 'Piloto experimentado con 5 años en karting',
    achievements: ['Campeón 2023', 'Subcampeón 2022'],
  },
  {
    id: 'pilot2',
    fullName: 'Ana García',
    number: 12,
    photo: '/images/pilots/ana.jpg',
    teamId: 'team2',
    status: 'active',
    biography: 'Joven promesa del karting peruano',
    achievements: ['Rookie del Año 2023'],
  }
];

const mockTeams = [
  {
    id: 'team1',
    name: 'Racing Perú',
    logo: '/images/teams/racing-peru.jpg',
    origin: 'Lima',
    colorHex: '#FF0000',
    status: 'active',
    description: 'Equipo líder en karting nacional',
    pilots: ['pilot1'],
    website: 'https://racingperu.com'
  },
  {
    id: 'team2',
    name: 'Speed Demons',
    logo: '/images/teams/speed-demons.jpg',
    origin: 'Arequipa',
    colorHex: '#0000FF',
    status: 'active',
    description: 'Equipo joven con gran potencial',
    pilots: ['pilot2'],
    website: 'https://speeddemons.pe'
  }
];

const mockEvents = [
  {
    id: '1',
    name: 'Gran Premio de Apertura 2024',
    date: new Date('2024-03-15T10:00:00'),
    trackId: 'track1',
    status: 'past',
    results: [
      { position: 1, pilotId: 'pilot1', teamId: 'team1', time: '1:23.456', points: 25 },
      { position: 2, pilotId: 'pilot2', teamId: 'team2', time: '1:23.789', points: 18 },
    ]
  }
];

describe('PilotsTeamsClient', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('renders pilots and teams page with filter tabs', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockPilots })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTeams })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      });

    render(<PilotsTeamsClient />);

    // Check if loading state appears first
    expect(screen.getByText('Cargando datos...')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Pilotos y Equipos')).toBeInTheDocument();
    });

    // Check filter tabs
    expect(screen.getByText('Pilotos')).toBeInTheDocument();
    expect(screen.getByText('Equipos')).toBeInTheDocument();
    expect(screen.getByText('Podios')).toBeInTheDocument();

    // Check search input
    expect(screen.getByPlaceholderText('Buscar por nombre o número...')).toBeInTheDocument();
  });

  it('displays pilots when pilots tab is active', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockPilots })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTeams })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      });

    render(<PilotsTeamsClient />);

    await waitFor(() => {
      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
      expect(screen.getByText('Ana García')).toBeInTheDocument();
    });
  });

  it('switches to teams view when teams tab is clicked', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockPilots })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTeams })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      });

    render(<PilotsTeamsClient />);

    await waitFor(() => {
      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
    });

    // Click teams tab
    fireEvent.click(screen.getByText('Equipos'));

    await waitFor(() => {
      expect(screen.getByText('Racing Perú')).toBeInTheDocument();
      expect(screen.getByText('Speed Demons')).toBeInTheDocument();
    });
  });

  it('filters pilots by search term', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockPilots })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTeams })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      });

    render(<PilotsTeamsClient />);

    await waitFor(() => {
      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
      expect(screen.getByText('Ana García')).toBeInTheDocument();
    });

    // Search for Carlos
    const searchInput = screen.getByPlaceholderText('Buscar por nombre o número...');
    fireEvent.change(searchInput, { target: { value: 'Carlos' } });

    await waitFor(() => {
      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
      expect(screen.queryByText('Ana García')).not.toBeInTheDocument();
    });
  });

  it('shows podium view when podiums tab is clicked', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockPilots })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTeams })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      });

    render(<PilotsTeamsClient />);

    await waitFor(() => {
      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
    });

    // Click podiums tab
    fireEvent.click(screen.getByText('Podios'));

    await waitFor(() => {
      expect(screen.getByText('Clasificación del Campeonato')).toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    (fetch as jest.Mock).mockRejectedValue(new Error('API Error'));

    render(<PilotsTeamsClient />);

    await waitFor(() => {
      expect(screen.getByText(/Error: API Error/)).toBeInTheDocument();
      expect(screen.getByText('Reintentar')).toBeInTheDocument();
    });
  });
});