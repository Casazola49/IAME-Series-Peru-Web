import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';

// Mock Next.js server components
jest.mock('next/server', () => ({
  NextResponse: {
    json: jest.fn((data, init) => ({
      json: async () => data,
      status: init?.status || 200,
    })),
  },
}));

// Mock Firebase Admin SDK
jest.mock('firebase-admin/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  cert: jest.fn(),
}));

jest.mock('firebase-admin/auth', () => ({
  getAuth: jest.fn(() => ({
    verifyIdToken: jest.fn(),
    getUser: jest.fn(),
  })),
}));

// Mock Firebase Client SDK
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
}));

jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  getDocs: jest.fn(),
  getDoc: jest.fn(),
  addDoc: jest.fn(),
  updateDoc: jest.fn(),
  deleteDoc: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  orderBy: jest.fn(),
  limit: jest.fn(),
  Timestamp: {
    fromDate: jest.fn((date) => ({ toDate: () => date })),
  },
}));

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
}));

jest.mock('firebase/storage', () => ({
  getStorage: jest.fn(),
}));

describe('API Routes', () => {
  beforeAll(() => {
    // Set up environment variables for testing
    process.env.FIREBASE_PROJECT_ID = 'test-project';
    process.env.FIREBASE_CLIENT_EMAIL = 'test@test.com';
    process.env.FIREBASE_PRIVATE_KEY = 'test-key';
    process.env.ADMIN_EMAILS = 'admin@test.com';
  });

  describe('Firestore Services', () => {
    it('should export all services', async () => {
      const services = await import('../lib/firebase/services');
      
      expect(services.eventsService).toBeDefined();
      expect(services.newsService).toBeDefined();
      expect(services.productsService).toBeDefined();
      expect(services.pilotsService).toBeDefined();
      expect(services.teamsService).toBeDefined();
      expect(services.tracksService).toBeDefined();
    });

    it('should have COLLECTIONS constant', async () => {
      const { COLLECTIONS } = await import('../lib/firebase/services');
      
      expect(COLLECTIONS.EVENTS).toBe('events');
      expect(COLLECTIONS.NEWS).toBe('news');
      expect(COLLECTIONS.PRODUCTS).toBe('products');
      expect(COLLECTIONS.PILOTS).toBe('pilots');
      expect(COLLECTIONS.TEAMS).toBe('teams');
      expect(COLLECTIONS.TRACKS).toBe('tracks');
    });
  });

  describe('Validation Schemas', () => {
    it('should validate event data correctly', async () => {
      const { validateEvent } = await import('../lib/utils/validation');
      
      const validEvent = {
        name: 'Test Event',
        date: new Date(),
        trackId: 'track-1',
        status: 'future' as const,
      };

      expect(() => validateEvent(validEvent)).not.toThrow();
    });

    it('should validate news data correctly', async () => {
      const { validateNews } = await import('../lib/utils/validation');
      
      const validNews = {
        title: 'Test News',
        slug: 'test-news',
        mainImage: 'https://example.com/image.jpg',
        content: 'Test content',
        publishDate: new Date(),
        author: 'Test Author',
        tags: ['test'],
        published: true,
      };

      expect(() => validateNews(validNews)).not.toThrow();
    });

    it('should validate product data correctly', async () => {
      const { validateProduct } = await import('../lib/utils/validation');
      
      const validProduct = {
        name: 'Test Product',
        description: 'Test description',
        price: 100,
        images: ['https://example.com/image.jpg'],
        featured: false,
        category: 'test-category',
      };

      expect(() => validateProduct(validProduct)).not.toThrow();
    });
  });

  describe('API Helpers', () => {
    it('should create success response correctly', async () => {
      const { createSuccessResponse, HTTP_STATUS } = await import('../lib/utils/api-helpers');
      
      const response = createSuccessResponse({ test: 'data' }, 'Success message');
      const responseData = await response.json();
      
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(responseData.success).toBe(true);
      expect(responseData.data).toEqual({ test: 'data' });
      expect(responseData.message).toBe('Success message');
    });

    it('should create error response correctly', async () => {
      const { createErrorResponse, HTTP_STATUS } = await import('../lib/utils/api-helpers');
      
      const response = createErrorResponse('Error message', HTTP_STATUS.BAD_REQUEST, 'ERROR_CODE');
      const responseData = await response.json();
      
      expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
      expect(responseData.success).toBe(false);
      expect(responseData.error).toBe('Error message');
      expect(responseData.code).toBe('ERROR_CODE');
    });
  });

  afterAll(() => {
    // Clean up
    jest.clearAllMocks();
  });
});