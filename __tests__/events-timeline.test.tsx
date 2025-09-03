import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import EventsTimeline from '@/components/sections/EventsTimeline';

// Mock fetch
global.fetch = jest.fn();

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Calendar: () => <div data-testid="calendar-icon">📅</div>,
  Clock: () => <div data-testid="clock-icon">🕐</div>,
  MapPin: () => <div data-testid="mappin-icon">📍</div>,
  Trophy: () => <div data-testid="trophy-icon">🏆</div>,
  Users: () => <div data-testid="users-icon">👥</div>,
  X: () => <div data-testid="x-icon">❌</div>,
  ExternalLink: () => <div data-testid="external-link-icon">🔗</div>,
  Medal: () => <div data-testid="medal-icon">🥇</div>,
  Timer: () => <div data-testid="timer-icon">⏱️</div>,
}));

const mockEvents = [
  {
    id: '1',
    name: 'Gran Premio de Apertura 2024',
    date: new Date('2023-03-15T10:00:00'), // Past date
    trackId: 'track1',
    status: 'past' as const,
    description: 'Primera carrera de la temporada 2024',
    images: ['/images/events/event1.jpg'],
    results: [
      { position: 1, pilotId: 'pilot1', teamId: 'team1', time: '1:23.456', points: 25 },
    ]
  },
  {
    id: '2',
    name: 'Carrera Futura',
    date: new Date('2025-06-15T10:00:00'), // Future date
    trackId: 'track2',
    status: 'confirmed' as const,
    description: 'Próxima carrera confirmada',
    images: ['/images/events/event2.jpg'],
  }
];

const mockTracks = [
  {
    id: 'track1',
    name: 'Circuito Internacional de Lima',
    location: 'Lima, Perú',
    layoutImage: '/images/tracks/lima-layout.jpg',
    model3dUrl: '/models/tracks/lima.glb',
    length: 1200,
    turns: 14,
  },
  {
    id: 'track2',
    name: 'Autódromo de Arequipa',
    location: 'Arequipa, Perú',
    layoutImage: '/images/tracks/arequipa-layout.jpg',
    model3dUrl: '/models/tracks/arequipa.glb',
    length: 980,
    turns: 10,
  }
];

describe('EventsTimeline', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('renders loading state initially', () => {
    (fetch as jest.Mock).mockImplementation(() => new Promise(() => {}));
    
    render(<EventsTimeline />);
    
    // Check for loading spinner by class
    const loadingSpinner = document.querySelector('.animate-spin');
    expect(loadingSpinner).toBeInTheDocument();
  });

  it('renders events timeline with filter tabs', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTracks })
      });

    render(<EventsTimeline />);

    await waitFor(() => {
      expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
      expect(screen.getByText('Carrera Futura')).toBeInTheDocument();
    });

    // Check filter tabs - the component shows actual counts based on date logic
    expect(screen.getByText(/Todos \(\d+\)/)).toBeInTheDocument();
    expect(screen.getByText(/Próximos \(\d+\)/)).toBeInTheDocument();
    expect(screen.getByText(/Pasados \(\d+\)/)).toBeInTheDocument();
  });

  it('filters events correctly when clicking tabs', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTracks })
      });

    render(<EventsTimeline />);

    await waitFor(() => {
      expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
    });

    // Click on "Pasados" tab
    const pastTab = screen.getByText(/Pasados \(\d+\)/);
    fireEvent.click(pastTab);
    
    await waitFor(() => {
      expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
      expect(screen.queryByText('Carrera Futura')).not.toBeInTheDocument();
    });

    // Click on "Próximos" tab
    const futureTab = screen.getByText(/Próximos \(\d+\)/);
    fireEvent.click(futureTab);
    
    await waitFor(() => {
      expect(screen.queryByText('Gran Premio de Apertura 2024')).not.toBeInTheDocument();
      expect(screen.getByText('Carrera Futura')).toBeInTheDocument();
    });
  });

  it('opens event detail modal when clicking on event card', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTracks })
      });

    render(<EventsTimeline />);

    await waitFor(() => {
      expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
    });

    // Click on event card
    fireEvent.click(screen.getByText('Gran Premio de Apertura 2024'));

    // Modal should open (we can check for modal content)
    await waitFor(() => {
      expect(screen.getAllByText('Gran Premio de Apertura 2024')).toHaveLength(2); // One in card, one in modal
    });
  });

  it('handles API errors gracefully', async () => {
    (fetch as jest.Mock).mockRejectedValue(new Error('API Error'));

    render(<EventsTimeline />);

    await waitFor(() => {
      expect(screen.getByText('Error al cargar eventos')).toBeInTheDocument();
      expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
    });
  });

  it('shows empty state when no events are available', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [] })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTracks })
      });

    render(<EventsTimeline />);

    await waitFor(() => {
      expect(screen.getByText('No hay eventos disponibles')).toBeInTheDocument();
    });
  });

  it('displays timeline with proper visual elements', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockEvents })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockTracks })
      });

    render(<EventsTimeline />);

    await waitFor(() => {
      expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
    });

    // Check for timeline visual elements
    const eventCards = screen.getAllByText(/Gran Premio|Carrera/);
    expect(eventCards.length).toBeGreaterThan(0);

    // Check for track information
    expect(screen.getByText('Circuito Internacional de Lima - Lima, Perú')).toBeInTheDocument();
  });
});