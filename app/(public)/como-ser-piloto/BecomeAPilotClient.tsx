'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import ContactForm from './ContactForm';
import StepsSection from './StepsSection';
import TestimonialsSection from './TestimonialsSection';

gsap.registerPlugin(ScrollTrigger);

export default function BecomeAPilotClient() {
  const heroRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero section animation
      gsap.fromTo(
        '.hero-content',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }
      );

      // Parallax effect for hero background
      gsap.to('.hero-bg', {
        yPercent: -50,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Steps section reveal
      gsap.fromTo(
        '.step-card',
        { opacity: 0, y: 100, scale: 0.8 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: stepsRef.current,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Testimonials animation
      gsap.fromTo(
        '.testimonial-card',
        { opacity: 0, x: -100 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          stagger: 0.3,
          scrollTrigger: {
            trigger: testimonialsRef.current,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // CTA section animation
      gsap.fromTo(
        '.cta-content',
        { opacity: 0, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 1,
          scrollTrigger: {
            trigger: ctaRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="hero-bg absolute inset-0 z-0">
          <ResponsiveImage
            src="https://res.cloudinary.com/demo/image/upload/v1/karting-hero-bg"
            alt="Karting background"
            width={1920}
            height={1080}
            className="object-cover w-full h-full"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-red-600/60" />
        </div>
        
        <div className="hero-content relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <motion.h1 
            className="text-5xl md:text-7xl font-bold mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            ¡Conviértete en
            <span className="text-red-500 block">Piloto de Karting!</span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl mb-8 text-gray-200"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Descubre la emoción del automovilismo y comienza tu carrera en el karting con IAME Series Perú
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Button 
              size="lg" 
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg"
              onClick={() => document.getElementById('steps')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Comenzar Ahora
            </Button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
          </div>
        </motion.div>
      </section>

      {/* Steps Section */}
      <section id="steps" ref={stepsRef} className="py-20 bg-gray-50">
        <StepsSection />
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              ¿Por qué elegir el Karting?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              El karting es la puerta de entrada perfecta al mundo del automovilismo profesional
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-8 text-center h-full hover:shadow-lg transition-shadow">
                  <div className="text-4xl mb-4">{benefit.icon}</div>
                  <h3 className="text-xl font-bold mb-4 text-gray-900">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section ref={testimonialsRef} className="py-20 bg-gray-900">
        <TestimonialsSection />
      </section>

      {/* CTA Section */}
      <section ref={ctaRef} className="py-20 bg-gradient-to-r from-blue-600 to-red-600">
        <div className="container mx-auto px-4">
          <div className="cta-content text-center text-white">
            <h2 className="text-4xl font-bold mb-6">
              ¡Tu aventura en el karting comienza aquí!
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              No esperes más. Únete a la familia IAME Series Perú y descubre tu potencial como piloto.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}

const benefits = [
  {
    icon: '🏁',
    title: 'Adrenalina Pura',
    description: 'Experimenta la emoción de la velocidad y la competencia en un ambiente seguro y controlado.'
  },
  {
    icon: '🎯',
    title: 'Desarrollo de Habilidades',
    description: 'Mejora tu concentración, reflejos y toma de decisiones bajo presión.'
  },
  {
    icon: '🤝',
    title: 'Comunidad',
    description: 'Forma parte de una comunidad apasionada por el automovilismo y haz nuevos amigos.'
  },
  {
    icon: '🚀',
    title: 'Puerta al Profesionalismo',
    description: 'Muchos pilotos de F1 y otras categorías comenzaron su carrera en el karting.'
  },
  {
    icon: '💪',
    title: 'Condición Física',
    description: 'Mejora tu resistencia, fuerza y coordinación mientras te diviertes.'
  },
  {
    icon: '🏆',
    title: 'Competencia Sana',
    description: 'Aprende a competir con respeto, fair play y espíritu deportivo.'
  }
];