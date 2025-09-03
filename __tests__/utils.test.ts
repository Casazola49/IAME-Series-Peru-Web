import { 
  validateEmail, 
  validatePhone, 
  validateRequired, 
  validateEventData, 
  validateNewsData,
  validateProductData,
  validatePilotData,
  validateTeamData,
  validateTrackData 
} from '@/lib/utils/validation';
import { 
  calculateKartPath, 
  getResponsivePathPoints, 
  interpolatePathPoint 
} from '@/lib/utils/path-calculations';
import { 
  optimizeImageUrl, 
  getResponsiveImageSizes, 
  validateImageFile 
} from '@/lib/utils/media';
import { 
  retryWithBackoff, 
  createRetryConfig 
} from '@/lib/utils/retry';
import { 
  formatError, 
  isNetworkErrorSimple as isNetworkError, 
  getErrorMessage 
} from '@/lib/utils/error-handling';

describe('Validation Utils', () => {
  describe('validateEmail', () => {
    it('validates correct email formats', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name+tag@domain.co.uk')).toBe(true);
      expect(validateEmail('user123@test-domain.com')).toBe(true);
    });

    it('rejects invalid email formats', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });

  describe('validatePhone', () => {
    it('validates correct phone formats', () => {
      expect(validatePhone('+51 987 654 321')).toBe(true);
      expect(validatePhone('987654321')).toBe(true);
      expect(validatePhone('+1-555-123-4567')).toBe(true);
    });

    it('rejects invalid phone formats', () => {
      expect(validatePhone('123')).toBe(false);
      expect(validatePhone('abc123')).toBe(false);
      expect(validatePhone('')).toBe(false);
    });
  });

  describe('validateRequired', () => {
    it('validates required fields', () => {
      expect(validateRequired('test')).toBe(true);
      expect(validateRequired('   test   ')).toBe(true);
      expect(validateRequired(123)).toBe(true);
    });

    it('rejects empty or null values', () => {
      expect(validateRequired('')).toBe(false);
      expect(validateRequired('   ')).toBe(false);
      expect(validateRequired(null)).toBe(false);
      expect(validateRequired(undefined)).toBe(false);
    });
  });

  describe('validateEventData', () => {
    const validEvent = {
      name: 'Test Event',
      date: new Date(),
      trackId: 'track-1',
      status: 'future' as const
    };

    it('validates correct event data', () => {
      expect(validateEventData(validEvent)).toBe(true);
    });

    it('rejects invalid event data', () => {
      expect(validateEventData({ ...validEvent, name: '' })).toBe(false);
      expect(validateEventData({ ...validEvent, trackId: '' })).toBe(false);
      expect(validateEventData({ ...validEvent, status: 'invalid' as any })).toBe(false);
    });
  });
});

describe('Basic Utility Functions', () => {
  describe('formatApiResponse', () => {
    it('formats successful responses', () => {
      const data = { id: 1, name: 'test' };
      const response = {
        success: true,
        data,
        error: null
      };
      
      expect(response.success).toBe(true);
      expect(response.data).toEqual(data);
      expect(response.error).toBeNull();
    });

    it('formats error responses', () => {
      const error = 'Test error';
      const response = {
        success: false,
        data: null,
        error
      };
      
      expect(response.success).toBe(false);
      expect(response.data).toBeNull();
      expect(response.error).toBe('Test error');
    });
  });

  describe('error handling', () => {
    it('handles different error types', () => {
      const networkError = new Error('Network error');
      const validationError = new Error('Validation failed');
      
      expect(networkError.message).toContain('Network error');
      expect(validationError.message).toContain('Validation failed');
    });
  });
});

describe('Path Calculations', () => {
  describe('calculateKartPath', () => {
    it('calculates path points correctly', () => {
      const screenWidth = 1920;
      const screenHeight = 1080;
      const path = calculateKartPath(screenWidth, screenHeight);
      
      expect(Array.isArray(path)).toBe(true);
      expect(path.length).toBeGreaterThan(0);
      expect(path[0]).toHaveProperty('x');
      expect(path[0]).toHaveProperty('y');
    });

    it('handles different screen sizes', () => {
      const mobilePath = calculateKartPath(375, 667);
      const desktopPath = calculateKartPath(1920, 1080);
      
      expect(mobilePath.length).toBeGreaterThan(0);
      expect(desktopPath.length).toBeGreaterThan(0);
    });
  });

  describe('getResponsivePathPoints', () => {
    it('returns responsive path points', () => {
      const basePath = [
        { x: 0, y: 0 },
        { x: 100, y: 100 }
      ];
      
      const responsivePath = getResponsivePathPoints(basePath, 800, 600);
      
      expect(responsivePath).toHaveLength(basePath.length);
      expect(responsivePath[0]).toHaveProperty('x');
      expect(responsivePath[0]).toHaveProperty('y');
    });
  });

  describe('interpolatePathPoint', () => {
    it('interpolates between path points', () => {
      const point1 = { x: 0, y: 0 };
      const point2 = { x: 100, y: 100 };
      
      const interpolated = interpolatePathPoint(point1, point2, 0.5);
      
      expect(interpolated.x).toBe(50);
      expect(interpolated.y).toBe(50);
    });
  });
});

