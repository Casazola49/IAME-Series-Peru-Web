export interface PathPoint {
  x: number;
  y: number;
  rotation?: number;
}

export interface ScrollSection {
  id: string;
  content: React.ReactNode;
  triggerPoint: number;
  animationType: 'slideLeft' | 'slideRight' | 'fadeIn' | 'slideUp';
  className?: string;
}

export interface KartAnimationConfig {
  kartType: '2d' | '3d';
  trackPath: PathPoint[];
  sections: ScrollSection[];
  duration?: number;
  ease?: string;
}

export interface ResponsivePathConfig {
  mobile: PathPoint[];
  tablet: PathPoint[];
  desktop: PathPoint[];
}

export interface AnimationPreferences {
  reducedMotion: boolean;
  enableParallax: boolean;
  enableScrollTrigger: boolean;
}