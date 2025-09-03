import { PathPoint, ResponsivePathConfig } from '@/lib/types/animations';

export function getResponsivePath(
  baseConfig: ResponsivePathConfig,
  screenWidth: number
): PathPoint[] {
  if (screenWidth < 768) {
    return baseConfig.mobile;
  } else if (screenWidth < 1024) {
    return baseConfig.tablet;
  } else {
    return baseConfig.desktop;
  }
}

export function normalizePathForViewport(
  path: PathPoint[],
  viewportWidth: number,
  viewportHeight: number
): PathPoint[] {
  return path.map(point => ({
    ...point,
    x: (point.x / 100) * viewportWidth,
    y: (point.y / 100) * viewportHeight,
  }));
}

export function createSmoothPath(points: PathPoint[], tension: number = 0.5): PathPoint[] {
  if (points.length < 3) return points;
  
  const smoothedPoints: PathPoint[] = [];
  
  for (let i = 0; i < points.length; i++) {
    const current = points[i];
    const prev = points[i - 1];
    const next = points[i + 1];
    
    if (i === 0 || i === points.length - 1) {
      smoothedPoints.push(current);
    } else {
      // Add intermediate points for smoother curves
      const midX = (prev.x + current.x) / 2;
      const midY = (prev.y + current.y) / 2;
      const nextMidX = (current.x + next.x) / 2;
      const nextMidY = (current.y + next.y) / 2;
      
      smoothedPoints.push({
        x: midX + (current.x - midX) * tension,
        y: midY + (current.y - midY) * tension,
        rotation: current.rotation
      });
      
      smoothedPoints.push(current);
      
      smoothedPoints.push({
        x: nextMidX + (current.x - nextMidX) * tension,
        y: nextMidY + (current.y - nextMidY) * tension,
        rotation: current.rotation
      });
    }
  }
  
  return smoothedPoints;
}

export function calculateRotationFromPath(
  currentPoint: PathPoint,
  nextPoint: PathPoint
): number {
  const deltaX = nextPoint.x - currentPoint.x;
  const deltaY = nextPoint.y - currentPoint.y;
  return Math.atan2(deltaY, deltaX) * (180 / Math.PI);
}

// Additional functions for testing
export function calculateKartPath(screenWidth: number, screenHeight: number): PathPoint[] {
  const basePoints: PathPoint[] = [
    { x: 0, y: screenHeight * 0.8, rotation: 0 },
    { x: screenWidth * 0.2, y: screenHeight * 0.6, rotation: -15 },
    { x: screenWidth * 0.5, y: screenHeight * 0.4, rotation: 0 },
    { x: screenWidth * 0.8, y: screenHeight * 0.3, rotation: 15 },
    { x: screenWidth, y: screenHeight * 0.2, rotation: 0 }
  ];
  
  return createSmoothPath(basePoints);
}

export function getResponsivePathPoints(
  basePath: PathPoint[],
  screenWidth: number,
  screenHeight: number
): PathPoint[] {
  return normalizePathForViewport(basePath, screenWidth, screenHeight);
}

export function interpolatePathPoint(
  point1: PathPoint,
  point2: PathPoint,
  t: number
): PathPoint {
  return {
    x: point1.x + (point2.x - point1.x) * t,
    y: point1.y + (point2.y - point1.y) * t,
    rotation: point1.rotation + (point2.rotation || 0 - point1.rotation || 0) * t
  };
}