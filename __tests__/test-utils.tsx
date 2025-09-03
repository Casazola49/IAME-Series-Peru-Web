import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { AuthProvider } from '@/lib/contexts/AuthContext';

// Mock Firebase Auth
const mockUser = {
  uid: 'test-uid',
  email: 'test@example.com',
  displayName: 'Test User',
};

const mockAuthContext = {
  user: null,
  loading: false,
  signIn: jest.fn(),
  signOut: jest.fn(),
  isAdmin: false,
};

// Test wrapper with providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthProvider value={mockAuthContext}>
      {children}
    </AuthProvider>
  );
};

// Custom render function
const customRender = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Test data factories
export const createMockEvent = (overrides = {}) => ({
  id: 'event-1',
  name: 'Test Event',
  date: new Date('2024-06-15'),
  trackId: 'track-1',
  status: 'future' as const,
  description: 'Test event description',
  images: ['https://example.com/event.jpg'],
  ...overrides,
});

export const createMockNews = (overrides = {}) => ({
  id: 'news-1',
  title: 'Test News',
  slug: 'test-news',
  mainImage: 'https://example.com/news.jpg',
  content: 'Test news content',
  publishDate: new Date(),
  author: 'Test Author',
  tags: ['karting', 'news'],
  published: true,
  ...overrides,
});

export const createMockProduct = (overrides = {}) => ({
  id: 'product-1',
  name: 'Test Product',
  description: 'Test product description',
  price: 100,
  images: ['https://example.com/product.jpg'],
  featured: false,
  category: 'engines',
  ...overrides,
});

export const createMockPilot = (overrides = {}) => ({
  id: 'pilot-1',
  fullName: 'Test Pilot',
  number: 1,
  photo: 'https://example.com/pilot.jpg',
  teamId: 'team-1',
  status: 'active' as const,
  biography: 'Test pilot biography',
  ...overrides,
});

export const createMockTeam = (overrides = {}) => ({
  id: 'team-1',
  name: 'Test Team',
  logo: 'https://example.com/team.jpg',
  origin: 'Lima',
  colorHex: '#FF0000',
  status: 'active' as const,
  description: 'Test team description',
  ...overrides,
});

export const createMockTrack = (overrides = {}) => ({
  id: 'track-1',
  name: 'Test Track',
  location: 'Lima',
  layoutImage: 'https://example.com/track.jpg',
  model3dUrl: 'https://example.com/track.glb',
  length: 1200,
  turns: 12,
  description: 'Test track description',
  ...overrides,
});

// Mock API responses
export const mockApiResponse = (data: any, success = true) => ({
  ok: success,
  json: () => Promise.resolve({
    success,
    data: success ? data : null,
    error: success ? null : 'API Error',
  }),
});

// Mock fetch implementation
export const createMockFetch = (responses: Record<string, any>) => {
  return jest.fn().mockImplementation((url: string) => {
    for (const [pattern, response] of Object.entries(responses)) {
      if (url.includes(pattern)) {
        return Promise.resolve(mockApiResponse(response));
      }
    }
    return Promise.reject(new Error(`No mock response for ${url}`));
  });
};

// Performance testing utilities
export const measureRenderTime = async (renderFn: () => void) => {
  const start = performance.now();
  renderFn();
  const end = performance.now();
  return end - start;
};

// Accessibility testing utilities
export const checkAccessibility = async (container: HTMLElement) => {
  // Check for basic accessibility requirements
  const issues: string[] = [];
  
  // Check for alt text on images
  const images = container.querySelectorAll('img');
  images.forEach((img, index) => {
    if (!img.alt && !img.getAttribute('aria-label')) {
      issues.push(`Image ${index} missing alt text`);
    }
  });
  
  // Check for form labels
  const inputs = container.querySelectorAll('input, textarea, select');
  inputs.forEach((input, index) => {
    const id = input.id;
    const label = container.querySelector(`label[for="${id}"]`);
    const ariaLabel = input.getAttribute('aria-label');
    const ariaLabelledBy = input.getAttribute('aria-labelledby');
    
    if (!label && !ariaLabel && !ariaLabelledBy) {
      issues.push(`Input ${index} missing label`);
    }
  });
  
  // Check for heading hierarchy
  const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let previousLevel = 0;
  headings.forEach((heading, index) => {
    const level = parseInt(heading.tagName.charAt(1));
    if (level > previousLevel + 1) {
      issues.push(`Heading ${index} skips levels (h${previousLevel} to h${level})`);
    }
    previousLevel = level;
  });
  
  return issues;
};

// Animation testing utilities
export const waitForAnimation = (duration = 1000) => {
  return new Promise(resolve => setTimeout(resolve, duration));
};

// Mock intersection observer
export const mockIntersectionObserver = () => {
  const mockObserver = jest.fn();
  mockObserver.mockReturnValue({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  });
  window.IntersectionObserver = mockObserver;
  return mockObserver;
};

// Mock resize observer
export const mockResizeObserver = () => {
  const mockObserver = jest.fn();
  mockObserver.mockReturnValue({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  });
  window.ResizeObserver = mockObserver;
  return mockObserver;
};

// Mock media query
export const mockMediaQuery = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
};

// Mock local storage
export const mockLocalStorage = () => {
  const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
  });
  return localStorageMock;
};

// Mock session storage
export const mockSessionStorage = () => {
  const sessionStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };
  Object.defineProperty(window, 'sessionStorage', {
    value: sessionStorageMock
  });
  return sessionStorageMock;
};

// Mock geolocation
export const mockGeolocation = () => {
  const mockGeolocation = {
    getCurrentPosition: jest.fn(),
    watchPosition: jest.fn(),
    clearWatch: jest.fn(),
  };
  Object.defineProperty(navigator, 'geolocation', {
    value: mockGeolocation
  });
  return mockGeolocation;
};

// Test environment setup
export const setupTestEnvironment = () => {
  // Mock console methods to reduce noise in tests
  const originalError = console.error;
  const originalWarn = console.warn;
  
  beforeEach(() => {
    console.error = jest.fn();
    console.warn = jest.fn();
  });
  
  afterEach(() => {
    console.error = originalError;
    console.warn = originalWarn;
  });
  
  // Setup common mocks
  mockIntersectionObserver();
  mockResizeObserver();
  mockLocalStorage();
  mockSessionStorage();
  
  // Mock window.scrollTo
  window.scrollTo = jest.fn();
  
  // Mock requestAnimationFrame
  window.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 16));
  window.cancelAnimationFrame = jest.fn();
  
  // Mock URL.createObjectURL
  window.URL.createObjectURL = jest.fn(() => 'mock-url');
  window.URL.revokeObjectURL = jest.fn();
};