'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollEffectsProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export default function ScrollEffects({ containerRef }: ScrollEffectsProps) {
  const effectsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !effectsRef.current) return;

    const container = containerRef.current;
    const effects = effectsRef.current;

    // Create dynamic background effects based on scroll
    const backgroundTl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          
          // Change background color based on scroll progress
          const hue = 220 + (progress * 60); // Blue to purple transition
          const saturation = 70 + (progress * 30);
          const lightness = 15 + (Math.sin(progress * Math.PI * 2) * 5);
          
          document.body.style.background = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
          
          // Create speed lines effect
          createSpeedLines(progress);
        }
      }
    });

    // Floating particles effect
    createFloatingParticles();

    // Track glow effect
    const trackGlow = effects.querySelector('.track-glow') as HTMLElement;
    if (trackGlow) {
      gsap.to(trackGlow, {
        opacity: 0.3,
        scale: 1.1,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut'
      });
    }

    return () => {
      backgroundTl.kill();
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [containerRef]);

  const createSpeedLines = (progress: number) => {
    const speedLinesContainer = document.querySelector('.speed-lines-container');
    if (!speedLinesContainer) return;

    // Remove old speed lines
    speedLinesContainer.innerHTML = '';

    // Create new speed lines based on scroll speed
    const lineCount = Math.floor(progress * 20);
    for (let i = 0; i < lineCount; i++) {
      const line = document.createElement('div');
      line.className = 'absolute bg-white/20 rounded-full';
      line.style.width = `${Math.random() * 30 + 10}px`;
      line.style.height = '2px';
      line.style.left = `${Math.random() * 100}%`;
      line.style.top = `${Math.random() * 100}%`;
      line.style.transform = `rotate(${Math.random() * 360}deg)`;
      
      speedLinesContainer.appendChild(line);
      
      gsap.fromTo(line, 
        { opacity: 0, x: -50 },
        { 
          opacity: 1, 
          x: 50, 
          duration: 0.5,
          ease: 'power2.out',
          onComplete: () => line.remove()
        }
      );
    }
  };

  const createFloatingParticles = () => {
    const particlesContainer = document.querySelector('.floating-particles');
    if (!particlesContainer) return;

    for (let i = 0; i < 15; i++) {
      const particle = document.createElement('div');
      particle.className = 'absolute w-1 h-1 bg-blue-300/30 rounded-full';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      
      particlesContainer.appendChild(particle);
      
      gsap.to(particle, {
        y: -window.innerHeight,
        x: `+=${Math.random() * 200 - 100}`,
        rotation: 360,
        duration: Math.random() * 10 + 5,
        repeat: -1,
        ease: 'none',
        delay: Math.random() * 5
      });
    }
  };

  return (
    <div ref={effectsRef} className="fixed inset-0 pointer-events-none z-0">
      {/* Enhanced track glow */}
      <div className="track-glow absolute inset-0 opacity-10">
        <svg 
          className="w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id="trackGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <path
            d="M5,90 Q25,75 50,80 Q75,85 95,70 Q90,50 80,30 Q60,20 40,15 Q20,25 10,40 Q15,60 25,10"
            stroke="url(#trackGradient)"
            strokeWidth="1"
            fill="none"
            filter="url(#trackGlow)"
          />
          <defs>
            <linearGradient id="trackGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0066CC"/>
              <stop offset="50%" stopColor="#FF3366"/>
              <stop offset="100%" stopColor="#0066CC"/>
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Speed lines container */}
      <div className="speed-lines-container absolute inset-0"></div>

      {/* Floating particles */}
      <div className="floating-particles absolute inset-0"></div>

      {/* Corner vignette effect */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/20"></div>
    </div>
  );
}