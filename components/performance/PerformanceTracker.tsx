'use client';

import React, { useEffect } from 'react';
import usePerformanceOptimization from '@/lib/hooks/usePerformanceOptimization';

interface PerformanceTrackerProps {
  pageName: string;
  trackingEnabled?: boolean;
}

export default function PerformanceTracker({ 
  pageName, 
  trackingEnabled = true 
}: PerformanceTrackerProps) {
  const { 
    metrics, 
    reportMetrics, 
    measurePerformance,
    isLowEndDevice,
    shouldOptimize 
  } = usePerformanceOptimization();

  useEffect(() => {
    if (!trackingEnabled) return;

    // Measure initial performance
    const initialMetrics = measurePerformance();
    
    // Track Core Web Vitals
    const trackWebVitals = () => {
      // Largest Contentful Paint (LCP)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        
        if (window.gtag) {
          window.gtag('event', 'web_vitals', {
            name: 'LCP',
            value: Math.round(lastEntry.startTime),
            page: pageName,
            device_type: isLowEndDevice ? 'low_end' : 'standard',
          });
        }
      }).observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay (FID)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (window.gtag) {
            window.gtag('event', 'web_vitals', {
              name: 'FID',
              value: Math.round(entry.processingStart - entry.startTime),
              page: pageName,
              device_type: isLowEndDevice ? 'low_end' : 'standard',
            });
          }
        });
      }).observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        
        if (window.gtag) {
          window.gtag('event', 'web_vitals', {
            name: 'CLS',
            value: Math.round(clsValue * 1000),
            page: pageName,
            device_type: isLowEndDevice ? 'low_end' : 'standard',
          });
        }
      }).observe({ entryTypes: ['layout-shift'] });
    };

    // Track resource loading performance
    const trackResourcePerformance = () => {
      const resources = performance.getEntriesByType('resource');
      const slowResources = resources.filter((resource) => resource.duration > 1000);
      
      if (slowResources.length > 0 && window.gtag) {
        window.gtag('event', 'slow_resources', {
          count: slowResources.length,
          page: pageName,
          resources: slowResources.map(r => r.name).slice(0, 5).join(','),
        });
      }
    };

    // Track JavaScript errors
    const trackJSErrors = () => {
      window.addEventListener('error', (event) => {
        if (window.gtag) {
          window.gtag('event', 'javascript_error', {
            error_message: event.message,
            error_filename: event.filename,
            error_line: event.lineno,
            page: pageName,
          });
        }
      });

      window.addEventListener('unhandledrejection', (event) => {
        if (window.gtag) {
          window.gtag('event', 'promise_rejection', {
            error_message: event.reason?.message || 'Unknown promise rejection',
            page: pageName,
          });
        }
      });
    };

    // Initialize tracking
    if (typeof window !== 'undefined') {
      trackWebVitals();
      trackResourcePerformance();
      trackJSErrors();
    }

    // Report custom metrics after page load
    const reportTimer = setTimeout(() => {
      reportMetrics({
        page_name: pageName,
        is_low_end_device: isLowEndDevice ? 1 : 0,
        should_optimize: shouldOptimize ? 1 : 0,
      });
    }, 2000);

    return () => {
      clearTimeout(reportTimer);
    };
  }, [
    pageName, 
    trackingEnabled, 
    measurePerformance, 
    reportMetrics, 
    isLowEndDevice, 
    shouldOptimize
  ]);

  // Development mode performance warnings
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && metrics) {
      const warnings = [];
      
      if (metrics.loadTime > 3000) {
        warnings.push(`Slow page load time: ${metrics.loadTime.toFixed(0)}ms`);
      }
      
      if (metrics.renderTime > 2500) {
        warnings.push(`Slow first contentful paint: ${metrics.renderTime.toFixed(0)}ms`);
      }
      
      if (metrics.memoryUsage && metrics.memoryUsage > 50) {
        warnings.push(`High memory usage: ${metrics.memoryUsage.toFixed(1)}MB`);
      }
      
      if (warnings.length > 0) {
        console.group(`Performance Warnings - ${pageName}`);
        warnings.forEach(warning => console.warn(warning));
        console.groupEnd();
      }
    }
  }, [metrics, pageName]);

  // Don't render anything in production
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  // Development mode performance display
  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-2 rounded text-xs font-mono z-50 max-w-xs">
      <div className="font-bold mb-1">{pageName} Performance</div>
      {metrics && (
        <div className="space-y-1">
          <div>Load: {metrics.loadTime.toFixed(0)}ms</div>
          <div>Render: {metrics.renderTime.toFixed(0)}ms</div>
          {metrics.memoryUsage && (
            <div>Memory: {metrics.memoryUsage.toFixed(1)}MB</div>
          )}
          <div>Device: {isLowEndDevice ? 'Low-end' : 'Standard'}</div>
          <div>Connection: {metrics.connectionType || 'Unknown'}</div>
        </div>
      )}
    </div>
  );
}