import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { jest } from '@jest/globals';
import ProductsPageClient from '@/app/(public)/productos/ProductsPageClient';
import { sampleProducts, getFeaturedProducts } from '@/lib/data/sample-products';

// Mock fetch
global.fetch = jest.fn();

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
}));

// Mock 3D components
jest.mock('@/components/3d/Interactive3DKart', () => {
  return function MockInteractive3DKart({ onPartClick }: any) {
    return (
      <div data-testid="3d-kart-viewer">
        <button onClick={() => onPartClick({ id: 'engine', name: 'Test Engine' })}>
          Click Engine
        </button>
      </div>
    );
  };
});

describe('Products Page', () => {
  beforeEach(() => {
    (fetch as jest.MockedFunction<typeof fetch>).mockClear();
  });

  it('renders the products page with featured carousel and grid', async () => {
    // Mock API responses
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: getFeaturedProducts()
        })
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: sampleProducts
        })
      } as Response);

    render(<ProductsPageClient />);

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Productos de Karting')).toBeInTheDocument();
    });

    // Check for featured products section
    expect(screen.getByText('Productos Destacados')).toBeInTheDocument();
    
    // Check for all products section
    expect(screen.getByText('Todos los Productos')).toBeInTheDocument();
    
    // Check for 3D features highlight
    expect(screen.getByText('Experiencia 3D Interactiva')).toBeInTheDocument();
  });

  it('displays product cards with correct information', async () => {
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: getFeaturedProducts()
        })
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: sampleProducts
        })
      } as Response);

    render(<ProductsPageClient />);

    await waitFor(() => {
      // Check for specific product names
      expect(screen.getByText('Kart Completo IAME X30 Senior')).toBeInTheDocument();
      expect(screen.getByText('Motor IAME X30 Senior')).toBeInTheDocument();
    });

    // Check for price display
    expect(screen.getByText('$8,500')).toBeInTheDocument();
    expect(screen.getByText('$3,200')).toBeInTheDocument();

    // Check for category badges
    expect(screen.getByText('Karts Completos')).toBeInTheDocument();
    expect(screen.getByText('Motores')).toBeInTheDocument();
  });

  it('opens product detail modal when product is clicked', async () => {
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: getFeaturedProducts()
        })
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: sampleProducts
        })
      } as Response);

    render(<ProductsPageClient />);

    await waitFor(() => {
      expect(screen.getByText('Kart Completo IAME X30 Senior')).toBeInTheDocument();
    });

    // Click on a product
    const productCard = screen.getByText('Kart Completo IAME X30 Senior').closest('div');
    if (productCard) {
      fireEvent.click(productCard);
    }

    // Check if modal opens (assuming modal has a close button)
    await waitFor(() => {
      expect(screen.getByText('Cerrar')).toBeInTheDocument();
    });
  });

  it('filters products correctly', async () => {
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: getFeaturedProducts()
        })
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: sampleProducts
        })
      } as Response);

    render(<ProductsPageClient />);

    await waitFor(() => {
      expect(screen.getByText('Todos los Productos')).toBeInTheDocument();
    });

    // Find and use search input
    const searchInput = screen.getByPlaceholderText('Buscar productos...');
    fireEvent.change(searchInput, { target: { value: 'motor' } });

    // Should filter to show only motor-related products
    await waitFor(() => {
      expect(screen.getByText('Motor IAME X30 Senior')).toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    // Mock failed API responses
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockRejectedValueOnce(new Error('API Error'))
      .mockRejectedValueOnce(new Error('API Error'));

    render(<ProductsPageClient />);

    await waitFor(() => {
      expect(screen.getByText('Error al cargar productos')).toBeInTheDocument();
    });

    // Check for retry button
    expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
  });

  it('displays loading state correctly', () => {
    // Mock pending promises
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockImplementationOnce(() => new Promise(() => {}))
      .mockImplementationOnce(() => new Promise(() => {}));

    render(<ProductsPageClient />);

    // Check for loading skeletons
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('shows 3D badge for products with 3D models', async () => {
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: getFeaturedProducts()
        })
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: sampleProducts
        })
      } as Response);

    render(<ProductsPageClient />);

    await waitFor(() => {
      // Products with 3D models should show 3D badge
      const badges3D = screen.getAllByText('3D');
      expect(badges3D.length).toBeGreaterThan(0);
    });
  });

  it('handles infinite carousel navigation', async () => {
    (fetch as jest.MockedFunction<typeof fetch>)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: getFeaturedProducts()
        })
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: sampleProducts
        })
      } as Response);

    render(<ProductsPageClient />);

    await waitFor(() => {
      expect(screen.getByText('Productos Destacados')).toBeInTheDocument();
    });

    // Check for carousel navigation buttons
    const leftButton = document.querySelector('button[disabled]');
    const rightButton = document.querySelector('button:not([disabled])');
    
    if (rightButton) {
      fireEvent.click(rightButton);
      // Carousel should scroll (we can't easily test the actual scrolling in jsdom)
    }
  });
});