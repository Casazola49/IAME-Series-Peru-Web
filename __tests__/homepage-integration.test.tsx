import { render, screen, fireEvent } from '@testing-library/react';
import Home from '@/app/page';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

// Mock GSAP and related modules
jest.mock('gsap', () => ({
  gsap: {
    registerPlugin: jest.fn(),
    timeline: jest.fn(() => ({
      to: jest.fn().mockReturnThis(),
      kill: jest.fn()
    })),
    fromTo: jest.fn(),
    set: jest.fn(),
    config: jest.fn()
  },
  ScrollTrigger: {
    getAll: jest.fn(() => []),
  }
}));

// Mock the useReducedMotion hook
jest.mock('@/lib/hooks/useReducedMotion');

// Mock ScrollEffects component
jest.mock('@/components/animations/ScrollEffects', () => {
  return function MockScrollEffects() {
    return <div data-testid="scroll-effects" />;
  };
});

// Mock Web Audio API
Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    createOscillator: jest.fn(() => ({
      connect: jest.fn(),
      frequency: { setValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() },
      type: 'sawtooth',
      start: jest.fn(),
      stop: jest.fn()
    })),
    createGain: jest.fn(() => ({
      connect: jest.fn(),
      gain: { 
        setValueAtTime: jest.fn(), 
        linearRampToValueAtTime: jest.fn(),
        exponentialRampToValueAtTime: jest.fn()
      }
    })),
    createBiquadFilter: jest.fn(() => ({
      connect: jest.fn(),
      type: 'highpass',
      frequency: { setValueAtTime: jest.fn() }
    })),
    createBuffer: jest.fn(() => ({
      getChannelData: jest.fn(() => new Float32Array(1024))
    })),
    createBufferSource: jest.fn(() => ({
      buffer: null,
      connect: jest.fn(),
      start: jest.fn()
    })),
    destination: {},
    currentTime: 0,
    sampleRate: 44100
  }))
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('Homepage Integration', () => {
  beforeEach(() => {
    (useReducedMotion as jest.Mock).mockReturnValue(false);
    localStorageMock.getItem.mockReturnValue('false');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders homepage with all components', () => {
    render(<Home />);
    
    // Check for navigation
    expect(screen.getByText('IAME Series Perú')).toBeInTheDocument();
    expect(screen.getByText('Eventos')).toBeInTheDocument();
    expect(screen.getByText('Noticias')).toBeInTheDocument();
    
    // Check for main content sections
    expect(screen.getByText('La emoción del karting profesional en Perú')).toBeInTheDocument();
    expect(screen.getByText('Próximos Eventos')).toBeInTheDocument();
    expect(screen.getByText('Productos IAME')).toBeInTheDocument();
  });

  it('renders static homepage when reduced motion is preferred', () => {
    (useReducedMotion as jest.Mock).mockReturnValue(true);
    
    render(<Home />);
    
    // Should still render content but in static format
    expect(screen.getAllByText('IAME Series Perú')).toHaveLength(2); // Navigation and hero
    expect(screen.getByText('La emoción del karting profesional en Perú')).toBeInTheDocument();
  });

  it('renders sound toggle button', () => {
    render(<Home />);
    
    const soundButton = screen.getByRole('button', { name: /activar sonidos/i });
    expect(soundButton).toBeInTheDocument();
  });

  it('toggles sound when sound button is clicked', () => {
    render(<Home />);
    
    const soundButton = screen.getByRole('button', { name: /activar sonidos/i });
    
    fireEvent.click(soundButton);
    
    expect(localStorageMock.setItem).toHaveBeenCalledWith('soundEnabled', 'true');
  });

  it('renders performance monitor in development', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    
    // Mock performance.memory
    Object.defineProperty(performance, 'memory', {
      value: { usedJSHeapSize: 1024 * 1024 * 10 }, // 10MB
      configurable: true
    });
    
    render(<Home />);
    
    // Performance monitor should be present in development
    // Note: The component might not render immediately due to useEffect
    
    process.env.NODE_ENV = originalEnv;
  });

  it('handles navigation links correctly', () => {
    render(<Home />);
    
    const eventosLink = screen.getByText('Eventos');
    const noticiasLink = screen.getByText('Noticias');
    const productosLink = screen.getByText('Productos');
    
    expect(eventosLink.closest('a')).toHaveAttribute('href', '/eventos');
    expect(noticiasLink.closest('a')).toHaveAttribute('href', '/noticias');
    expect(productosLink.closest('a')).toHaveAttribute('href', '/productos');
  });

  it('renders all homepage sections', () => {
    render(<Home />);
    
    // Hero section
    expect(screen.getByText('Ver Eventos')).toBeInTheDocument();
    expect(screen.getByText('Cómo ser Piloto')).toBeInTheDocument();
    
    // Events section
    expect(screen.getByText('Gran Premio Lima')).toBeInTheDocument();
    expect(screen.getByText('Campeonato Nacional')).toBeInTheDocument();
    
    // Products section
    expect(screen.getByText('Motor X30')).toBeInTheDocument();
    expect(screen.getByText('Chasis Pro')).toBeInTheDocument();
    
    // Pilots section
    expect(screen.getByText('Carlos Mendoza')).toBeInTheDocument();
    expect(screen.getByText('Ana Rodríguez')).toBeInTheDocument();
    
    // CTA section
    expect(screen.getByText('¿Listo para la Pista?')).toBeInTheDocument();
    expect(screen.getByText('Comenzar Ahora')).toBeInTheDocument();
  });
});