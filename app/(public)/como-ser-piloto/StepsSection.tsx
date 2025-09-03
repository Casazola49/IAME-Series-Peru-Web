'use client';

import { motion } from 'framer-motion';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ResponsiveImage from '@/components/ui/ResponsiveImage';

const steps = [
  {
    number: 1,
    title: 'Conoce el Deporte',
    description: 'Familiarízate con las reglas básicas del karting, los tipos de karts y las categorías de competencia.',
    details: [
      'Asiste a eventos como espectador',
      'Habla con pilotos experimentados',
      'Lee sobre reglamentos básicos',
      'Conoce los diferentes tipos de karts'
    ],
    icon: '📚',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/karting-learning'
  },
  {
    number: 2,
    title: 'Obtén tu Licencia',
    description: 'Consigue tu licencia de piloto a través de la federación nacional de automovilismo.',
    details: [
      'Completa el curso teórico',
      'Pasa el examen médico',
      'Realiza las pruebas prácticas',
      'Obtén tu licencia federativa'
    ],
    icon: '📋',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/karting-license'
  },
  {
    number: 3,
    title: 'Consigue tu Equipo',
    description: 'Adquiere o alquila el equipo necesario: kart, casco, traje, guantes y calzado especializado.',
    details: [
      'Kart homologado para tu categoría',
      'Casco con certificación FIA',
      'Traje de karting ignífugo',
      'Guantes y calzado especializado'
    ],
    icon: '🏎️',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/karting-equipment'
  },
  {
    number: 4,
    title: 'Entrena y Practica',
    description: 'Dedica tiempo a entrenar en pista, mejorar tu técnica y conocer diferentes circuitos.',
    details: [
      'Sesiones de práctica regulares',
      'Trabajo con instructor experimentado',
      'Análisis de telemetría y videos',
      'Entrenamiento físico específico'
    ],
    icon: '💪',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/karting-training'
  },
  {
    number: 5,
    title: 'Únete a Competencias',
    description: 'Participa en carreras locales y regionales para ganar experiencia competitiva.',
    details: [
      'Inscríbete en campeonatos locales',
      'Participa en IAME Series Perú',
      'Compite con regularidad',
      'Busca patrocinadores'
    ],
    icon: '🏁',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/karting-racing'
  },
  {
    number: 6,
    title: 'Desarrolla tu Carrera',
    description: 'Progresa a categorías superiores y considera el salto a otras disciplinas del automovilismo.',
    details: [
      'Avanza a categorías superiores',
      'Busca oportunidades internacionales',
      'Considera F4, F3 o otras categorías',
      'Mantén el networking en el paddock'
    ],
    icon: '🚀',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/karting-career'
  }
];

export default function StepsSection() {
  return (
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <motion.h2 
          className="text-4xl font-bold text-gray-900 mb-4"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Tu Camino al Karting en 6 Pasos
        </motion.h2>
        <motion.p 
          className="text-xl text-gray-600 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          Sigue esta guía paso a paso para convertirte en piloto de karting profesional
        </motion.p>
      </div>

      <div className="space-y-12">
        {steps.map((step, index) => (
          <motion.div
            key={step.number}
            className="step-card"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <Card className="overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className={`grid md:grid-cols-2 gap-8 ${index % 2 === 1 ? 'md:grid-flow-col-dense' : ''}`}>
                {/* Content */}
                <div className={`p-8 flex flex-col justify-center ${index % 2 === 1 ? 'md:col-start-2' : ''}`}>
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                      {step.number}
                    </div>
                    <div className="text-4xl mr-4">{step.icon}</div>
                    <h3 className="text-2xl font-bold text-gray-900">{step.title}</h3>
                  </div>
                  
                  <p className="text-gray-600 mb-6 text-lg leading-relaxed">
                    {step.description}
                  </p>
                  
                  <ul className="space-y-2 mb-6">
                    {step.details.map((detail, detailIndex) => (
                      <motion.li 
                        key={detailIndex}
                        className="flex items-center text-gray-700"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: detailIndex * 0.1 }}
                        viewport={{ once: true }}
                      >
                        <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                        {detail}
                      </motion.li>
                    ))}
                  </ul>
                  
                  {step.number === 2 && (
                    <Button 
                      variant="outline" 
                      className="self-start border-blue-600 text-blue-600 hover:bg-blue-50"
                    >
                      Ver Requisitos Detallados
                    </Button>
                  )}
                  
                  {step.number === 3 && (
                    <Button 
                      variant="outline" 
                      className="self-start border-red-600 text-red-600 hover:bg-red-50"
                    >
                      Ver Catálogo de Productos
                    </Button>
                  )}
                  
                  {step.number === 5 && (
                    <Button 
                      variant="outline" 
                      className="self-start border-blue-600 text-blue-600 hover:bg-blue-50"
                    >
                      Ver Calendario de Eventos
                    </Button>
                  )}
                </div>
                
                {/* Image */}
                <div className={`relative h-64 md:h-auto ${index % 2 === 1 ? 'md:col-start-1' : ''}`}>
                  <ResponsiveImage
                    src={step.image}
                    alt={step.title}
                    width={400}
                    height={300}
                    className="object-cover w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Progress Indicator */}
      <div className="mt-16 text-center">
        <motion.div
          className="inline-flex items-center space-x-2 bg-gray-100 rounded-full px-6 py-3"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          {steps.map((_, index) => (
            <div
              key={index}
              className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-600 to-red-600"
            />
          ))}
        </motion.div>
        <p className="text-gray-600 mt-4">6 pasos hacia tu carrera en el karting</p>
      </div>
    </div>
  );
}