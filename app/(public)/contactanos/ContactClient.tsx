'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ContactForm from './ContactForm';

interface ContactInfo {
  icon: string;
  title: string;
  details: string[];
}

const contactInfo: ContactInfo[] = [
  {
    icon: '📧',
    title: 'Email',
    details: [
      'info@iameseriespe.com',
      'eventos@iameseriespe.com',
      'prensa@iameseriespe.com'
    ]
  },
  {
    icon: '📱',
    title: 'Teléfono',
    details: [
      '+51 1 234-5678',
      '+51 987-654-321'
    ]
  },
  {
    icon: '📍',
    title: 'Oficina Principal',
    details: [
      'Av. Javier Prado Este 123',
      'San Isidro, Lima 15036',
      'Perú'
    ]
  },
  {
    icon: '🕒',
    title: 'Horarios de Atención',
    details: [
      'Lunes a Viernes: 9:00 AM - 6:00 PM',
      'Sábados: 9:00 AM - 1:00 PM',
      'Domingos: Cerrado'
    ]
  }
];

const socialLinks = [
  {
    name: 'Facebook',
    url: 'https://facebook.com/iameseriespe',
    icon: '📘'
  },
  {
    name: 'Instagram',
    url: 'https://instagram.com/iameseriespe',
    icon: '📷'
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com/iameseriespe',
    icon: '📺'
  },
  {
    name: 'TikTok',
    url: 'https://tiktok.com/@iameseriespe',
    icon: '🎵'
  }
];

export default function ContactClient() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-900 to-red-600 text-white py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Contáctanos
            </h1>
            <p className="text-xl md:text-2xl max-w-3xl mx-auto">
              ¿Tienes alguna pregunta o quieres ser parte de IAME Series Perú? 
              Estamos aquí para ayudarte.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Form and Info Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Envíanos un Mensaje
                </h2>
                <ContactForm />
              </Card>
            </motion.div>

            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Información de Contacto
              </h2>
              
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="text-2xl">{info.icon}</div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {info.title}
                        </h3>
                        {info.details.map((detail, detailIndex) => (
                          <p key={detailIndex} className="text-gray-700">
                            {detail}
                          </p>
                        ))}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Nuestra Ubicación
            </h2>
            <p className="text-lg text-gray-700">
              Visítanos en nuestra oficina principal en San Isidro, Lima.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="rounded-lg overflow-hidden shadow-lg"
          >
            {/* Embedded Google Maps */}
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3901.3147!2d-77.0282!3d-12.0464!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c6f7e1e1e1e1%3A0x1e1e1e1e1e1e1e1e!2sAv.%20Javier%20Prado%20Este%2C%20San%20Isidro%2015036!5e0!3m2!1sen!2spe!4v1234567890123"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación IAME Series Perú"
            ></iframe>
          </motion.div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Síguenos en Redes Sociales
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Mantente al día con las últimas noticias y eventos de IAME Series Perú.
            </p>
          </motion.div>

          <div className="flex justify-center space-x-6">
            {socialLinks.map((social, index) => (
              <motion.a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white p-4 rounded-full shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="text-2xl">{social.icon}</div>
                <span className="sr-only">{social.name}</span>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Preguntas Frecuentes
            </h2>
            <p className="text-lg text-gray-700">
              Encuentra respuestas a las consultas más comunes.
            </p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-6">
            {[
              {
                question: '¿Cómo puedo participar en IAME Series Perú?',
                answer: 'Para participar necesitas tener licencia de piloto vigente, cumplir con los requisitos técnicos del reglamento y registrarte antes de cada fecha. Contáctanos para más información sobre el proceso de inscripción.'
              },
              {
                question: '¿Cuál es el costo de participación?',
                answer: 'Los costos varían según la categoría y el tipo de participación. Incluyen inscripción, verificación técnica y otros servicios. Te proporcionaremos un desglose detallado al contactarnos.'
              },
              {
                question: '¿Ofrecen servicios de alquiler de karts?',
                answer: 'Trabajamos con partners oficiales que ofrecen servicios de alquiler y preparación de karts. Podemos conectarte con proveedores confiables según tus necesidades.'
              },
              {
                question: '¿Cómo puedo obtener el reglamento técnico?',
                answer: 'El reglamento técnico está disponible en nuestra sección de Reglamentos. También puedes solicitarlo directamente a través de este formulario de contacto.'
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {faq.question}
                  </h3>
                  <p className="text-gray-700">
                    {faq.answer}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}