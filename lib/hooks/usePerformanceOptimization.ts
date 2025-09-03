'use client';

import { useEffect, useState, useCallback } from 'react';
import { bundleOptimization, performanceMonitoring } from '@/lib/utils/bundle-optimization';

interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  memoryUsage?: number;
  connectionType?: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
}

export function usePerformanceOptimization() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isLowEndDevice, setIsLowEndDevice] = useState(false);
  const [shouldOptimize, setShouldOptimize] = useState(false);

  // Detect device capabilities
  const detectDeviceCapabilities = useCallback(() => {
    if (typeof window === 'undefined') return;

    const userAgent = navigator.userAgent;
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    // Detect device type
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const isTablet = /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)/i.test(userAgent);
    
    let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop';
    if (isMobile && !isTablet) deviceType = 'mobile';
    else if (isTablet) deviceType = 'tablet';

    // Check for low-end device indicators
    const hardwareConcurrency = navigator.hardwareConcurrency || 1;
    const deviceMemory = (navigator as any).deviceMemory || 1;
    const effectiveType = connection?.effectiveType || '4g';
    
    const isLowEnd = 
      hardwareConcurrency <= 2 || 
      deviceMemory <= 2 || 
      effectiveType === 'slow-2g' || 
      effectiveType === '2g' ||
      effectiveType === '3g';

    setIsLowEndDevice(isLowEnd);
    setShouldOptimize(isLowEnd || deviceType === 'mobile');

    return {
      deviceType,
      isLowEnd,
      hardwareConcurrency,
      deviceMemory,
      connectionType: effectiveType,
    };
  }, []);

  // Measure performance metrics
  const measurePerformance = useCallback(() => {
    if (typeof window === 'undefined') return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paintEntries = performance.getEntriesByType('paint');
    
    let firstContentfulPaint = 0;
    paintEntries.forEach((entry) => {
      if (entry.name === 'first-contentful-paint') {
        firstContentfulPaint = entry.startTime;
      }
    });

    const loadTime = navigation.loadEventEnd - navigation.loadEventStart;
    const renderTime = firstContentfulPaint;
    
    // Get memory usage if available
    const memoryInfo = (performance as any).memory;
    const memoryUsage = memoryInfo ? memoryInfo.usedJSHeapSize / 1024 / 1024 : undefined;

    const deviceCapabilities = detectDeviceCapabilities();
    
    const performanceMetrics: PerformanceMetrics = {
      loadTime,
      renderTime,
      memoryUsage,
      connectionType: deviceCapabilities?.connectionType,
      deviceType: deviceCapabilities?.deviceType || 'desktop',
    };

    setMetrics(performanceMetrics);
    return performanceMetrics;
  }, [detectDeviceCapabilities]);

  // Optimize based on device capabilities
  const getOptimizationConfig = useCallback(() => {
    return {
      // Reduce animation complexity for low-end devices
      enableComplexAnimations: !isLowEndDevice,
      
      // Reduce 3D quality for mobile/low-end devices
      reduce3DQuality: shouldOptimize,
      
      // Enable lazy loading for non-critical components
      enableLazyLoading: true,
      
      // Reduce image quality for slow connections
      imageQuality: isLowEndDevice ? 60 : 85,
      
      // Disable non-essential features
      disableParticles: isLowEndDevice,
      disableBackgroundEffects: isLowEndDevice,
      
      // Preload strategy
      preloadStrategy: isLowEndDevice ? 'minimal' : 'aggressive',
    };
  }, [isLowEndDevice, shouldOptimize]);

  // Preload critical components based on device capabilities
  const preloadCriticalComponents = useCallback(async () => {
    const config = getOptimizationConfig();
    
    if (config.preloadStrategy === 'aggressive') {
      await bundleOptimization.preloadCriticalComponents();
    }
  }, [getOptimizationConfig]);

  // Monitor component loading performance
  const trackComponentLoad = useCallback((componentName: string) => {
    return performanceMonitoring.measureComponentLoad(componentName);
  }, []);

  // Report performance metrics
  const reportMetrics = useCallback((customMetrics?: Record<string, number>) => {
    if (typeof window === 'undefined' || !window.gtag) return;

    const allMetrics = { ...metrics, ...customMetrics };
    
    window.gtag('event', 'performance_metrics', {
      custom_map: {
        load_time: allMetrics.loadTime,
        render_time: allMetrics.renderTime,
        memory_usage: allMetrics.memoryUsage,
        device_type: allMetrics.deviceType,
        connection_type: allMetrics.connectionType,
      },
    });
  }, [metrics]);

  useEffect(() => {
    // Initial device capability detection
    detectDeviceCapabilities();
    
    // Measure performance after component mount
    const timer = setTimeout(() => {
      measurePerformance();
    }, 1000);

    return () => clearTimeout(timer);
  }, [detectDeviceCapabilities, measurePerformance]);

  return {
    metrics,
    isLowEndDevice,
    shouldOptimize,
    getOptimizationConfig,
    preloadCriticalComponents,
    trackComponentLoad,
    reportMetrics,
    measurePerformance,
  };
}

// Performance optimization context
export interface PerformanceContextValue {
  isLowEndDevice: boolean;
  shouldOptimize: boolean;
  optimizationConfig: ReturnType<typeof usePerformanceOptimization>['getOptimizationConfig'];
  trackComponentLoad: (componentName: string) => { end: () => number };
}

export default usePerformanceOptimization;