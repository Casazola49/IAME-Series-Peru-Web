'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';

export interface HeroProps {
  title?: string;
  subtitle?: string;
  description?: string;
  primaryCta?: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  backgroundImage?: string;
  backgroundVideo?: string;
  overlay?: boolean;
  className?: string;
}

const Hero: React.FC<HeroProps> = ({
  title = 'IAME Series Perú',
  subtitle = 'La Serie de Karting Más Emocionante',
  description = 'Únete a la competencia más prestigiosa de karting en el Perú. Vive la adrenalina de las carreras profesionales y compite con los mejores pilotos del país.',
  primaryCta = { label: 'Ver Próximos Eventos', href: '/eventos' },
  secondaryCta = { label: 'Conocer Más', href: '/sobre-nosotros' },
  backgroundImage,
  backgroundVideo,
  overlay = true,
  className,
}) => {
  return (
    <section className={cn(
      'relative min-h-screen flex items-center justify-center',
      'bg-gradient-to-br from-iame-blue to-iame-blue-800',
      className
    )}>
      {/* Background Media */}
      {backgroundVideo && (
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={backgroundVideo} type="video/mp4" />
        </video>
      )}
      
      {backgroundImage && !backgroundVideo && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
      )}

      {/* Overlay */}
      {overlay && (
        <div className="absolute inset-0 bg-black/40" />
      )}

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Subtitle */}
          <div className="mb-6">
            <span className="inline-flex items-center px-4 py-2 bg-iame-red text-white text-sm font-medium rounded-full">
              🏁 {subtitle}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-fade-in">
            {title}
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto animate-slide-up">
            {description}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up">
            <Link href={primaryCta.href}>
              <Button size="lg" className="w-full sm:w-auto">
                {primaryCta.label}
              </Button>
            </Link>
            
            <Link href={secondaryCta.href}>
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-iame-blue"
              >
                {secondaryCta.label}
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 animate-slide-up">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                50+
              </div>
              <div className="text-gray-300 text-sm uppercase tracking-wider">
                Pilotos Activos
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                12
              </div>
              <div className="text-gray-300 text-sm uppercase tracking-wider">
                Eventos por Año
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                8
              </div>
              <div className="text-gray-300 text-sm uppercase tracking-wider">
                Pistas Oficiales
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse" />
        </div>
      </div>
    </section>
  );
};

export default Hero;