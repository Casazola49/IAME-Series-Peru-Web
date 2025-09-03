import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ScrollKartAnimation from '@/components/animations/ScrollKartAnimation';
import SimpleScrollKart from '@/components/animations/SimpleScrollKart';
import PerformanceMonitor from '@/components/animations/PerformanceMonitor';
import SmoothScroll from '@/components/animations/SmoothScroll';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

// Mock GSAP
const mockTimeline = {
  to: jest.fn().mockReturnThis(),
  fromTo: jest.fn().mockReturnThis(),
  set: jest.fn().mockReturnThis(),
  kill: jest.fn().mockReturnThis(),
  progress: jest.fn().mockReturnThis(),
  pause: jest.fn().mockReturnThis(),
  play: jest.fn().mockReturnThis(),
};

const mockScrollTrigger = {
  create: jest.fn(),
  getAll: jest.fn(() => []),
  killAll: jest.fn(),
  refresh: jest.fn(),
  update: jest.fn(),
};

jest.mock('gsap', () => ({
  gsap: {
    timeline: jest.fn(() => mockTimeline),
    to: jest.fn(),
    fromTo: jest.fn(),
    set: jest.fn(),
    registerPlugin: jest.fn(),
    config: jest.fn(),
  },
  ScrollTrigger: mockScrollTrigger,
}));

// Mock useReducedMotion hook
jest.mock('@/lib/hooks/useReducedMotion');

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
});
window.IntersectionObserver = mockIntersectionObserver;

