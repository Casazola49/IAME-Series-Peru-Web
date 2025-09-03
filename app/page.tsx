'use client';

import { useEffect } from 'react';
import { Metadata } from 'next';
import SimpleScrollKart from '@/components/animations/SimpleScrollKart';
import StaticHomepage from '@/components/animations/StaticHomepage';
import PerformanceMonitor from '@/components/animations/PerformanceMonitor';
import SoundToggle from '@/components/ui/SoundToggle';
import MobileNavigation from '@/components/layout/MobileNavigation';
import StructuredData from '@/components/seo/StructuredData';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { useIsMobile } from '@/lib/hooks/useMediaQuery';
import usePerformanceOptimization from '@/lib/hooks/usePerformanceOptimization';
import { createHomepageSections } from '@/lib/data/homepage-config';
import { PerformanceOptimizer } from '@/lib/utils/performance';
import { MobileOptimizer } from '@/lib/utils/mobile-optimization';
import { generateOrganizationStructuredData, generateBreadcrumbStructuredData } from '@/lib/utils/static-generation';

export default function Home() {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const { 
    isLowEndDevice, 
    getOptimizationConfig, 
    preloadCriticalComponents,
    trackComponentLoad 
  } = usePerformanceOptimization();

  useEffect(() => {
    // Initialize GSAP optimizations
    PerformanceOptimizer.optimizeGSAP();
    
    // Check device capabilities and adjust accordingly
    const capabilities = PerformanceOptimizer.checkDeviceCapabilities();
    const mobileConfig = MobileOptimizer.getAnimationConfig();
    const optimizationConfig = getOptimizationConfig();
    
    if (capabilities.isLowEndDevice || !mobileConfig.enableComplexAnimations || !optimizationConfig.enableComplexAnimations) {
      // Reduce animation complexity for low-end devices
      console.log('Low-end device detected, reducing animation complexity');
    }

    // Preload critical components for better performance
    preloadCriticalComponents();
  }, [getOptimizationConfig, preloadCriticalComponents]);

  // Render static version for users who prefer reduced motion
  if (prefersReducedMotion) {
    return <StaticHomepage />;
  }

  const sections = createHomepageSections();
  
  // Generate structured data
  const organizationData = generateOrganizationStructuredData();
  const breadcrumbData = generateBreadcrumbStructuredData([
    { name: 'Inicio', url: '/' }
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-800">
      {/* SEO Structured Data */}
      <StructuredData data={[organizationData, breadcrumbData]} />
      
      <PerformanceMonitor />
      <SoundToggle />
      <MobileNavigation />
      <SimpleScrollKart>
        {/* Navigation - Desktop only, mobile uses MobileNavigation component */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-sm border-b border-white/10 hidden md:block">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between max-w-7xl">
            <div className="text-white font-bold text-xl">
              IAME Series Perú
            </div>
            <div className="flex flex-wrap gap-2 md:gap-3 lg:gap-6 text-white text-xs sm:text-sm lg:text-base">
              <a href="/eventos" className="hover:text-blue-400 transition-colors whitespace-nowrap">Eventos</a>
              <a href="/reglamentos" className="hover:text-yellow-400 transition-colors whitespace-nowrap font-bold text-yellow-200 bg-red-600 px-3 py-1 rounded border-2 border-yellow-400">REGLAMENTOS</a>
              <a href="/noticias" className="hover:text-blue-400 transition-colors whitespace-nowrap">Noticias</a>
              <a href="/productos" className="hover:text-red-400 transition-colors whitespace-nowrap">Productos</a>
              <a href="/pilotos-y-equipos" className="hover:text-blue-400 transition-colors whitespace-nowrap">Pilotos</a>
              <a href="/pistas" className="hover:text-red-400 transition-colors whitespace-nowrap">Pistas</a>
              <a href="/quienes-somos" className="hover:text-green-400 transition-colors whitespace-nowrap">Quiénes Somos</a>
              <a href="/contactanos" className="hover:text-purple-400 transition-colors whitespace-nowrap">Contacto</a>
            </div>
          </div>
        </nav>

        {/* Background elements */}
        <div className="fixed inset-0 z-0">
          {/* Animated background particles */}
          <div className="absolute inset-0 opacity-20">
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`
                }}
              />
            ))}
          </div>
          
          {/* Track outline visualization */}
          <svg 
            className="absolute inset-0 w-full h-full opacity-10"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d="M5,90 Q25,75 50,80 Q75,85 95,70 Q90,50 80,30 Q60,20 40,15 Q20,25 10,40 Q15,60 25,10"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="2,2"
            />
          </svg>
        </div>

        {/* Content sections */}
        {sections.map((section) => (
          <section 
            key={section.id}
            className={`min-h-screen flex items-center justify-center relative z-10 ${section.className || ''}`}
          >
            {section.content}
          </section>
        ))}

        {/* Footer */}
        <footer className="relative z-10 bg-black/20 backdrop-blur-sm border-t border-white/10">
          <div className="container mx-auto px-4 py-6 text-center text-white/70">
            © 2024 IAME Series Perú. Todos los derechos reservados.
          </div>
        </footer>
      </SimpleScrollKart>
    </div>
  );
}
