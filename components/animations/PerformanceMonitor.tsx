'use client';

import { useEffect, useState } from 'react';

interface PerformanceStats {
  fps: number;
  memoryUsage: number;
  isLowPerformance: boolean;
}

export default function PerformanceMonitor() {
  const [stats, setStats] = useState<PerformanceStats>({
    fps: 60,
    memoryUsage: 0,
    isLowPerformance: false
  });

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;

    const measurePerformance = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        const memoryUsage = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize || 0;
        
        setStats({
          fps,
          memoryUsage: Math.round(memoryUsage / 1024 / 1024), // Convert to MB
          isLowPerformance: fps < 30
        });
        
        frameCount = 0;
        lastTime = currentTime;
      }
      
      animationId = requestAnimationFrame(measurePerformance);
    };

    animationId = requestAnimationFrame(measurePerformance);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []);

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed top-20 right-4 z-50 bg-black/80 text-white p-3 rounded-lg text-sm font-mono">
      <div className={`mb-1 ${stats.isLowPerformance ? 'text-red-400' : 'text-green-400'}`}>
        FPS: {stats.fps}
      </div>
      <div className="text-blue-400">
        Memory: {stats.memoryUsage}MB
      </div>
      {stats.isLowPerformance && (
        <div className="text-red-400 text-xs mt-1">
          Low Performance Detected
        </div>
      )}
    </div>
  );
}