'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { 
  PathPoint, 
  ScrollSection, 
  KartAnimationConfig,
  ResponsivePathConfig 
} from '@/lib/types/animations';
import { 
  getResponsivePath, 
  normalizePathForViewport,
  calculateRotationFromPath 
} from '@/lib/utils/path-calculations';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollKartAnimationProps {
  config: KartAnimationConfig;
  responsiveConfig?: ResponsivePathConfig;
  className?: string;
  children?: React.ReactNode;
}

export default function ScrollKartAnimation({
  config,
  responsiveConfig,
  className = '',
  children
}: ScrollKartAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const kartRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [currentPath, setCurrentPath] = useState<PathPoint[]>(config.trackPath);
  const prefersReducedMotion = useReducedMotion();
  const animationRef = useRef<gsap.core.Timeline | null>(null);

  // Update path based on screen size
  useEffect(() => {
    if (!responsiveConfig) return;

    const updatePath = () => {
      const screenWidth = window.innerWidth;
      const newPath = getResponsivePath(responsiveConfig, screenWidth);
      const normalizedPath = normalizePathForViewport(
        newPath,
        window.innerWidth,
        window.innerHeight
      );
      setCurrentPath(normalizedPath);
    };

    updatePath();
    window.addEventListener('resize', updatePath);
    return () => window.removeEventListener('resize', updatePath);
  }, [responsiveConfig]);

  // Initialize GSAP animations
  useEffect(() => {
    if (!kartRef.current || !containerRef.current || prefersReducedMotion) {
      return;
    }

    const kart = kartRef.current;
    const container = containerRef.current;
    const sections = sectionsRef.current.filter(Boolean);
    const isMobile = window.innerWidth <= 768;
    const animationConfig = MobileOptimizer.getAnimationConfig();

    // Create main timeline with mobile optimizations
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: isMobile ? 0.5 : 1, // Faster scrub on mobile for better performance
        pin: false,
        refreshPriority: -1,
        // Mobile-specific optimizations
        invalidateOnRefresh: true,
        anticipatePin: isMobile ? 0 : 1,
      }
    });

    // Animate kart along path
    if (currentPath.length > 1) {
      // Simple position animation without MotionPath plugin for now
      currentPath.forEach((point, index) => {
        const progress = index / (currentPath.length - 1);
        const nextPoint = currentPath[index + 1];
        const rotation = nextPoint 
          ? calculateRotationFromPath(point, nextPoint)
          : point.rotation || 0;

        tl.to(kart, {
          x: point.x - window.innerWidth / 2,
          y: point.y - window.innerHeight / 2,
          rotation: rotation,
          duration: 0.1,
          ease: 'none'
        }, progress);
      });
    }

    // Animate sections with mobile optimizations
    if (animationConfig.enableScrollAnimations) {
      config.sections.forEach((section, index) => {
        const sectionElement = sections[index];
        if (!sectionElement) return;

        const animationProps = getAnimationProps(section.animationType);
        
        // Reduce animation complexity on mobile
        const mobileAnimationProps = isMobile ? {
          from: { opacity: 0, y: 20 },
          to: { opacity: 1, y: 0 }
        } : animationProps;
        
        tl.fromTo(
          sectionElement,
          mobileAnimationProps.from,
          {
            ...mobileAnimationProps.to,
            duration: isMobile ? 0.5 : 1,
            ease: isMobile ? 'power1.out' : 'power2.out',
            scrollTrigger: {
              trigger: container,
              start: `${section.triggerPoint}% center`,
              end: `${section.triggerPoint + (isMobile ? 10 : 20)}% center`,
              scrub: isMobile ? 0.5 : 1,
              toggleActions: 'play none none reverse'
            }
          },
          section.triggerPoint / 100
        );
      });
    }

    animationRef.current = tl;

    return () => {
      tl.kill();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [currentPath, config, prefersReducedMotion]);

  // Fallback animations for reduced motion
  useEffect(() => {
    if (!prefersReducedMotion || !sectionsRef.current) return;

    const sections = sectionsRef.current.filter(Boolean);
    
    sections.forEach((section) => {
      if (section) {
        gsap.set(section, { opacity: 1, x: 0, y: 0 });
      }
    });
  }, [prefersReducedMotion]);

  const getAnimationProps = (animationType: ScrollSection['animationType']) => {
    switch (animationType) {
      case 'slideLeft':
        return {
          from: { opacity: 0, x: 100 },
          to: { opacity: 1, x: 0 }
        };
      case 'slideRight':
        return {
          from: { opacity: 0, x: -100 },
          to: { opacity: 1, x: 0 }
        };
      case 'slideUp':
        return {
          from: { opacity: 0, y: 100 },
          to: { opacity: 1, y: 0 }
        };
      case 'fadeIn':
      default:
        return {
          from: { opacity: 0 },
          to: { opacity: 1 }
        };
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ height: '500vh' }} // Make container tall for scroll
    >
      {/* Kart Element */}
      <div
        ref={kartRef}
        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
        style={{
          width: config.kartType === '3d' ? '80px' : '60px',
          height: config.kartType === '3d' ? '80px' : '60px'
        }}
      >
        {config.kartType === '2d' ? (
          <div className="w-full h-full drop-shadow-lg">
            <svg width="100%" height="100%" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Kart body */}
              <rect x="10" y="25" width="40" height="15" rx="7" fill="#0033A0"/>
              <rect x="12" y="27" width="36" height="11" rx="5" fill="#E30613"/>
              
              {/* Wheels */}
              <circle cx="18" cy="45" r="8" fill="#333"/>
              <circle cx="42" cy="45" r="8" fill="#333"/>
              <circle cx="18" cy="45" r="5" fill="#666"/>
              <circle cx="42" cy="45" r="5" fill="#666"/>
              
              {/* Driver helmet */}
              <circle cx="30" cy="20" r="8" fill="#FFF"/>
              <circle cx="30" cy="20" r="6" fill="#0033A0"/>
              
              {/* Steering wheel */}
              <rect x="28" y="15" width="4" height="8" rx="2" fill="#333"/>
              
              {/* Speed lines */}
              <line x1="5" y1="30" x2="8" y2="30" stroke="#FFF" strokeWidth="2" opacity="0.7"/>
              <line x1="3" y1="35" x2="7" y2="35" stroke="#FFF" strokeWidth="2" opacity="0.5"/>
              <line x1="4" y1="40" x2="6" y2="40" stroke="#FFF" strokeWidth="2" opacity="0.3"/>
            </svg>
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 rounded-xl shadow-2xl transform-gpu">
            <div className="w-full h-full flex items-center justify-center text-white text-2xl">
              🏁
            </div>
          </div>
        )}
      </div>

      {/* Content Sections */}
      {config.sections.map((section, index) => (
        <div
          key={section.id}
          ref={(el) => { sectionsRef.current[index] = el; }}
          className={`fixed inset-0 flex items-center justify-center pointer-events-none ${section.className || ''}`}
          style={{
            opacity: prefersReducedMotion ? 1 : 0,
            zIndex: 5
          }}
        >
          <div className="pointer-events-auto">
            {section.content}
          </div>
        </div>
      ))}

      {/* Additional children content */}
      {children}
    </div>
  );
}