describe('Animation Systems', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReducedMotion as jest.Mock).mockReturnValue(false);
    
    // Mock window dimensions
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1920,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 1080,
    });
  });

  describe('ScrollKartAnimation', () => {
    const mockSections = [
      {
        id: 'hero',
        content: <div>Hero Section</div>,
        triggerPoint: 0,
        animationType: 'fadeIn' as const
      },
      {
        id: 'events',
        content: <div>Events Section</div>,
        triggerPoint: 0.25,
        animationType: 'slideLeft' as const
      },
      {
        id: 'products',
        content: <div>Products Section</div>,
        triggerPoint: 0.5,
        animationType: 'slideRight' as const
      }
    ];

    const mockTrackPath = [
      { x: 0, y: 0, rotation: 0 },
      { x: 100, y: 50, rotation: 45 },
      { x: 200, y: 100, rotation: 90 }
    ];

    const defaultProps = {
      kartModel: '2d' as const,
      trackPath: mockTrackPath,
      sections: mockSections
    };

    it('renders scroll kart animation', () => {
      render(<ScrollKartAnimation {...defaultProps} />);
      
      expect(screen.getByTestId('scroll-kart-container')).toBeInTheDocument();
      expect(screen.getByTestId('kart-element')).toBeInTheDocument();
    });

    it('initializes GSAP ScrollTrigger', () => {
      render(<ScrollKartAnimation {...defaultProps} />);
      
      expect(mockScrollTrigger.create).toHaveBeenCalled();
      expect(mockTimeline.to).toHaveBeenCalled();
    });

    it('renders all sections', () => {
      render(<ScrollKartAnimation {...defaultProps} />);
      
      expect(screen.getByText('Hero Section')).toBeInTheDocument();
      expect(screen.getByText('Events Section')).toBeInTheDocument();
      expect(screen.getByText('Products Section')).toBeInTheDocument();
    });

    it('handles window resize', () => {
      render(<ScrollKartAnimation {...defaultProps} />);
      
      // Simulate window resize
      Object.defineProperty(window, 'innerWidth', { value: 768 });
      Object.defineProperty(window, 'innerHeight', { value: 1024 });
      
      fireEvent(window, new Event('resize'));
      
      expect(mockScrollTrigger.refresh).toHaveBeenCalled();
    });

    it('cleans up on unmount', () => {
      const { unmount } = render(<ScrollKartAnimation {...defaultProps} />);
      
      unmount();
      
      expect(mockTimeline.kill).toHaveBeenCalled();
      expect(mockScrollTrigger.killAll).toHaveBeenCalled();
    });

    it('respects reduced motion preferences', () => {
      (useReducedMotion as jest.Mock).mockReturnValue(true);
      
      render(<ScrollKartAnimation {...defaultProps} />);
      
      // Should not create scroll triggers when reduced motion is preferred
      expect(mockScrollTrigger.create).not.toHaveBeenCalled();
      
      // Should still render content
      expect(screen.getByText('Hero Section')).toBeInTheDocument();
    });

    it('handles different animation types', () => {
      render(<ScrollKartAnimation {...defaultProps} />);
      
      // Should create different animations for each section type
      expect(mockTimeline.fromTo).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ x: expect.any(Number) }),
        expect.objectContaining({ x: expect.any(Number) })
      );
    });

    it('calculates responsive path points', () => {
      // Test mobile viewport
      Object.defineProperty(window, 'innerWidth', { value: 375 });
      Object.defineProperty(window, 'innerHeight', { value: 667 });
      
      render(<ScrollKartAnimation {...defaultProps} />);
      
      expect(mockTimeline.to).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          motionPath: expect.objectContaining({
            path: expect.any(String)
          })
        })
      );
    });

    it('handles scroll progress updates', () => {
      const onProgressUpdate = jest.fn();
      
      render(
        <ScrollKartAnimation 
          {...defaultProps} 
          onProgressUpdate={onProgressUpdate}
        />
      );
      
      // Simulate scroll progress
      const scrollTriggerConfig = mockScrollTrigger.create.mock.calls[0][0];
      scrollTriggerConfig.onUpdate({ progress: 0.5 });
      
      expect(onProgressUpdate).toHaveBeenCalledWith(0.5);
    });
  });

  describe('SimpleScrollKart', () => {
    it('renders simple scroll kart for reduced motion', () => {
      render(<SimpleScrollKart />);
      
      expect(screen.getByTestId('simple-kart')).toBeInTheDocument();
      expect(screen.getByAltText('Kart IAME')).toBeInTheDocument();
    });

    it('uses CSS-based animations', () => {
      render(<SimpleScrollKart />);
      
      const kartElement = screen.getByTestId('simple-kart');
      expect(kartElement).toHaveClass('animate-bounce');
    });

    it('provides fallback content', () => {
      render(<SimpleScrollKart />);
      
      expect(screen.getByText('Experiencia de karting profesional')).toBeInTheDocument();
    });
  });

  describe('PerformanceMonitor', () => {
    beforeEach(() => {
      // Mock performance.memory
      Object.defineProperty(performance, 'memory', {
        value: {
          usedJSHeapSize: 1024 * 1024 * 10, // 10MB
          totalJSHeapSize: 1024 * 1024 * 50, // 50MB
          jsHeapSizeLimit: 1024 * 1024 * 100, // 100MB
        },
        configurable: true
      });
    });

    it('monitors performance metrics', () => {
      const onPerformanceUpdate = jest.fn();
      
      render(<PerformanceMonitor onUpdate={onPerformanceUpdate} />);
      
      // Should call performance update
      expect(onPerformanceUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          memoryUsage: expect.any(Number),
          fps: expect.any(Number)
        })
      );
    });

    it('tracks frame rate', async () => {
      const onPerformanceUpdate = jest.fn();
      
      render(<PerformanceMonitor onUpdate={onPerformanceUpdate} />);
      
      // Wait for frame rate calculation
      await waitFor(() => {
        expect(onPerformanceUpdate).toHaveBeenCalledWith(
          expect.objectContaining({
            fps: expect.any(Number)
          })
        );
      });
    });

    it('detects performance issues', () => {
      const onPerformanceIssue = jest.fn();
      
      // Mock low performance
      Object.defineProperty(performance, 'memory', {
        value: {
          usedJSHeapSize: 1024 * 1024 * 90, // 90MB (high usage)
          totalJSHeapSize: 1024 * 1024 * 100,
          jsHeapSizeLimit: 1024 * 1024 * 100,
        },
        configurable: true
      });
      
      render(<PerformanceMonitor onPerformanceIssue={onPerformanceIssue} />);
      
      expect(onPerformanceIssue).toHaveBeenCalledWith('high_memory_usage');
    });

    it('only renders in development mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      render(<PerformanceMonitor onUpdate={jest.fn()} />);
      
      expect(screen.queryByTestId('performance-monitor')).not.toBeInTheDocument();
      
      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('SmoothScroll', () => {
    it('initializes smooth scroll behavior', () => {
      render(<SmoothScroll />);
      
      // Should add smooth scroll styles
      expect(document.documentElement).toHaveStyle('scroll-behavior: smooth');
    });

    it('handles scroll to element', () => {
      render(<SmoothScroll />);
      
      // Create a target element
      const targetElement = document.createElement('div');
      targetElement.id = 'test-section';
      document.body.appendChild(targetElement);
      
      // Mock scrollIntoView
      targetElement.scrollIntoView = jest.fn();
      
      // Trigger scroll to element
      const scrollButton = screen.getByRole('button', { name: /scroll to section/i });
      fireEvent.click(scrollButton);
      
      expect(targetElement.scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'start'
      });
      
      document.body.removeChild(targetElement);
    });

    it('respects reduced motion preferences', () => {
      (useReducedMotion as jest.Mock).mockReturnValue(true);
      
      render(<SmoothScroll />);
      
      // Should not apply smooth scroll when reduced motion is preferred
      expect(document.documentElement).not.toHaveStyle('scroll-behavior: smooth');
    });

    it('provides scroll progress indicator', () => {
      render(<SmoothScroll showProgress />);
      
      expect(screen.getByTestId('scroll-progress')).toBeInTheDocument();
    });

    it('updates scroll progress on scroll', () => {
      render(<SmoothScroll showProgress />);
      
      // Simulate scroll
      Object.defineProperty(window, 'scrollY', { value: 500 });
      Object.defineProperty(document.documentElement, 'scrollHeight', { value: 2000 });
      Object.defineProperty(window, 'innerHeight', { value: 1000 });
      
      fireEvent.scroll(window);
      
      const progressBar = screen.getByTestId('scroll-progress');
      expect(progressBar).toHaveStyle('width: 50%');
    });
  });

  describe('Animation Performance', () => {
    it('throttles animation updates', () => {
      const onUpdate = jest.fn();
      
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: [],
        onProgressUpdate: onUpdate
      }} />);
      
      // Simulate rapid scroll events
      for (let i = 0; i < 100; i++) {
        fireEvent.scroll(window);
      }
      
      // Should throttle updates
      expect(onUpdate).toHaveBeenCalledTimes(1);
    });

    it('uses requestAnimationFrame for smooth animations', () => {
      const mockRAF = jest.spyOn(window, 'requestAnimationFrame');
      
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: []
      }} />);
      
      expect(mockRAF).toHaveBeenCalled();
      
      mockRAF.mockRestore();
    });

    it('pauses animations when tab is not visible', () => {
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: []
      }} />);
      
      // Simulate tab becoming hidden
      Object.defineProperty(document, 'hidden', {
        value: true,
        configurable: true
      });
      
      fireEvent(document, new Event('visibilitychange'));
      
      expect(mockTimeline.pause).toHaveBeenCalled();
    });

    it('resumes animations when tab becomes visible', () => {
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: []
      }} />);
      
      // Simulate tab becoming visible
      Object.defineProperty(document, 'hidden', {
        value: false,
        configurable: true
      });
      
      fireEvent(document, new Event('visibilitychange'));
      
      expect(mockTimeline.play).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides skip animation option', () => {
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: []
      }} />);
      
      const skipButton = screen.getByRole('button', { name: /saltar animación/i });
      expect(skipButton).toBeInTheDocument();
      
      fireEvent.click(skipButton);
      
      expect(mockTimeline.progress).toHaveBeenCalledWith(1);
    });

    it('announces animation state to screen readers', () => {
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: []
      }} />);
      
      expect(screen.getByLabelText('Animación de scroll en progreso')).toBeInTheDocument();
    });

    it('provides keyboard navigation for animation controls', () => {
      render(<ScrollKartAnimation {...{
        kartModel: '2d' as const,
        trackPath: [{ x: 0, y: 0 }],
        sections: []
      }} />);
      
      const controls = screen.getByTestId('animation-controls');
      
      fireEvent.keyDown(controls, { key: 'Space' });
      expect(mockTimeline.pause).toHaveBeenCalled();
      
      fireEvent.keyDown(controls, { key: 'Enter' });
      expect(mockTimeline.play).toHaveBeenCalled();
    });
  });
});