'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { useIsMobile } from '@/lib/hooks/useMediaQuery';
import { MobileOptimizer } from '@/lib/utils/mobile-optimization';
import { SoundEffects } from '@/lib/utils/sound-effects';
import ScrollEffects from './ScrollEffects';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface SimpleScrollKartProps {
  children: React.ReactNode;
  enableSectionAnimations?: boolean;
}

export default function SimpleScrollKart({ 
  children, 
  enableSectionAnimations = true 
}: SimpleScrollKartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const kartRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  const setupAnimations = useCallback(() => {
    if (!kartRef.current || !containerRef.current || prefersReducedMotion) {
      return;
    }

    const kart = kartRef.current;
    const container = containerRef.current;
    const isMobile = window.innerWidth <= 768;
    const animationConfig = MobileOptimizer.getAnimationConfig();

    // Enhanced kart movement animation with mobile optimizations
    const kartTl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: isMobile ? 0.5 : 1, // Faster scrub on mobile
        onUpdate: (self) => {
          // Reduce effects on mobile for better performance
          if (!isMobile || animationConfig.enableComplexAnimations) {
            const velocity = self.getVelocity();
            const speedScale = Math.min(Math.abs(velocity) / 1000, 2);
            gsap.to(kart, {
              scale: 1 + speedScale * (isMobile ? 0.05 : 0.1),
              duration: 0.1,
              ease: 'power2.out'
            });
            
            // Play engine sound based on scroll speed (desktop only)
            if (!isMobile && Math.abs(velocity) > 500) {
              SoundEffects.playEngineSound(speedScale * 0.5);
            }
          }
        }
      }
    });

    // Simplified path for mobile, complex for desktop
    if (isMobile) {
      // Simpler path for mobile performance
      kartTl.to(kart, {
        x: '20vw',
        y: '20vh',
        rotation: 45,
        duration: 0.25,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '80vw',
        y: '40vh',
        rotation: 90,
        duration: 0.25,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '60vw',
        y: '70vh',
        rotation: 180,
        duration: 0.25,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '20vw',
        y: '60vh',
        rotation: 270,
        duration: 0.25,
        ease: 'power1.inOut'
      });
    } else {
      // More complex kart path with curves for desktop
      kartTl.to(kart, {
        x: '15vw',
        y: '15vh',
        rotation: 30,
        duration: 0.15,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '70vw',
        y: '25vh',
        rotation: 60,
        duration: 0.2,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '85vw',
        y: '50vh',
        rotation: 120,
        duration: 0.15,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '70vw',
        y: '75vh',
        rotation: 180,
        duration: 0.2,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '30vw',
        y: '80vh',
        rotation: 220,
        duration: 0.15,
        ease: 'power1.inOut'
      })
      .to(kart, {
        x: '10vw',
        y: '60vh',
        rotation: 270,
        duration: 0.15,
        ease: 'power1.inOut'
      });
    }

    // Enhanced section reveal animations with mobile optimizations
    if (enableSectionAnimations && animationConfig.enableScrollAnimations) {
      const sections = container.querySelectorAll('section');
      sections.forEach((section, index) => {
        // Simplified animations for mobile
        let fromProps, toProps;

        if (isMobile) {
          // Simple fade and slide up for mobile
          fromProps = { opacity: 0, y: 30 };
          toProps = { opacity: 1, y: 0 };
        } else {
          // Different animation types based on section index for desktop
          const animationType = index % 4;

          switch (animationType) {
            case 0: // Slide from left
              fromProps = { opacity: 0, x: -100, rotationY: -15 };
              toProps = { opacity: 1, x: 0, rotationY: 0 };
              break;
            case 1: // Slide from right
              fromProps = { opacity: 0, x: 100, rotationY: 15 };
              toProps = { opacity: 1, x: 0, rotationY: 0 };
              break;
            case 2: // Scale up
              fromProps = { opacity: 0, scale: 0.8, y: 50 };
              toProps = { opacity: 1, scale: 1, y: 0 };
              break;
            case 3: // Fade in with rotation
              fromProps = { opacity: 0, rotation: 5, y: 30 };
              toProps = { opacity: 1, rotation: 0, y: 0 };
              break;
            default:
              fromProps = { opacity: 0, y: 50 };
              toProps = { opacity: 1, y: 0 };
          }
        }

        gsap.fromTo(section, 
          fromProps,
          {
            ...toProps,
            duration: isMobile ? 0.8 : 1.2,
            ease: isMobile ? 'power1.out' : 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              end: 'bottom 15%',
              toggleActions: 'play none none reverse',
              onEnter: () => {
                // Add effects only on desktop or high-performance mobile
                if (!isMobile || animationConfig.enableParticles) {
                  createParticleBurst(section);
                  SoundEffects.playWhoosh();
                }
              }
            }
          }
        );

        // Add parallax effect to section content
        const sectionContent = section.querySelector('div');
        if (sectionContent) {
          gsap.fromTo(sectionContent,
            { y: 20 },
            {
              y: -20,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
              }
            }
          );
        }
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [prefersReducedMotion, enableSectionAnimations]);

  // Create particle burst effect
  const createParticleBurst = (section: Element) => {
    const particles = [];
    for (let i = 0; i < 8; i++) {
      const particle = document.createElement('div');
      particle.className = 'absolute w-2 h-2 bg-blue-400 rounded-full pointer-events-none';
      particle.style.left = '50%';
      particle.style.top = '50%';
      section.appendChild(particle);
      particles.push(particle);

      gsap.to(particle, {
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.5) * 200,
        opacity: 0,
        scale: 0,
        duration: 1,
        ease: 'power2.out',
        onComplete: () => {
          particle.remove();
        }
      });
    }
  };

  useEffect(() => {
    // Initialize sound effects
    SoundEffects.initialize();
    
    const cleanup = setupAnimations();
    return cleanup;
  }, [setupAnimations]);

  if (prefersReducedMotion) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <div 
      ref={containerRef}
      className="relative mobile-scroll-container"
      style={{ height: isMobile ? '300vh' : '400vh' }}
    >
      <ScrollEffects containerRef={containerRef} />
      {/* Kart with enhanced effects */}
      <div
        ref={kartRef}
        className="fixed top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none gpu-accelerated"
        style={{ 
          width: isMobile ? '40px' : '60px', 
          height: isMobile ? '40px' : '60px' 
        }}
      >
        {/* Kart shadow */}
        <div className="absolute top-2 left-2 w-full h-full opacity-30 blur-sm">
          <svg width="100%" height="100%" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="25" width="40" height="15" rx="7" fill="#000"/>
            <circle cx="18" cy="45" r="8" fill="#000"/>
            <circle cx="42" cy="45" r="8" fill="#000"/>
          </svg>
        </div>
        
        {/* Main kart */}
        <svg width="100%" height="100%" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="kartBodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0033A0"/>
              <stop offset="50%" stopColor="#0066CC"/>
              <stop offset="100%" stopColor="#0033A0"/>
            </linearGradient>
            <linearGradient id="kartStripeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E30613"/>
              <stop offset="50%" stopColor="#FF3366"/>
              <stop offset="100%" stopColor="#E30613"/>
            </linearGradient>
            <radialGradient id="wheelGradient" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#666"/>
              <stop offset="70%" stopColor="#333"/>
              <stop offset="100%" stopColor="#111"/>
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Kart body with gradient */}
          <rect x="10" y="25" width="40" height="15" rx="7" fill="url(#kartBodyGradient)" filter="url(#glow)"/>
          <rect x="12" y="27" width="36" height="11" rx="5" fill="url(#kartStripeGradient)"/>
          
          {/* Wheels with gradient and rotation effect */}
          <circle cx="18" cy="45" r="8" fill="#333"/>
          <circle cx="42" cy="45" r="8" fill="#333"/>
          <circle cx="18" cy="45" r="5" fill="url(#wheelGradient)"/>
          <circle cx="42" cy="45" r="5" fill="url(#wheelGradient)"/>
          
          {/* Wheel spokes */}
          <g className="animate-spin" style={{ transformOrigin: '18px 45px' }}>
            <line x1="18" y1="40" x2="18" y2="50" stroke="#999" strokeWidth="1"/>
            <line x1="13" y1="45" x2="23" y2="45" stroke="#999" strokeWidth="1"/>
          </g>
          <g className="animate-spin" style={{ transformOrigin: '42px 45px' }}>
            <line x1="42" y1="40" x2="42" y2="50" stroke="#999" strokeWidth="1"/>
            <line x1="37" y1="45" x2="47" y2="45" stroke="#999" strokeWidth="1"/>
          </g>
          
          {/* Driver helmet with shine */}
          <circle cx="30" cy="20" r="8" fill="#FFF"/>
          <circle cx="30" cy="20" r="6" fill="url(#kartBodyGradient)"/>
          <ellipse cx="32" cy="18" rx="2" ry="3" fill="#FFF" opacity="0.6"/>
          
          {/* Steering wheel */}
          <rect x="28" y="15" width="4" height="8" rx="2" fill="#333"/>
          
          {/* Enhanced speed lines with animation */}
          <g className="animate-pulse">
            <line x1="5" y1="30" x2="8" y2="30" stroke="#FFF" strokeWidth="2" opacity="0.8"/>
            <line x1="3" y1="35" x2="7" y2="35" stroke="#FFF" strokeWidth="2" opacity="0.6"/>
            <line x1="4" y1="40" x2="6" y2="40" stroke="#FFF" strokeWidth="2" opacity="0.4"/>
            <line x1="2" y1="32" x2="5" y2="32" stroke="#0066CC" strokeWidth="1" opacity="0.7"/>
            <line x1="1" y1="37" x2="4" y2="37" stroke="#0066CC" strokeWidth="1" opacity="0.5"/>
          </g>
          
          {/* Exhaust effect */}
          <ellipse cx="8" cy="32" rx="3" ry="1" fill="#666" opacity="0.3" className="animate-pulse"/>
        </svg>
        
        {/* Particle trail effect */}
        <div className="absolute -left-8 top-1/2 transform -translate-y-1/2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full animate-ping"
              style={{
                left: `${i * -4}px`,
                animationDelay: `${i * 0.1}s`,
                opacity: 1 - (i * 0.2)
              }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      {children}
    </div>
  );
}