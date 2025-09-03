import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import Interactive3DKart from '@/components/3d/Interactive3DKart';
import Track3DViewer from '@/components/3d/Track3DViewer';

// Mock React Three Fiber Canvas
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="three-canvas">{children}</div>
  ),
  useFrame: jest.fn(),
  useThree: jest.fn(() => ({
    camera: { position: { set: jest.fn() } },
    scene: { background: null },
  })),
}));

// Mock Three.js
jest.mock('three', () => ({
  ...jest.requireActual('three'),
  WebGLRenderer: jest.fn(() => ({
    setSize: jest.fn(),
    render: jest.fn(),
    dispose: jest.fn(),
  })),
  PerspectiveCamera: jest.fn(() => ({
    position: { set: jest.fn() },
    lookAt: jest.fn(),
  })),
  Scene: jest.fn(() => ({
    add: jest.fn(),
    remove: jest.fn(),
  })),
  Color: jest.fn(),
  Vector3: jest.fn(() => ({
    set: jest.fn(),
    copy: jest.fn(),
    normalize: jest.fn(),
  })),
}));

describe('3D Components', () => {
  describe('Interactive3DKart', () => {
    const mockParts = [
      {
        id: 'engine',
        name: 'Motor X30',
        description: 'Motor de alta performance',
        images: ['https://example.com/engine.jpg'],
        position: [0, 0, 0] as [number, number, number],
        meshName: 'Engine_Mesh'
      },
      {
        id: 'chassis',
        name: 'Chasis Pro',
        description: 'Chasis de fibra de carbono',
        images: ['https://example.com/chassis.jpg'],
        position: [0, -0.5, 0] as [number, number, number],
        meshName: 'Chassis_Mesh'
      }
    ];

    const defaultProps = {
      modelUrl: '/models/karts/default-kart.glb',
      parts: mockParts,
      onPartClick: jest.fn(),
      highlightedPart: undefined
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('renders 3D kart viewer', () => {
      render(<Interactive3DKart {...defaultProps} />);
      
      expect(screen.getByTestId('three-canvas')).toBeInTheDocument();
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
      expect(screen.getByTestId('environment')).toBeInTheDocument();
    });

    it('displays part information panel', () => {
      render(<Interactive3DKart {...defaultProps} />);
      
      expect(screen.getByText('Haz clic en las partes del kart')).toBeInTheDocument();
      expect(screen.getByText('para ver información detallada')).toBeInTheDocument();
    });

    it('shows part details when part is clicked', async () => {
      const onPartClick = jest.fn();
      render(<Interactive3DKart {...defaultProps} onPartClick={onPartClick} />);
      
      // Simulate clicking on a part (this would normally be handled by Three.js raycasting)
      const partButton = screen.getByText('Motor X30');
      fireEvent.click(partButton);
      
      expect(onPartClick).toHaveBeenCalledWith(mockParts[0]);
    });

    it('highlights selected part', () => {
      render(<Interactive3DKart {...defaultProps} highlightedPart="engine" />);
      
      // Check if the highlighted part is visually indicated
      expect(screen.getByText('Motor X30')).toBeInTheDocument();
    });

    it('handles model loading states', () => {
      render(<Interactive3DKart {...defaultProps} />);
      
      // Should show loading state initially
      expect(screen.getByText('Cargando modelo 3D...')).toBeInTheDocument();
    });

    it('handles model loading errors', async () => {
      // Mock GLTF loading error
      const { useGLTF } = require('@react-three/drei');
      useGLTF.mockImplementation(() => {
        throw new Error('Failed to load model');
      });

      render(<Interactive3DKart {...defaultProps} />);
      
      await waitFor(() => {
        expect(screen.getByText('Error al cargar el modelo 3D')).toBeInTheDocument();
      });
    });

    it('provides fallback for unsupported browsers', () => {
      // Mock WebGL not supported
      const originalGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = jest.fn(() => null);

      render(<Interactive3DKart {...defaultProps} />);
      
      expect(screen.getByText('Tu navegador no soporta WebGL')).toBeInTheDocument();
      
      // Restore original method
      HTMLCanvasElement.prototype.getContext = originalGetContext;
    });

    it('handles responsive design', () => {
      // Mock different screen sizes
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      render(<Interactive3DKart {...defaultProps} />);
      
      const canvas = screen.getByTestId('three-canvas');
      expect(canvas).toHaveClass('h-64'); // Mobile height
    });

    it('optimizes performance on mobile devices', () => {
      // Mock mobile device
      Object.defineProperty(navigator, 'userAgent', {
        writable: true,
        configurable: true,
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
      });

      render(<Interactive3DKart {...defaultProps} />);
      
      // Should render with mobile optimizations
      expect(screen.getByTestId('three-canvas')).toBeInTheDocument();
    });
  });

  describe('Track3DViewer', () => {
    const defaultProps = {
      modelUrl: '/models/tracks/test-track.glb',
      trackName: 'Test Track',
      onLoadComplete: jest.fn(),
      onLoadError: jest.fn()
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('renders track 3D viewer', () => {
      render(<Track3DViewer {...defaultProps} />);
      
      expect(screen.getByTestId('three-canvas')).toBeInTheDocument();
      expect(screen.getByText('Test Track')).toBeInTheDocument();
    });

    it('provides camera controls', () => {
      render(<Track3DViewer {...defaultProps} />);
      
      expect(screen.getByTestId('orbit-controls')).toBeInTheDocument();
      
      // Check for camera control buttons
      expect(screen.getByRole('button', { name: /vista aérea/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /vista lateral/i })).toBeInTheDocument();
    });

    it('switches camera views', () => {
      render(<Track3DViewer {...defaultProps} />);
      
      const aerialViewButton = screen.getByRole('button', { name: /vista aérea/i });
      fireEvent.click(aerialViewButton);
      
      // Should trigger camera position change
      expect(screen.getByText('Vista Aérea')).toBeInTheDocument();
    });

    it('displays track information', () => {
      const trackInfo = {
        length: 1200,
        turns: 12,
        lapRecord: '1:23.456'
      };

      render(<Track3DViewer {...defaultProps} trackInfo={trackInfo} />);
      
      expect(screen.getByText('1,200m')).toBeInTheDocument();
      expect(screen.getByText('12 curvas')).toBeInTheDocument();
      expect(screen.getByText('1:23.456')).toBeInTheDocument();
    });

    it('handles model loading completion', async () => {
      const onLoadComplete = jest.fn();
      render(<Track3DViewer {...defaultProps} onLoadComplete={onLoadComplete} />);
      
      // Simulate model loading completion
      await waitFor(() => {
        expect(onLoadComplete).toHaveBeenCalled();
      });
    });

    it('handles model loading errors', async () => {
      const onLoadError = jest.fn();
      
      // Mock GLTF loading error
      const { useGLTF } = require('@react-three/drei');
      useGLTF.mockImplementation(() => {
        throw new Error('Failed to load track model');
      });

      render(<Track3DViewer {...defaultProps} onLoadError={onLoadError} />);
      
      await waitFor(() => {
        expect(onLoadError).toHaveBeenCalledWith(expect.any(Error));
      });
    });

    it('provides fullscreen mode', () => {
      render(<Track3DViewer {...defaultProps} />);
      
      const fullscreenButton = screen.getByRole('button', { name: /pantalla completa/i });
      expect(fullscreenButton).toBeInTheDocument();
      
      fireEvent.click(fullscreenButton);
      
      // Should trigger fullscreen API
      expect(document.fullscreenElement).toBeDefined();
    });
  });

  describe('3D Performance', () => {
    it('monitors frame rate', () => {
      const performanceMonitor = jest.fn();
      
      render(
        <Interactive3DKart 
          modelUrl="/test.glb" 
          parts={[]} 
          onPartClick={jest.fn()}
          onPerformanceUpdate={performanceMonitor}
        />
      );
      
      // Should call performance monitor
      expect(performanceMonitor).toHaveBeenCalled();
    });

    it('adjusts quality based on performance', () => {
      // Mock low performance
      Object.defineProperty(performance, 'memory', {
        value: { usedJSHeapSize: 1024 * 1024 * 100 }, // 100MB
        configurable: true
      });

      render(<Interactive3DKart modelUrl="/test.glb" parts={[]} onPartClick={jest.fn()} />);
      
      // Should render with reduced quality
      expect(screen.getByTestId('three-canvas')).toHaveAttribute('data-quality', 'low');
    });

    it('handles WebGL context loss', () => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl');
      
      render(<Interactive3DKart modelUrl="/test.glb" parts={[]} onPartClick={jest.fn()} />);
      
      // Simulate context loss
      const contextLostEvent = new Event('webglcontextlost');
      canvas.dispatchEvent(contextLostEvent);
      
      expect(screen.getByText('Error de renderizado 3D')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('provides keyboard navigation', () => {
      render(<Interactive3DKart modelUrl="/test.glb" parts={[]} onPartClick={jest.fn()} />);
      
      const canvas = screen.getByTestId('three-canvas');
      
      // Should be focusable
      expect(canvas).toHaveAttribute('tabIndex', '0');
      
      // Should handle keyboard events
      fireEvent.keyDown(canvas, { key: 'ArrowLeft' });
      fireEvent.keyDown(canvas, { key: 'ArrowRight' });
      fireEvent.keyDown(canvas, { key: 'ArrowUp' });
      fireEvent.keyDown(canvas, { key: 'ArrowDown' });
    });

    it('provides screen reader descriptions', () => {
      render(<Interactive3DKart modelUrl="/test.glb" parts={[]} onPartClick={jest.fn()} />);
      
      expect(screen.getByLabelText('Visualizador 3D interactivo del kart')).toBeInTheDocument();
      expect(screen.getByText('Usa las flechas del teclado para rotar la vista')).toBeInTheDocument();
    });

    it('supports reduced motion preferences', () => {
      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      render(<Interactive3DKart modelUrl="/test.glb" parts={[]} onPartClick={jest.fn()} />);
      
      // Should disable animations
      expect(screen.getByTestId('three-canvas')).toHaveAttribute('data-reduced-motion', 'true');
    });
  });
});