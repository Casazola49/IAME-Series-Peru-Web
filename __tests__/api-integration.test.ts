import { createMocks } from 'node-mocks-http';
import { GET as eventsGet, POST as eventsPost } from '@/app/api/events/route';
import { GET as newsGet, POST as newsPost } from '@/app/api/news/route';
import { GET as productsGet, POST as productsPost } from '@/app/api/products/route';
import { GET as pilotsGet } from '@/app/api/pilots/route';
import { GET as teamsGet } from '@/app/api/teams/route';
import { GET as tracksGet } from '@/app/api/tracks/route';

// Mock Firebase services
jest.mock('@/lib/firebase/services/events', () => ({
  getAllEvents: jest.fn(),
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

jest.mock('@/lib/firebase/services/news', () => ({
  getAllNews: jest.fn(),
  createNews: jest.fn(),
  updateNews: jest.fn(),
  deleteNews: jest.fn(),
}));

jest.mock('@/lib/firebase/services/products', () => ({
  getAllProducts: jest.fn(),
  createProduct: jest.fn(),
  updateProduct: jest.fn(),
  deleteProduct: jest.fn(),
}));

jest.mock('@/lib/firebase/services/pilots', () => ({
  getAllPilots: jest.fn(),
}));

jest.mock('@/lib/firebase/services/teams', () => ({
  getAllTeams: jest.fn(),
}));

jest.mock('@/lib/firebase/services/tracks', () => ({
  getAllTracks: jest.fn(),
}));

import * as eventsService from '@/lib/firebase/services/events';
import * as newsService from '@/lib/firebase/services/news';
import * as productsService from '@/lib/firebase/services/products';
import * as pilotsService from '@/lib/firebase/services/pilots';
import * as teamsService from '@/lib/firebase/services/teams';
import * as tracksService from '@/lib/firebase/services/tracks';

describe('API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Events API', () => {
    describe('GET /api/events', () => {
      it('returns events successfully', async () => {
        const mockEvents = [
          {
            id: '1',
            name: 'Test Event',
            date: new Date(),
            trackId: 'track-1',
            status: 'future'
          }
        ];

        (eventsService.getAllEvents as jest.Mock).mockResolvedValue(mockEvents);

        const { req } = createMocks({ method: 'GET' });
        const response = await eventsGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(mockEvents);
      });

      it('handles service errors', async () => {
        (eventsService.getAllEvents as jest.Mock).mockRejectedValue(new Error('Service error'));

        const { req } = createMocks({ method: 'GET' });
        const response = await eventsGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(500);
        expect(data.success).toBe(false);
        expect(data.error).toContain('Service error');
      });
    });

    describe('POST /api/events', () => {
      it('creates event successfully', async () => {
        const newEvent = {
          name: 'New Event',
          date: new Date().toISOString(),
          trackId: 'track-1',
          status: 'future'
        };

        const createdEvent = { id: '1', ...newEvent };
        (eventsService.createEvent as jest.Mock).mockResolvedValue(createdEvent);

        const { req } = createMocks({
          method: 'POST',
          body: newEvent,
        });

        const response = await eventsPost(req as any);
        const data = await response.json();

        expect(response.status).toBe(201);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(createdEvent);
      });

      it('validates required fields', async () => {
        const invalidEvent = {
          name: '', // Missing required field
          date: new Date().toISOString(),
          trackId: 'track-1',
          status: 'future'
        };

        const { req } = createMocks({
          method: 'POST',
          body: invalidEvent,
        });

        const response = await eventsPost(req as any);
        const data = await response.json();

        expect(response.status).toBe(400);
        expect(data.success).toBe(false);
        expect(data.error).toContain('validation');
      });
    });
  });

  describe('News API', () => {
    describe('GET /api/news', () => {
      it('returns news articles successfully', async () => {
        const mockNews = [
          {
            id: '1',
            title: 'Test Article',
            slug: 'test-article',
            content: 'Test content',
            publishDate: new Date(),
            published: true
          }
        ];

        (newsService.getAllNews as jest.Mock).mockResolvedValue(mockNews);

        const { req } = createMocks({ method: 'GET' });
        const response = await newsGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(mockNews);
      });
    });

    describe('POST /api/news', () => {
      it('creates news article successfully', async () => {
        const newArticle = {
          title: 'New Article',
          slug: 'new-article',
          content: 'Article content',
          mainImage: 'https://example.com/image.jpg',
          author: 'Test Author',
          tags: ['karting', 'news']
        };

        const createdArticle = { id: '1', ...newArticle };
        (newsService.createNews as jest.Mock).mockResolvedValue(createdArticle);

        const { req } = createMocks({
          method: 'POST',
          body: newArticle,
        });

        const response = await newsPost(req as any);
        const data = await response.json();

        expect(response.status).toBe(201);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(createdArticle);
      });
    });
  });

  describe('Products API', () => {
    describe('GET /api/products', () => {
      it('returns products successfully', async () => {
        const mockProducts = [
          {
            id: '1',
            name: 'Test Product',
            description: 'Test description',
            price: 100,
            images: ['https://example.com/image.jpg'],
            featured: true
          }
        ];

        (productsService.getAllProducts as jest.Mock).mockResolvedValue(mockProducts);

        const { req } = createMocks({ method: 'GET' });
        const response = await productsGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(mockProducts);
      });
    });

    describe('POST /api/products', () => {
      it('creates product successfully', async () => {
        const newProduct = {
          name: 'New Product',
          description: 'Product description',
          price: 150,
          images: ['https://example.com/image.jpg'],
          featured: false,
          category: 'engines'
        };

        const createdProduct = { id: '1', ...newProduct };
        (productsService.createProduct as jest.Mock).mockResolvedValue(createdProduct);

        const { req } = createMocks({
          method: 'POST',
          body: newProduct,
        });

        const response = await productsPost(req as any);
        const data = await response.json();

        expect(response.status).toBe(201);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(createdProduct);
      });
    });
  });

  describe('Pilots API', () => {
    describe('GET /api/pilots', () => {
      it('returns pilots successfully', async () => {
        const mockPilots = [
          {
            id: '1',
            fullName: 'Test Pilot',
            number: 1,
            photo: 'https://example.com/photo.jpg',
            teamId: 'team-1',
            status: 'active'
          }
        ];

        (pilotsService.getAllPilots as jest.Mock).mockResolvedValue(mockPilots);

        const { req } = createMocks({ method: 'GET' });
        const response = await pilotsGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(mockPilots);
      });
    });
  });

  describe('Teams API', () => {
    describe('GET /api/teams', () => {
      it('returns teams successfully', async () => {
        const mockTeams = [
          {
            id: '1',
            name: 'Test Team',
            logo: 'https://example.com/logo.jpg',
            origin: 'Lima',
            colorHex: '#FF0000',
            status: 'active'
          }
        ];

        (teamsService.getAllTeams as jest.Mock).mockResolvedValue(mockTeams);

        const { req } = createMocks({ method: 'GET' });
        const response = await teamsGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(mockTeams);
      });
    });
  });

  describe('Tracks API', () => {
    describe('GET /api/tracks', () => {
      it('returns tracks successfully', async () => {
        const mockTracks = [
          {
            id: '1',
            name: 'Test Track',
            location: 'Lima',
            layoutImage: 'https://example.com/layout.jpg',
            model3dUrl: 'https://example.com/model.glb',
            length: 1200,
            turns: 12
          }
        ];

        (tracksService.getAllTracks as jest.Mock).mockResolvedValue(mockTracks);

        const { req } = createMocks({ method: 'GET' });
        const response = await tracksGet(req as any);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.data).toEqual(mockTracks);
      });
    });
  });

  describe('Error Handling', () => {
    it('handles database connection errors', async () => {
      (eventsService.getAllEvents as jest.Mock).mockRejectedValue(
        new Error('Database connection failed')
      );

      const { req } = createMocks({ method: 'GET' });
      const response = await eventsGet(req as any);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
      expect(data.error).toContain('Database connection failed');
    });

    it('handles malformed request bodies', async () => {
      const { req } = createMocks({
        method: 'POST',
        body: 'invalid json',
      });

      const response = await eventsPost(req as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
    });

    it('handles missing required fields', async () => {
      const incompleteEvent = {
        name: 'Test Event'
        // Missing required fields
      };

      const { req } = createMocks({
        method: 'POST',
        body: incompleteEvent,
      });

      const response = await eventsPost(req as any);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain('validation');
    });
  });

  describe('Response Format', () => {
    it('returns consistent response format for success', async () => {
      const mockData = [{ id: '1', name: 'Test' }];
      (eventsService.getAllEvents as jest.Mock).mockResolvedValue(mockData);

      const { req } = createMocks({ method: 'GET' });
      const response = await eventsGet(req as any);
      const data = await response.json();

      expect(data).toHaveProperty('success');
      expect(data).toHaveProperty('data');
      expect(data).toHaveProperty('error');
      expect(data.success).toBe(true);
      expect(data.error).toBeNull();
    });

    it('returns consistent response format for errors', async () => {
      (eventsService.getAllEvents as jest.Mock).mockRejectedValue(new Error('Test error'));

      const { req } = createMocks({ method: 'GET' });
      const response = await eventsGet(req as any);
      const data = await response.json();

      expect(data).toHaveProperty('success');
      expect(data).toHaveProperty('data');
      expect(data).toHaveProperty('error');
      expect(data.success).toBe(false);
      expect(data.data).toBeNull();
      expect(data.error).toBeTruthy();
    });
  });
});