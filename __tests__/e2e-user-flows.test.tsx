import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import Home from '@/app/page';
import EventsTimeline from '@/components/sections/EventsTimeline';
import ProductsPageClient from '@/app/(public)/productos/ProductsPageClient';
import PilotsTeamsClient from '@/app/(public)/pilotos-y-equipos/PilotsTeamsClient';
import ContactClient from '@/app/(public)/contactanos/ContactClient';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock API calls
global.fetch = jest.fn();

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
});
window.IntersectionObserver = mockIntersectionObserver;

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('End-to-End User Flows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (fetch as jest.Mock).mockClear();
  });

  describe('Homepage Navigation Flow', () => {
    it('allows user to navigate through homepage sections', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <Home />
        </TestWrapper>
      );

      // User lands on homepage
      expect(screen.getByText('IAME Series Perú')).toBeInTheDocument();
      expect(screen.getByText('La emoción del karting profesional en Perú')).toBeInTheDocument();

      // User clicks on "Ver Eventos" button
      const verEventosButton = screen.getByRole('button', { name: /ver eventos/i });
      await user.click(verEventosButton);

      // Should scroll to events section
      expect(screen.getByText('Próximos Eventos')).toBeInTheDocument();

      // User clicks on "Cómo ser Piloto" button
      const comoSerPilotoButton = screen.getByRole('button', { name: /cómo ser piloto/i });
      await user.click(comoSerPilotoButton);

      // Should navigate to become pilot page
      expect(screen.getByText('¿Cómo convertirte en piloto?')).toBeInTheDocument();
    });

    it('allows user to interact with scroll animation', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <Home />
        </TestWrapper>
      );

      // User scrolls down the page
      fireEvent.scroll(window, { target: { scrollY: 500 } });

      // Animation should progress
      await waitFor(() => {
        expect(screen.getByTestId('kart-element')).toHaveStyle('transform: translateX(100px)');
      });

      // User can toggle sound
      const soundToggle = screen.getByRole('button', { name: /activar sonidos/i });
      await user.click(soundToggle);

      expect(localStorage.setItem).toHaveBeenCalledWith('soundEnabled', 'true');
    });
  });

  describe('Events Discovery Flow', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockImplementation((url) => {
        if (url.includes('/api/events')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              data: [
                {
                  id: '1',
                  name: 'Gran Premio de Apertura 2024',
                  date: new Date('2024-03-15'),
                  trackId: 'track-1',
                  status: 'past',
                  results: [
                    { position: 1, pilotId: 'pilot-1', teamId: 'team-1', points: 25 }
                  ]
                },
                {
                  id: '2',
                  name: 'Carrera Futura',
                  date: new Date('2024-06-15'),
                  trackId: 'track-2',
                  status: 'future'
                }
              ]
            })
          });
        }
        if (url.includes('/api/tracks')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              data: [
                { id: 'track-1', name: 'Autódromo de Lima', location: 'Lima' },
                { id: 'track-2', name: 'Circuito Arequipa', location: 'Arequipa' }
              ]
            })
          });
        }
        return Promise.reject(new Error('Not found'));
      });
    });

    it('allows user to browse and filter events', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <EventsTimeline />
        </TestWrapper>
      );

      // Wait for events to load
      await waitFor(() => {
        expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
      });

      // User can see both past and future events
      expect(screen.getByText('Carrera Futura')).toBeInTheDocument();

      // User clicks on filter tabs
      const pastEventsTab = screen.getByRole('tab', { name: /eventos pasados/i });
      await user.click(pastEventsTab);

      // Should show only past events
      expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
      expect(screen.queryByText('Carrera Futura')).not.toBeInTheDocument();

      // User clicks on future events tab
      const futureEventsTab = screen.getByRole('tab', { name: /próximos eventos/i });
      await user.click(futureEventsTab);

      // Should show only future events
      expect(screen.getByText('Carrera Futura')).toBeInTheDocument();
      expect(screen.queryByText('Gran Premio de Apertura 2024')).not.toBeInTheDocument();
    });

    it('allows user to view event details', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <EventsTimeline />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Gran Premio de Apertura 2024')).toBeInTheDocument();
      });

      // User clicks on an event
      const eventCard = screen.getByText('Gran Premio de Apertura 2024').closest('div');
      await user.click(eventCard!);

      // Should open event detail modal
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Detalles del Evento')).toBeInTheDocument();
        expect(screen.getByText('Resultados')).toBeInTheDocument();
      });

      // User can close modal
      const closeButton = screen.getByRole('button', { name: /cerrar/i });
      await user.click(closeButton);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('Product Exploration Flow', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockImplementation((url) => {
        if (url.includes('/api/products')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              data: [
                {
                  id: '1',
                  name: 'Motor X30',
                  description: 'Motor de alta performance',
                  price: 2500,
                  images: ['https://example.com/motor.jpg'],
                  featured: true,
                  category: 'engines'
                },
                {
                  id: '2',
                  name: 'Chasis Pro',
                  description: 'Chasis de fibra de carbono',
                  price: 3500,
                  images: ['https://example.com/chassis.jpg'],
                  featured: false,
                  category: 'chassis'
                }
              ]
            })
          });
        }
        return Promise.reject(new Error('Not found'));
      });
    });

    it('allows user to browse products and interact with 3D viewer', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <ProductsPageClient />
        </TestWrapper>
      );

      // Wait for products to load
      await waitFor(() => {
        expect(screen.getByText('Motor X30')).toBeInTheDocument();
      });

      // User can see featured products carousel
      expect(screen.getByTestId('infinite-carousel')).toBeInTheDocument();

      // User can interact with 3D kart viewer
      const kartViewer = screen.getByTestId('interactive-3d-kart');
      expect(kartViewer).toBeInTheDocument();

      // User clicks on a kart part
      const enginePart = screen.getByText('Motor');
      await user.click(enginePart);

      // Should show part information
      expect(screen.getByText('Motor X30')).toBeInTheDocument();
      expect(screen.getByText('Motor de alta performance')).toBeInTheDocument();

      // User can filter products
      const categoryFilter = screen.getByRole('combobox', { name: /categoría/i });
      await user.selectOptions(categoryFilter, 'engines');

      // Should show only engine products
      expect(screen.getByText('Motor X30')).toBeInTheDocument();
      expect(screen.queryByText('Chasis Pro')).not.toBeInTheDocument();
    });

    it('allows user to view product details', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <ProductsPageClient />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Motor X30')).toBeInTheDocument();
      });

      // User clicks on a product
      const productCard = screen.getByText('Motor X30').closest('div');
      await user.click(productCard!);

      // Should open product detail modal
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Detalles del Producto')).toBeInTheDocument();
        expect(screen.getByText('$2,500')).toBeInTheDocument();
      });
    });
  });

  describe('Pilots and Teams Discovery Flow', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockImplementation((url) => {
        if (url.includes('/api/pilots')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              data: [
                {
                  id: '1',
                  fullName: 'Carlos Mendoza',
                  number: 1,
                  photo: 'https://example.com/carlos.jpg',
                  teamId: 'team-1',
                  status: 'active'
                }
              ]
            })
          });
        }
        if (url.includes('/api/teams')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              data: [
                {
                  id: 'team-1',
                  name: 'Racing Team Lima',
                  logo: 'https://example.com/logo.jpg',
                  origin: 'Lima',
                  colorHex: '#FF0000',
                  status: 'active'
                }
              ]
            })
          });
        }
        return Promise.reject(new Error('Not found'));
      });
    });

    it('allows user to browse pilots and teams with filtering', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PilotsTeamsClient />
        </TestWrapper>
      );

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
      });

      // User can filter by pilots
      const pilotsFilter = screen.getByRole('button', { name: /pilotos/i });
      await user.click(pilotsFilter);

      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
      expect(screen.getByText('#1')).toBeInTheDocument();

      // User can filter by teams
      const teamsFilter = screen.getByRole('button', { name: /equipos/i });
      await user.click(teamsFilter);

      expect(screen.getByText('Racing Team Lima')).toBeInTheDocument();
      expect(screen.getByText('Lima')).toBeInTheDocument();

      // User can filter by podiums
      const podiumsFilter = screen.getByRole('button', { name: /podios/i });
      await user.click(podiumsFilter);

      expect(screen.getByText('Resultados de Carreras')).toBeInTheDocument();
    });

    it('allows user to view pilot details', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PilotsTeamsClient />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
      });

      // User clicks on a pilot
      const pilotCard = screen.getByText('Carlos Mendoza').closest('div');
      await user.click(pilotCard!);

      // Should navigate to pilot detail page
      expect(screen.getByText('Perfil del Piloto')).toBeInTheDocument();
      expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
    });
  });

  describe('Contact Form Flow', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockImplementation((url) => {
        if (url.includes('/api/contact')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              message: 'Mensaje enviado correctamente'
            })
          });
        }
        return Promise.reject(new Error('Not found'));
      });
    });

    it('allows user to submit contact form successfully', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <ContactClient />
        </TestWrapper>
      );

      // User fills out the form
      const nameInput = screen.getByLabelText(/nombre completo/i);
      const emailInput = screen.getByLabelText(/email/i);
      const subjectInput = screen.getByLabelText(/asunto/i);
      const messageInput = screen.getByLabelText(/mensaje/i);

      await user.type(nameInput, 'Juan Pérez');
      await user.type(emailInput, 'juan@example.com');
      await user.type(subjectInput, 'Consulta sobre participación');
      await user.type(messageInput, 'Me gustaría participar en las carreras');

      // User selects category
      const categorySelect = screen.getByLabelText(/categoría/i);
      await user.selectOptions(categorySelect, 'participation');

      // User submits the form
      const submitButton = screen.getByRole('button', { name: /enviar mensaje/i });
      await user.click(submitButton);

      // Should show loading state
      expect(screen.getByText(/enviando/i)).toBeInTheDocument();

      // Should show success message
      await waitFor(() => {
        expect(screen.getByText('Mensaje enviado correctamente')).toBeInTheDocument();
      });

      // Form should be reset
      expect(nameInput).toHaveValue('');
      expect(emailInput).toHaveValue('');
    });

    it('handles form validation errors', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <ContactClient />
        </TestWrapper>
      );

      // User tries to submit empty form
      const submitButton = screen.getByRole('button', { name: /enviar mensaje/i });
      await user.click(submitButton);

      // Should show validation errors
      await waitFor(() => {
        expect(screen.getByText('El nombre es requerido')).toBeInTheDocument();
        expect(screen.getByText('El email es requerido')).toBeInTheDocument();
        expect(screen.getByText('El asunto es requerido')).toBeInTheDocument();
        expect(screen.getByText('El mensaje es requerido')).toBeInTheDocument();
      });

      // User enters invalid email
      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'invalid-email');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Por favor ingresa un email válido')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling Flow', () => {
    it('handles API errors gracefully', async () => {
      (fetch as jest.Mock).mockRejectedValue(new Error('Network error'));
      
      render(
        <TestWrapper>
          <EventsTimeline />
        </TestWrapper>
      );

      // Should show error state
      await waitFor(() => {
        expect(screen.getByText('Error al cargar eventos')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /intentar de nuevo/i })).toBeInTheDocument();
      });

      // User can retry
      const retryButton = screen.getByRole('button', { name: /intentar de nuevo/i });
      fireEvent.click(retryButton);

      // Should attempt to reload
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('handles offline state', async () => {
      // Mock offline state
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      render(
        <TestWrapper>
          <Home />
        </TestWrapper>
      );

      // Should show offline indicator
      expect(screen.getByText('Sin conexión a internet')).toBeInTheDocument();
      expect(screen.getByText('Algunas funciones pueden no estar disponibles')).toBeInTheDocument();
    });
  });

  describe('Accessibility Flow', () => {
    it('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <Home />
        </TestWrapper>
      );

      // User can navigate with keyboard
      await user.tab();
      expect(screen.getByRole('button', { name: /saltar al contenido/i })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('link', { name: /eventos/i })).toHaveFocus();

      // User can activate elements with keyboard
      await user.keyboard('{Enter}');
      expect(screen.getByText('Próximos Eventos')).toBeInTheDocument();
    });

    it('provides screen reader announcements', async () => {
      render(
        <TestWrapper>
          <EventsTimeline />
        </TestWrapper>
      );

      // Should have proper ARIA labels
      expect(screen.getByLabelText('Lista de eventos de karting')).toBeInTheDocument();
      expect(screen.getByRole('tablist')).toBeInTheDocument();
      
      // Should announce loading states
      expect(screen.getByText('Cargando eventos...')).toBeInTheDocument();
    });
  });
});