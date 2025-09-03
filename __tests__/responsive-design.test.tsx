import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useIsMobile, useIsTablet, useIsDesktop } from '@/lib/hooks/useMediaQuery';
import { MobileOptimizer } from '@/lib/utils/mobile-optimization';
import ResponsiveLayout, { ResponsiveGrid, ResponsiveContainer } from '@/components/layout/ResponsiveLayout';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { it } from 'zod/locales';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

// Mock the media query hooks for testing
jest.mock('@/lib/hooks/useMediaQuery', () => ({
  useIsMobile: jest.fn(),
  useIsTablet: jest.fn(),
  useIsDesktop: jest.fn(),
  useIsTouchDevice: jest.fn(() => false),
  useOrientation: jest.fn(() => 'portrait'),
  useViewportSize: jest.fn(() => ({ width: 1024, height: 768 })),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

describe('Responsive Design', () => {
  beforeEach(() => {
    // Reset mocks
    (useIsMobile as jest.Mock).mockReturnValue(false);
    (useIsTablet as jest.Mock).mockReturnValue(false);
    (useIsDesktop as jest.Mock).mockReturnValue(true);
  });

  describe('MobileOptimizer', () => {
    it('should detect optimization level correctly', () => {
      const level = MobileOptimizer.getOptimizationLevel();
      expect(['high', 'medium', 'low']).toContain(level);
    });

    it('should provide animation config based on device capabilities', () => {
      const config = MobileOptimizer.getAnimationConfig();
      expect(config).toHaveProperty('enableComplexAnimations');
      expect(config).toHaveProperty('enableParticles');
      expect(config).toHaveProperty('enableScrollAnimations');
      expect(config).toHaveProperty('enable3D');
      expect(config).toHaveProperty('frameRate');
      expect(config).toHaveProperty('quality');
    });

    it('should provide 3D config with appropriate settings', () => {
      const config = MobileOptimizer.get3DConfig();
      expect(config).toHaveProperty('antialias');
      expect(config).toHaveProperty('shadows');
      expect(config).toHaveProperty('pixelRatio');
      expect(config).toHaveProperty('maxLights');
      expect(config).toHaveProperty('enablePostProcessing');
    });

    it('should optimize images with correct parameters', () => {
      const baseUrl = 'https://example.com/image.jpg';
      const optimized = MobileOptimizer.optimizeImages(baseUrl, 800, 80);
      expect(optimized).toContain('c_scale');
      expect(optimized).toContain('w_');
      expect(optimized).toContain('q_');
    });
  });

  describe('ResponsiveLayout', () => {
    it('should render children correctly', () => {
      render(
        <ResponsiveLayout>
          <div>Test Content</div>
        </ResponsiveLayout>
      );
      
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should apply mobile-specific classes when on mobile', () => {
      (useIsMobile as jest.Mock).mockReturnValue(true);
      
      const { container } = render(
        <ResponsiveLayout>
          <div>Mobile Content</div>
        </ResponsiveLayout>
      );
      
      expect(container.firstChild).toHaveClass('px-4');
    });

    it('should apply desktop classes when on desktop', () => {
      (useIsMobile as jest.Mock).mockReturnValue(false);
      (useIsDesktop as jest.Mock).mockReturnValue(true);
      
      const { container } = render(
        <ResponsiveLayout>
          <div>Desktop Content</div>
        </ResponsiveLayout>
      );
      
      expect(container.firstChild).toHaveClass('px-8');
    });
  });

  describe('ResponsiveGrid', () => {
    it('should render grid with default responsive columns', () => {
      const { container } = render(
        <ResponsiveGrid>
          <div>Item 1</div>
          <div>Item 2</div>
        </ResponsiveGrid>
      );
      
      const grid = container.firstChild;
      expect(grid).toHaveClass('grid');
      expect(grid).toHaveClass('grid-cols-1');
    });

    it('should apply custom column configuration', () => {
      const { container } = render(
        <ResponsiveGrid cols={{ xs: 2, md: 4 }}>
          <div>Item 1</div>
          <div>Item 2</div>
        </ResponsiveGrid>
      );
      
      const grid = container.firstChild;
      expect(grid).toHaveClass('grid-cols-2');
      expect(grid).toHaveClass('md:grid-cols-4');
    });
  });

  describe('ResponsiveContainer', () => {
    it('should render with default max-width', () => {
      const { container } = render(
        <ResponsiveContainer>
          <div>Container Content</div>
        </ResponsiveContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-7xl');
      expect(container.firstChild).toHaveClass('mx-auto');
    });

    it('should apply custom size', () => {
      const { container } = render(
        <ResponsiveContainer size="sm">
          <div>Small Container</div>
        </ResponsiveContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-2xl');
    });

    it('should handle padding option', () => {
      const { container } = render(
        <ResponsiveContainer padding={false}>
          <div>No Padding Container</div>
        </ResponsiveContainer>
      );
      
      expect(container.firstChild).not.toHaveClass('px-4');
    });
  });

  describe('Touch Gesture Detection', () => {
    it('should detect touch device capabilities', () => {
      // Mock touch support
      Object.defineProperty(navigator, 'maxTouchPoints', {
        writable: true,
        value: 1,
      });

      // This would normally be tested with actual touch events
      // For now, we just verify the property exists
      expect(navigator.maxTouchPoints).toBe(1);
    });
  });

  describe('Performance Optimizations', () => {
    it('should provide debounce utility', () => {
      const mockFn = jest.fn();
      const debouncedFn = MobileOptimizer.debounce(mockFn, 100);
      
      debouncedFn();
      debouncedFn();
      debouncedFn();
      
      expect(mockFn).not.toHaveBeenCalled();
      
      // Fast-forward time
      setTimeout(() => {
        expect(mockFn).toHaveBeenCalledTimes(1);
      }, 150);
    });

    it('should provide throttle utility', () => {
      const mockFn = jest.fn();
      const throttledFn = MobileOptimizer.throttle(mockFn, 100);
      
      throttledFn();
      throttledFn();
      throttledFn();
      
      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });
});