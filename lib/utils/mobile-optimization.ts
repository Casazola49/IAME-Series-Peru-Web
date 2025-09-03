'use client';

// Mobile performance optimization utilities
export class MobileOptimizer {
  private static isLowEndDevice(): boolean {
    if (typeof navigator === 'undefined') return false;
    
    // Check for low-end device indicators
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    const hardwareConcurrency = navigator.hardwareConcurrency || 1;
    const deviceMemory = (navigator as any).deviceMemory || 1;
    
    // Consider device low-end if:
    // - Less than 4 CPU cores
    // - Less than 2GB RAM
    // - Slow connection
    const isLowEnd = hardwareConcurrency < 4 || 
                     deviceMemory < 2 || 
                     (connection && connection.effectiveType && 
                      ['slow-2g', '2g', '3g'].includes(connection.effectiveType));
    
    return isLowEnd;
  }

  static getOptimizationLevel(): 'high' | 'medium' | 'low' {
    if (typeof window === 'undefined') return 'medium';
    
    const isLowEnd = this.isLowEndDevice();
    const isMobile = window.innerWidth <= 768;
    
    if (isLowEnd || (isMobile && window.devicePixelRatio > 2)) {
      return 'low';
    } else if (isMobile) {
      return 'medium';
    }
    
    return 'high';
  }

  static getAnimationConfig() {
    const level = this.getOptimizationLevel();
    
    switch (level) {
      case 'low':
        return {
          enableComplexAnimations: false,
          enableParticles: false,
          enableScrollAnimations: false,
          enable3D: false,
          frameRate: 30,
          quality: 'low'
        };
      case 'medium':
        return {
          enableComplexAnimations: true,
          enableParticles: false,
          enableScrollAnimations: true,
          enable3D: true,
          frameRate: 45,
          quality: 'medium'
        };
      case 'high':
      default:
        return {
          enableComplexAnimations: true,
          enableParticles: true,
          enableScrollAnimations: true,
          enable3D: true,
          frameRate: 60,
          quality: 'high'
        };
    }
  }

  static get3DConfig() {
    const level = this.getOptimizationLevel();
    
    switch (level) {
      case 'low':
        return {
          antialias: false,
          shadows: false,
          pixelRatio: Math.min(window.devicePixelRatio, 1),
          maxLights: 2,
          enablePostProcessing: false
        };
      case 'medium':
        return {
          antialias: true,
          shadows: false,
          pixelRatio: Math.min(window.devicePixelRatio, 1.5),
          maxLights: 3,
          enablePostProcessing: false
        };
      case 'high':
      default:
        return {
          antialias: true,
          shadows: true,
          pixelRatio: Math.min(window.devicePixelRatio, 2),
          maxLights: 5,
          enablePostProcessing: true
        };
    }
  }

  static optimizeImages(baseUrl: string, width: number, quality: number = 80): string {
    // Cloudinary optimization based on device capabilities
    const level = this.getOptimizationLevel();
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1;
    
    let optimizedQuality = quality;
    let format = 'auto';
    
    if (level === 'low') {
      optimizedQuality = Math.min(quality, 60);
      format = 'webp';
    } else if (level === 'medium') {
      optimizedQuality = Math.min(quality, 75);
    }
    
    // Adjust width for device pixel ratio but cap for performance
    const optimizedWidth = Math.min(width * Math.min(dpr, 2), 2048);
    
    return `${baseUrl}/c_scale,w_${optimizedWidth},q_${optimizedQuality},f_${format}`;
  }

  static shouldUseReducedMotion(): boolean {
    if (typeof window === 'undefined') return false;
    
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowEnd = this.isLowEndDevice();
    
    return prefersReducedMotion || isLowEnd;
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

  static throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// Touch gesture utilities
export class TouchGestureHandler {
  private element: HTMLElement;
  private startX: number = 0;
  private startY: number = 0;
  private currentX: number = 0;
  private currentY: number = 0;
  private isDragging: boolean = false;

  constructor(element: HTMLElement) {
    this.element = element;
    this.bindEvents();
  }

  private bindEvents() {
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
  }

  private handleTouchStart(e: TouchEvent) {
    const touch = e.touches[0];
    this.startX = touch.clientX;
    this.startY = touch.clientY;
    this.currentX = touch.clientX;
    this.currentY = touch.clientY;
    this.isDragging = true;
  }

  private handleTouchMove(e: TouchEvent) {
    if (!this.isDragging) return;
    
    const touch = e.touches[0];
    this.currentX = touch.clientX;
    this.currentY = touch.clientY;
    
    const deltaX = this.currentX - this.startX;
    const deltaY = this.currentY - this.startY;
    
    // Emit custom events for different gestures
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
      // Horizontal swipe
      const direction = deltaX > 0 ? 'right' : 'left';
      this.element.dispatchEvent(new CustomEvent('swipe', { 
        detail: { direction, deltaX, deltaY } 
      }));
    } else if (Math.abs(deltaY) > 10) {
      // Vertical swipe
      const direction = deltaY > 0 ? 'down' : 'up';
      this.element.dispatchEvent(new CustomEvent('swipe', { 
        detail: { direction, deltaX, deltaY } 
      }));
    }
    
    // Emit drag event
    this.element.dispatchEvent(new CustomEvent('drag', { 
      detail: { deltaX, deltaY, currentX: this.currentX, currentY: this.currentY } 
    }));
  }

  private handleTouchEnd() {
    this.isDragging = false;
    
    const deltaX = this.currentX - this.startX;
    const deltaY = this.currentY - this.startY;
    
    // Emit swipe end event
    this.element.dispatchEvent(new CustomEvent('swipeend', { 
      detail: { deltaX, deltaY } 
    }));
  }

  destroy() {
    this.element.removeEventListener('touchstart', this.handleTouchStart);
    this.element.removeEventListener('touchmove', this.handleTouchMove);
    this.element.removeEventListener('touchend', this.handleTouchEnd);
  }
}

// Responsive breakpoint utilities
export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
} as const;

export type Breakpoint = keyof typeof breakpoints;

export function getBreakpoint(width: number): Breakpoint {
  if (width >= breakpoints['2xl']) return '2xl';
  if (width >= breakpoints.xl) return 'xl';
  if (width >= breakpoints.lg) return 'lg';
  if (width >= breakpoints.md) return 'md';
  if (width >= breakpoints.sm) return 'sm';
  return 'xs';
}

export function isBreakpointUp(current: Breakpoint, target: Breakpoint): boolean {
  return breakpoints[current] >= breakpoints[target];
}

export function isBreakpointDown(current: Breakpoint, target: Breakpoint): boolean {
  return breakpoints[current] <= breakpoints[target];
}