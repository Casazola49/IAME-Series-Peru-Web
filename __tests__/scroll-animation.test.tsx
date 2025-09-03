import { render, screen } from '@testing-library/react';
import SimpleScrollKart from '@/components/animations/SimpleScrollKart';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

// Mock the useReducedMotion hook
jest.mock('@/lib/hooks/useReducedMotion');

describe('SimpleScrollKart', () => {
  beforeEach(() => {
    (useReducedMotion as jest.Mock).mockReturnValue(false);
  });

  it('renders children content', () => {
    render(
      <SimpleScrollKart>
        <div data-testid="test-content">Test Content</div>
      </SimpleScrollKart>
    );

    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });

  it('renders kart SVG element', () => {
    render(
      <SimpleScrollKart>
        <div>Content</div>
      </SimpleScrollKart>
    );

    const kartSvg = document.querySelector('svg');
    expect(kartSvg).toBeInTheDocument();
  });

  it('renders static version when reduced motion is preferred', () => {
    (useReducedMotion as jest.Mock).mockReturnValue(true);
    
    render(
      <SimpleScrollKart>
        <div data-testid="test-content">Test Content</div>
      </SimpleScrollKart>
    );

    expect(screen.getByTestId('test-content')).toBeInTheDocument();
    // Should still render content but without animations
  });

  it('applies correct container height for scroll animations', () => {
    const { container } = render(
      <SimpleScrollKart>
        <div>Content</div>
      </SimpleScrollKart>
    );

    const scrollContainer = container.firstChild as HTMLElement;
    expect(scrollContainer).toHaveStyle({ height: '400vh' });
  });
});