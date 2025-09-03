import { lazy, ComponentType } from 'react';

// Dynamic imports for code splitting
export const dynamicImports = {
  // 3D Components (heavy)
  Interactive3DKart: lazy(() => import('@/components/3d/Interactive3DKart')),
  Track3DViewer: lazy(() => import('@/components/3d/Track3DViewer')),
  
  // Animation Components (GSAP heavy)
  ScrollKartAnimation: lazy(() => import('@/components/animations/ScrollKartAnimation')),
  ScrollEffects: lazy(() => import('@/components/animations/ScrollEffects')),
  
  // Admin Components (only needed for admin users)
  AdminLayout: lazy(() => import('@/components/admin/AdminLayout')),
  EventForm: lazy(() => import('@/components/admin/EventForm')),
  NewsForm: lazy(() => import('@/components/admin/NewsForm')),
  ProductForm: lazy(() => import('@/components/admin/ProductForm')),
  PilotForm: lazy(() => import('@/components/admin/PilotForm')),
  TeamForm: lazy(() => import('@/components/admin/TeamForm')),
  TrackForm: lazy(() => import('@/components/admin/TrackForm')),
  
  // Media Components (can be heavy)
  MediaGallery: lazy(() => import('@/components/ui/MediaGallery')),
  EnhancedMediaGallery: lazy(() => import('@/components/ui/EnhancedMediaGallery')),
  PDFViewer: lazy(() => import('@/components/ui/PDFViewer')),
  
  // Rich Text Editor (heavy dependency)
  RichTextEditor: lazy(() => import('@/components/admin/RichTextEditor')),
};

// Bundle analysis helpers
export const bundleOptimization = {
  // Check if component should be loaded dynamically
  shouldLoadDynamically: (componentName: string): boolean => {
    const heavyComponents = [
      'Interactive3DKart',
      'Track3DViewer',
      'ScrollKartAnimation',
      'ScrollEffects',
      'MediaGallery',
      'EnhancedMediaGallery',
      'PDFViewer',
      'RichTextEditor',
    ];
    
    return heavyComponents.includes(componentName);
  },
  
  // Get loading priority for components
  getLoadingPriority: (componentName: string): 'high' | 'medium' | 'low' => {
    const highPriority = ['ScrollKartAnimation', 'ScrollEffects'];
    const mediumPriority = ['Interactive3DKart', 'MediaGallery'];
    
    if (highPriority.includes(componentName)) return 'high';
    if (mediumPriority.includes(componentName)) return 'medium';
    return 'low';
  },
  
  // Preload critical components
  preloadCriticalComponents: async () => {
    const criticalComponents = [
      'ScrollKartAnimation',
      'ScrollEffects',
    ];
    
    const preloadPromises = criticalComponents.map(async (componentName) => {
      try {
        const component = dynamicImports[componentName as keyof typeof dynamicImports];
        if (component) {
          await component;
        }
      } catch (error) {
        console.warn(`Failed to preload ${componentName}:`, error);
      }
    });
    
    await Promise.allSettled(preloadPromises);
  },
};

// Resource hints for performance
export const resourceHints = {
  // DNS prefetch for external resources
  dnsPrefetch: [
    'https://res.cloudinary.com',
    'https://firebasestorage.googleapis.com',
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
    'https://www.google-analytics.com',
    'https://www.googletagmanager.com',
  ],
  
  // Preconnect to critical resources
  preconnect: [
    'https://res.cloudinary.com',
    'https://firebasestorage.googleapis.com',
    'https://fonts.googleapis.com',
  ],
  
  // Preload critical resources
  preload: [
    { href: '/images/hero-bg.jpg', as: 'image', type: 'image/jpeg' },
    { href: '/images/logo.png', as: 'image', type: 'image/png' },
  ],
};

// Tree shaking helpers
export const treeShaking = {
  // Import only needed GSAP modules
  gsapModules: {
    core: () => import('gsap/dist/gsap'),
    scrollTrigger: () => import('gsap/dist/ScrollTrigger'),
    textPlugin: () => import('gsap/dist/TextPlugin'),
    morphSVG: () => import('gsap/dist/MorphSVGPlugin'),
  },
  
  // Import only needed Three.js modules
  threeModules: {
    core: () => import('three'),
    gltfLoader: () => import('three/examples/jsm/loaders/GLTFLoader'),
    orbitControls: () => import('three/examples/jsm/controls/OrbitControls'),
  },
  
  // Import only needed utility functions
  utilityModules: {
    dateUtils: () => import('date-fns/format'),
    validation: () => import('zod'),
    classNames: () => import('clsx'),
  },
};

// Performance monitoring
export const performanceMonitoring = {
  // Measure component loading time
  measureComponentLoad: (componentName: string) => {
    const startTime = performance.now();
    
    return {
      end: () => {
        const endTime = performance.now();
        const loadTime = endTime - startTime;
        
        if (process.env.NODE_ENV === 'development') {
          console.log(`${componentName} loaded in ${loadTime.toFixed(2)}ms`);
        }
        
        // Send to analytics in production
        if (process.env.NODE_ENV === 'production' && window.gtag) {
          window.gtag('event', 'component_load_time', {
            component_name: componentName,
            load_time: Math.round(loadTime),
          });
        }
        
        return loadTime;
      },
    };
  },
  
  // Monitor bundle size impact
  trackBundleMetrics: () => {
    if (typeof window !== 'undefined' && 'performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      const metrics = {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        firstPaint: 0,
        firstContentfulPaint: 0,
      };
      
      // Get paint metrics
      const paintEntries = performance.getEntriesByType('paint');
      paintEntries.forEach((entry) => {
        if (entry.name === 'first-paint') {
          metrics.firstPaint = entry.startTime;
        } else if (entry.name === 'first-contentful-paint') {
          metrics.firstContentfulPaint = entry.startTime;
        }
      });
      
      return metrics;
    }
    
    return null;
  },
};

// Webpack bundle analyzer helper (development only)
export const bundleAnalysis = {
  // Analyze bundle composition
  analyzeBundleComposition: () => {
    if (process.env.NODE_ENV === 'development') {
      console.group('Bundle Analysis');
      console.log('Heavy dependencies detected:');
      console.log('- Three.js and React Three Fiber');
      console.log('- GSAP animation library');
      console.log('- Firebase SDK');
      console.log('- Cloudinary SDK');
      console.groupEnd();
    }
  },
  
  // Suggest optimizations
  suggestOptimizations: () => {
    if (process.env.NODE_ENV === 'development') {
      console.group('Optimization Suggestions');
      console.log('1. Use dynamic imports for 3D components');
      console.log('2. Lazy load admin components');
      console.log('3. Split GSAP modules by usage');
      console.log('4. Implement route-based code splitting');
      console.groupEnd();
    }
  },
};

// Export all optimization utilities
export default {
  dynamicImports,
  bundleOptimization,
  resourceHints,
  treeShaking,
  performanceMonitoring,
  bundleAnalysis,
};