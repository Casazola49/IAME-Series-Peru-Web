'use client';

// Service Worker registration and management
export class ServiceWorkerManager {
  private static instance: ServiceWorkerManager;
  private registration: ServiceWorkerRegistration | null = null;
  private isOnline = true;
  private listeners: Set<(online: boolean) => void> = new Set();

  private constructor() {
    if (typeof window !== 'undefined') {
      this.isOnline = navigator.onLine;
      this.setupOnlineListeners();
    }
  }

  static getInstance(): ServiceWorkerManager {
    if (!ServiceWorkerManager.instance) {
      ServiceWorkerManager.instance = new ServiceWorkerManager();
    }
    return ServiceWorkerManager.instance;
  }

  async register(): Promise<void> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      console.log('Service Worker not supported');
      return;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      console.log('Service Worker registered successfully');

      // Handle updates
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration?.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available
              this.notifyUpdate();
            }
          });
        }
      });

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', this.handleMessage);

    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }

  async unregister(): Promise<void> {
    if (this.registration) {
      await this.registration.unregister();
      this.registration = null;
      console.log('Service Worker unregistered');
    }
  }

  async update(): Promise<void> {
    if (this.registration) {
      await this.registration.update();
      console.log('Service Worker update requested');
    }
  }

  async skipWaiting(): Promise<void> {
    if (this.registration?.waiting) {
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  private setupOnlineListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notifyOnlineStatus(true);
      console.log('App is online');
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifyOnlineStatus(false);
      console.log('App is offline');
    });
  }

  private handleMessage = (event: MessageEvent) => {
    const { data } = event;
    
    switch (data.type) {
      case 'CACHE_UPDATED':
        console.log('Cache updated:', data.url);
        break;
      case 'OFFLINE_FALLBACK':
        console.log('Serving offline fallback for:', data.url);
        break;
      default:
        console.log('Service Worker message:', data);
    }
  };

  private notifyUpdate(): void {
    // Show update notification to user
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('sw-update-available');
      window.dispatchEvent(event);
    }
  }

  private notifyOnlineStatus(online: boolean): void {
    this.listeners.forEach(listener => listener(online));
  }

  // Public API
  getOnlineStatus(): boolean {
    return this.isOnline;
  }

  onOnlineStatusChange(callback: (online: boolean) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  async clearCache(): Promise<void> {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
      console.log('All caches cleared');
    }
  }

  async getCacheSize(): Promise<number> {
    if (!('caches' in window)) return 0;

    let totalSize = 0;
    const cacheNames = await caches.keys();

    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();
      
      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const blob = await response.blob();
          totalSize += blob.size;
        }
      }
    }

    return totalSize;
  }
}

// React hook for service worker
import { useEffect, useState } from 'react';

export function useServiceWorker() {
  const [isOnline, setIsOnline] = useState(true);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [cacheSize, setCacheSize] = useState(0);

  useEffect(() => {
    const swManager = ServiceWorkerManager.getInstance();
    
    // Register service worker
    swManager.register();

    // Set initial online status
    setIsOnline(swManager.getOnlineStatus());

    // Listen for online status changes
    const unsubscribe = swManager.onOnlineStatusChange(setIsOnline);

    // Listen for update notifications
    const handleUpdate = () => setUpdateAvailable(true);
    window.addEventListener('sw-update-available', handleUpdate);

    // Get cache size
    swManager.getCacheSize().then(setCacheSize);

    return () => {
      unsubscribe();
      window.removeEventListener('sw-update-available', handleUpdate);
    };
  }, []);

  const updateApp = async () => {
    const swManager = ServiceWorkerManager.getInstance();
    await swManager.skipWaiting();
    window.location.reload();
  };

  const clearCache = async () => {
    const swManager = ServiceWorkerManager.getInstance();
    await swManager.clearCache();
    setCacheSize(0);
  };

  return {
    isOnline,
    updateAvailable,
    cacheSize,
    updateApp,
    clearCache
  };
}

// Utility functions
export function formatCacheSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function isOfflineCapable(): boolean {
  return typeof window !== 'undefined' && 
         'serviceWorker' in navigator && 
         'caches' in window;
}