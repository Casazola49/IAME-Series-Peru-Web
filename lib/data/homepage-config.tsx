import React from 'react';
import { KartAnimationConfig, ResponsivePathConfig, ScrollSection } from '@/lib/types/animations';

// Predefined track paths for different screen sizes (percentages)
export const RESPONSIVE_TRACK_PATHS: ResponsivePathConfig = {
  mobile: [
    { x: 10, y: 90, rotation: 0 },
    { x: 50, y: 80, rotation: 45 },
    { x: 90, y: 70, rotation: 90 },
    { x: 80, y: 50, rotation: 135 },
    { x: 50, y: 40, rotation: 180 },
    { x: 20, y: 30, rotation: 225 },
    { x: 10, y: 10, rotation: 270 }
  ],
  tablet: [
    { x: 5, y: 85, rotation: 0 },
    { x: 30, y: 75, rotation: 30 },
    { x: 70, y: 80, rotation: 60 },
    { x: 90, y: 60, rotation: 90 },
    { x: 85, y: 40, rotation: 120 },
    { x: 60, y: 25, rotation: 150 },
    { x: 30, y: 20, rotation: 180 },
    { x: 10, y: 30, rotation: 210 },
    { x: 15, y: 10, rotation: 270 }
  ],
  desktop: [
    { x: 5, y: 90, rotation: 0 },
    { x: 25, y: 85, rotation: 15 },
    { x: 50, y: 80, rotation: 30 },
    { x: 75, y: 85, rotation: 45 },
    { x: 95, y: 70, rotation: 90 },
    { x: 90, y: 50, rotation: 120 },
    { x: 80, y: 30, rotation: 150 },
    { x: 60, y: 20, rotation: 180 },
    { x: 40, y: 15, rotation: 200 },
    { x: 20, y: 25, rotation: 220 },
    { x: 10, y: 40, rotation: 250 },
    { x: 15, y: 60, rotation: 270 },
    { x: 25, y: 10, rotation: 300 }
  ]
};

// Homepage sections content
export const createHomepageSections = (): ScrollSection[] => [
  {
    id: 'hero',
    triggerPoint: 10,
    animationType: 'fadeIn',
    content: (
      <div className="text-center text-white max-w-4xl mx-auto px-4">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-red-400 bg-clip-text text-transparent">
          IAME Series Perú
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-200">
          La emoción del karting profesional en Perú
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="/eventos" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors text-center">
            Ver Eventos
          </a>
          <a href="/quienes-somos" className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors text-center">
            Quiénes Somos
          </a>
          <a href="/como-ser-piloto" className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors text-center">
            Cómo ser Piloto
          </a>
        </div>
      </div>
    ),
    className: 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-800'
  },
  {
    id: 'events',
    triggerPoint: 25,
    animationType: 'slideLeft',
    content: (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 max-w-2xl mx-4 shadow-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Próximos Eventos</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div>
              <h3 className="font-semibold text-blue-800">Gran Premio Lima</h3>
              <p className="text-blue-600">15 de Marzo, 2024</p>
            </div>
            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm">
              Próximo
            </span>
          </div>
          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div>
              <h3 className="font-semibold text-red-800">Campeonato Nacional</h3>
              <p className="text-red-600">22 de Abril, 2024</p>
            </div>
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">
              Confirmado
            </span>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'products',
    triggerPoint: 45,
    animationType: 'slideRight',
    content: (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 max-w-2xl mx-4 shadow-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Productos IAME</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Motor X30</h3>
            <p className="text-blue-600 text-sm">Motor de alta performance para competición profesional</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
            <h3 className="font-semibold text-red-800 mb-2">Chasis Pro</h3>
            <p className="text-red-600 text-sm">Chasis de fibra de carbono para máximo rendimiento</p>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'pilots',
    triggerPoint: 65,
    animationType: 'slideUp',
    content: (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 max-w-2xl mx-4 shadow-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Pilotos Destacados</h2>
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mb-2">
              #1
            </div>
            <p className="font-semibold text-gray-800">Carlos Mendoza</p>
            <p className="text-gray-600 text-sm">Team Racing Pro</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl mb-2">
              #7
            </div>
            <p className="font-semibold text-gray-800">Ana Rodríguez</p>
            <p className="text-gray-600 text-sm">Speed Demons</p>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'about',
    triggerPoint: 75,
    animationType: 'slideLeft',
    content: (
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 max-w-3xl mx-4 shadow-2xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Quiénes Somos</h2>
        <div className="text-center mb-6">
          <p className="text-lg text-gray-700 mb-4">
            Somos la principal serie de karting profesional en Perú, comprometidos con el desarrollo del automovilismo nacional.
          </p>
          <p className="text-gray-600 mb-6">
            Desde 2018, hemos estado promoviendo y desarrollando el karting profesional, brindando una plataforma competitiva de clase mundial.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 mb-2">6+</div>
            <p className="text-blue-800 font-semibold">Años de Experiencia</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-2">50+</div>
            <p className="text-green-800 font-semibold">Pilotos Activos</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600 mb-2">12+</div>
            <p className="text-red-800 font-semibold">Eventos Anuales</p>
          </div>
        </div>
        <div className="text-center">
          <a href="/quienes-somos" className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 inline-block">
            Conoce Más Sobre Nosotros
          </a>
        </div>
      </div>
    )
  },

  {
    id: 'cta',
    triggerPoint: 85,
    animationType: 'fadeIn',
    content: (
      <div className="text-center text-white max-w-4xl mx-auto px-4">
        <h2 className="text-3xl md:text-5xl font-bold mb-6">
          ¿Listo para la Pista?
        </h2>
        <p className="text-lg md:text-xl mb-8 text-gray-200">
          Únete a la comunidad de karting más emocionante de Perú
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="/como-ser-piloto" className="inline-block bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-700 hover:to-red-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105">
            Comenzar Ahora
          </a>
          <a href="/contactanos" className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105">
            Contáctanos
          </a>
        </div>
      </div>
    ),
    className: 'bg-gradient-to-br from-gray-900 via-red-900 to-gray-800'
  }
];

// Main homepage animation configuration
export const HOMEPAGE_ANIMATION_CONFIG: KartAnimationConfig = {
  kartType: '2d',
  trackPath: RESPONSIVE_TRACK_PATHS.desktop,
  sections: createHomepageSections(),
  duration: 1,
  ease: 'none'
};