// Monitoring and Analytics Configuration
// This file contains configuration for various monitoring tools

const monitoringConfig = {
  // Vercel Analytics Configuration
  vercel: {
    enabled: process.env.NODE_ENV === 'production',
    debug: process.env.NODE_ENV === 'development',
  },

  // Google Analytics Configuration
  googleAnalytics: {
    enabled: process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GA_ID,
    measurementId: process.env.NEXT_PUBLIC_GA_ID,
    config: {
      page_title: 'IAME Series Perú',
      custom_map: {
        custom_parameter_1: 'page_type',
        custom_parameter_2: 'user_type',
      },
    },
  },

  // Performance Monitoring
  performance: {
    // Core Web Vitals thresholds
    coreWebVitals: {
      lcp: 2500, // Largest Contentful Paint (ms)
      fid: 100,  // First Input Delay (ms)
      cls: 0.1,  // Cumulative Layout Shift
      fcp: 1800, // First Contentful Paint (ms)
      ttfb: 600, // Time to First Byte (ms)
    },
    
    // 3D Performance thresholds
    threejs: {
      targetFPS: 60,
      minFPS: 30,
      maxMemoryUsage: 100, // MB
      maxDrawCalls: 1000,
    },
    
    // Animation Performance
    animations: {
      targetFPS: 60,
      maxJankTime: 16.67, // ms (60fps = 16.67ms per frame)
      scrollThrottleDelay: 16, // ms
    },
  },

  // Error Monitoring
  errorMonitoring: {
    // Sentry Configuration (if using)
    sentry: {
      enabled: false, // Set to true if using Sentry
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    },
    
    // Custom error tracking
    custom: {
      enabled: true,
      logToConsole: process.env.NODE_ENV === 'development',
      reportToAPI: process.env.NODE_ENV === 'production',
    },
  },

  // API Monitoring
  api: {
    // Response time thresholds (ms)
    responseTimeThresholds: {
      fast: 200,
      acceptable: 1000,
      slow: 3000,
    },
    
    // Rate limiting
    rateLimiting: {
      enabled: process.env.NODE_ENV === 'production',
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 100, // per window
    },
  },

  // Firebase Monitoring
  firebase: {
    // Firestore monitoring
    firestore: {
      maxReadOperations: 50000, // per day
      maxWriteOperations: 20000, // per day
      maxDeleteOperations: 20000, // per day
    },
    
    // Storage monitoring
    storage: {
      maxBandwidth: 1000, // GB per month
      maxOperations: 50000, // per day
    },
    
    // Authentication monitoring
    auth: {
      maxUsers: 1000,
      maxSignIns: 10000, // per month
    },
  },

  // Cloudinary Monitoring
  cloudinary: {
    maxTransformations: 25000, // per month
    maxBandwidth: 25, // GB per month
    maxStorage: 25, // GB
  },

  // Alerts Configuration
  alerts: {
    email: {
      enabled: true,
      recipients: process.env.ADMIN_EMAILS?.split(',') || [],
    },
    
    thresholds: {
      errorRate: 0.05, // 5% error rate
      responseTime: 3000, // 3 seconds
      availability: 0.99, // 99% uptime
      coreWebVitals: {
        lcp: 4000, // Alert if LCP > 4s
        fid: 300,  // Alert if FID > 300ms
        cls: 0.25, // Alert if CLS > 0.25
      },
    },
  },

  // Health Checks
  healthChecks: {
    enabled: true,
    interval: 5 * 60 * 1000, // 5 minutes
    endpoints: [
      '/api/health',
      '/api/events',
      '/api/news',
    ],
    timeout: 10000, // 10 seconds
  },
};

module.exports = monitoringConfig;