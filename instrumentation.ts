export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Server-side instrumentation
    const { performance } = await import('perf_hooks');
    
    // Monitor API response times
    const originalFetch = global.fetch;
    global.fetch = async (...args) => {
      const start = performance.now();
      try {
        const response = await originalFetch(...args);
        const duration = performance.now() - start;
        
        // Log slow API calls (> 1000ms)
        if (duration > 1000) {
          console.warn(`Slow API call detected: ${args[0]} took ${duration.toFixed(2)}ms`);
        }
        
        return response;
      } catch (error) {
        const duration = performance.now() - start;
        console.error(`API call failed: ${args[0]} after ${duration.toFixed(2)}ms`, error);
        throw error;
      }
    };

    // Monitor memory usage
    setInterval(() => {
      const memUsage = process.memoryUsage();
      const memUsageMB = {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
      };
      
      // Log if memory usage is high (> 500MB)
      if (memUsageMB.heapUsed > 500) {
        console.warn('High memory usage detected:', memUsageMB);
      }
    }, 60000); // Check every minute
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    // Edge runtime instrumentation
    console.log('Edge runtime instrumentation initialized');
  }
}