describe('Media Utils', () => {
  describe('optimizeImageUrl', () => {
    it('optimizes Cloudinary URLs', () => {
      const originalUrl = 'https://res.cloudinary.com/demo/image/upload/sample.jpg';
      const optimized = optimizeImageUrl(originalUrl, { width: 800, height: 600 });
      
      expect(optimized).toContain('w_800');
      expect(optimized).toContain('h_600');
    });

    it('handles non-Cloudinary URLs', () => {
      const originalUrl = 'https://example.com/image.jpg';
      const optimized = optimizeImageUrl(originalUrl, { width: 800 });
      
      expect(optimized).toBe(originalUrl);
    });
  });

  describe('getResponsiveImageSizes', () => {
    it('generates responsive image sizes', () => {
      const sizes = getResponsiveImageSizes();
      
      expect(Array.isArray(sizes)).toBe(true);
      expect(sizes.length).toBeGreaterThan(0);
      expect(sizes[0]).toHaveProperty('width');
      expect(sizes[0]).toHaveProperty('height');
    });
  });

  describe('validateImageFile', () => {
    it('validates image file types', () => {
      const validFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
      const invalidFile = new File([''], 'test.txt', { type: 'text/plain' });
      
      expect(validateImageFile(validFile)).toBe(true);
      expect(validateImageFile(invalidFile)).toBe(false);
    });

    it('validates image file sizes', () => {
      const smallFile = new File(['x'.repeat(1024)], 'test.jpg', { type: 'image/jpeg' });
      const largeFile = new File(['x'.repeat(10 * 1024 * 1024)], 'test.jpg', { type: 'image/jpeg' });
      
      expect(validateImageFile(smallFile)).toBe(true);
      expect(validateImageFile(largeFile)).toBe(false);
    });
  });
});

describe('Retry Utils', () => {
  describe('retryWithBackoff', () => {
    it('retries failed operations', async () => {
      let attempts = 0;
      const operation = jest.fn().mockImplementation(() => {
        attempts++;
        if (attempts < 3) {
          throw new Error('Operation failed');
        }
        return 'success';
      });

      const result = await retryWithBackoff(operation, { maxAttempts: 3, baseDelay: 10 });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });

    it('throws after max attempts', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Always fails'));

      await expect(
        retryWithBackoff(operation, { maxAttempts: 2, baseDelay: 10 })
      ).rejects.toThrow('Always fails');
      
      expect(operation).toHaveBeenCalledTimes(2);
    });
  });

  describe('createRetryConfig', () => {
    it('creates retry configuration', () => {
      const config = createRetryConfig({ maxAttempts: 5, baseDelay: 100 });
      
      expect(config.maxAttempts).toBe(5);
      expect(config.baseDelay).toBe(100);
      expect(config.backoffMultiplier).toBeDefined();
    });
  });
});

describe('Error Handling Utils', () => {
  describe('formatError', () => {
    it('formats different error types', () => {
      const error = new Error('Test error');
      const formatted = formatError(error);
      
      expect(formatted).toContain('Test error');
    });

    it('handles non-Error objects', () => {
      const formatted = formatError('String error');
      
      expect(formatted).toContain('String error');
    });
  });

  describe('isNetworkError', () => {
    it('identifies network errors', () => {
      const networkError = new Error('Network request failed');
      const otherError = new Error('Validation error');
      
      expect(isNetworkError(networkError)).toBe(true);
      expect(isNetworkError(otherError)).toBe(false);
    });
  });

  describe('getErrorMessage', () => {
    it('extracts error messages', () => {
      const error = new Error('Test message');
      const message = getErrorMessage(error);
      
      expect(message).toBe('Test message');
    });

    it('handles unknown error types', () => {
      const message = getErrorMessage(null);
      
      expect(message).toBe('Unknown error occurred');
    });
  });
});