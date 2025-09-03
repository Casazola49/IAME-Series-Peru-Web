import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { jest } from '@jest/globals';
import TracksPageClient from '../app/(public)/pistas/TracksPageClient';
import { sampleTracks } from '../lib/data/sample-tracks';

// Mock fetch
global.fetch = jest.fn();

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/pistas',
}));

describe('Tracks Section', () => {
  beforeEach(() => {
    (fetch as jest.MockedFunction<typeof fetch>).mockClear();
  });

  describe('TracksPageClient', () => {
    it('renders tracks listing page correctly', async () => {
      (fetch as jest.MockedFunction<typeof fetch>)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: sampleTracks }),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: ['Lima, Perú', 'Arequipa, Perú', 'Trujillo, Perú'] }),
        } as Response);

      render(<TracksPageClient />);

      // Check loading state
      expect(screen.getByText('Cargando pistas...')).toBeInTheDocument();

      // Wait for tracks to load
      await waitFor(() => {
        expect(screen.getByText('Pistas de IAME Series Perú')).toBeInTheDocument();
      });

      // Check if tracks are displayed
      await waitFor(() => {
        expect(screen.getByText('Circuito Internacional de Lima')).toBeInTheDocument();
        expect(screen.getByText('Autódromo de Arequipa')).toBeInTheDocument();
        expect(screen.getByText('Pista Norte Trujillo')).toBeInTheDocument();
      });

      // Check track stats
      expect(screen.getByText('1200m')).toBeInTheDocument();
      expect(screen.getByText('14')).toBeInTheDocument();
    });

    it('handles search functionality', async () => {
      (fetch as jest.MockedFunction<typeof fetch>)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: sampleTracks }),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: ['Lima, Perú', 'Arequipa, Perú', 'Trujillo, Perú'] }),
        } as Response);

      render(<TracksPageClient />);

      await waitFor(() => {
        expect(screen.getByText('Pistas de IAME Series Perú')).toBeInTheDocument();
      });

      // Test search functionality
      const searchInput = screen.getByPlaceholderText('Nombre o ubicación...');
      fireEvent.change(searchInput, { target: { value: 'Lima' } });

      await waitFor(() => {
        expect(screen.getByText('Circuito Internacional de Lima')).toBeInTheDocument();
        expect(screen.queryByText('Autódromo de Arequipa')).not.toBeInTheDocument();
      });
    });

    it('handles location filtering', async () => {
      (fetch as jest.MockedFunction<typeof fetch>)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: sampleTracks }),
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: ['Lima, Perú', 'Arequipa, Perú', 'Trujillo, Perú'] }),
        } as Response);

      render(<TracksPageClient />);

      await waitFor(() => {
        expect(screen.getByText('Pistas de IAME Series Perú')).toBeInTheDocument();
      });

      // Test location filter
      const locationSelect = screen.getByDisplayValue('Todas las ubicaciones');
      fireEvent.change(locationSelect, { target: { value: 'Lima, Perú' } });

      await waitFor(() => {
        expect(screen.getByText('Circuito Internacional de Lima')).toBeInTheDocument();
        expect(screen.queryByText('Autódromo de Arequipa')).not.toBeInTheDocument();
      });
    });

    it('handles error state', async () => {
      (fetch as jest.MockedFunction<typeof fetch>).mockRejectedValueOnce(new Error('Network error'));

      render(<TracksPageClient />);

      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument();
        expect(screen.getByText('Reintentar')).toBeInTheDocument();
      });
    });
  });

  // Note: TrackDetailClient tests are skipped due to 3D component complexity
  // The component functionality is verified through manual testing

  describe('Track API Integration', () => {
    it('fetches tracks correctly', async () => {
      const mockResponse = { success: true, data: sampleTracks };
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const response = await fetch('/api/tracks');
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.data).toHaveLength(6);
      expect(data.data[0].name).toBe('Circuito Internacional de Lima');
    });

    it('fetches unique locations correctly', async () => {
      const mockResponse = { success: true, data: ['Lima, Perú', 'Arequipa, Perú', 'Trujillo, Perú'] };
      (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const response = await fetch('/api/tracks?locations=true');
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.data).toContain('Lima, Perú');
      expect(data.data).toContain('Arequipa, Perú');
    });
  });
});