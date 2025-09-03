'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface SmoothScrollProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

export default function SmoothScroll({ 
  children, 
  speed = 1,
  className = '' 
}: SmoothScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current || !contentRef.current) {
      return;
    }

    const container = containerRef.current;
    const content = contentRef.current;

    // Set up smooth scrolling
    let scrollTween: gsap.core.Tween;

    const updateScroll = () => {
      if (scrollTween) scrollTween.kill();
      
      scrollTween = gsap.to(content, {
        y: () => -(container.scrollTop * speed),
        ease: 'none',
        duration: 0.1
      });
    };

    // Throttled scroll handler
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTween) scrollTween.kill();
    };
  }, [speed, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div className={className}>
        {children}
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`overflow-auto ${className}`}
      style={{ height: '100vh' }}
    >
      <div ref={contentRef}>
        {children}
      </div>
    </div>
  );
}