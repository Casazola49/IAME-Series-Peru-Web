'use client';

import { gsap } from 'gsap';

export class PerformanceOptimizer {
  private static rafId: number | null = null;
  private static isThrottling = false;

  static throttleAnimation(callback: () => void, delay: number = 16): void {
    if (this.isThrottling) return;
    
    this.isThrottling = true;
    
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
    
    this.rafId = requestAnimationFrame(() => {
      callback();
      setTimeout(() => {
        this.isThrottling = false;
      }, delay);
    });
  }

  static debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  static optimizeGSAP(): void {
    // Set GSAP to use CSS transforms for better performance
    gsap.config({
      force3D: true,
      nullTargetWarn: false
    });

    // Enable hardware acceleration
    gsap.set('*', { force3D: true });
  }

  static checkDeviceCapabilities(): {
    supportsWebGL: boolean;
    supportsHardwareAcceleration: boolean;
    devicePixelRatio: number;
    isLowEndDevice: boolean;
  } {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    const supportsWebGL = !!gl;
    const devicePixelRatio = window.devicePixelRatio || 1;
    
    // Simple heuristic for low-end device detection
    const isLowEndDevice = (
      navigator.hardwareConcurrency <= 2 ||
      devicePixelRatio < 2 ||
      !supportsWebGL
    );

    return {
      supportsWebGL,
      supportsHardwareAcceleration: supportsWebGL,
      devicePixelRatio,
      isLowEndDevice
    };
  }

  static createIntersectionObserver(
    callback: (entries: IntersectionObserverEntry[]) => void,
    options?: IntersectionObserverInit
  ): IntersectionObserver {
    const defaultOptions: IntersectionObserverInit = {
      root: null,
      rootMargin: '50px',
      threshold: 0.1,
      ...options
    };

    return new IntersectionObserver(callback, defaultOptions);
  }

  static preloadCriticalAssets(urls: string[]): Promise<void[]> {
    const promises = urls.map(url => {
      return new Promise<void>((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = url;
        link.onload = () => resolve();
        link.onerror = () => reject(new Error(`Failed to preload ${url}`));
        document.head.appendChild(link);
      });
    });

    return Promise.all(promises);
  }

  static measurePerformance(name: string, fn: () => void): number {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${name} took ${duration.toFixed(2)}ms`);
    }
    
    return duration;
  }
}