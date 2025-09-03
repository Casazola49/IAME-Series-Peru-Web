'use client';

import { motion } from 'framer-motion';
import Card from '@/components/ui/Card';
import ResponsiveImage from '@/components/ui/ResponsiveImage';

const testimonials = [
  {
    id: 1,
    name: 'Carlos Mendoza',
    age: 24,
    category: 'Senior Max',
    years: 8,
    achievements: ['Campeón Nacional 2023', '3er lugar Sudamericano 2022'],
    quote: 'Comenzé en el karting a los 16 años sin experiencia previa. IAME Series Perú me dio todas las herramientas y el apoyo necesario para desarrollar mi carrera. Hoy soy piloto profesional y no puedo estar más agradecido.',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/pilot-carlos',
    background: 'Estudiante de ingeniería que descubrió su pasión por el automovilismo'
  },
  {
    id: 2,
    name: 'María Fernanda Silva',
    age: 19,
    category: 'Junior Max',
    years: 5,
    achievements: ['Campeona Femenina 2023', 'Mejor Novato 2019'],
    quote: 'El karting cambió mi vida completamente. Me enseñó disciplina, perseverancia y me abrió puertas que nunca imaginé. Ahora estoy compitiendo a nivel internacional y mi sueño es llegar a la Fórmula 1.',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/pilot-maria',
    background: 'Primera mujer en ganar el campeonato juvenil en Perú'
  },
  {
    id: 3,
    name: 'Diego Ramírez',
    age: 32,
    category: 'DD2 Masters',
    years: 12,
    achievements: ['5x Campeón Nacional', 'Piloto Instructor Certificado'],
    quote: 'Empecé como hobby y se convirtió en mi profesión. El karting me ha dado una familia, una carrera y experiencias increíbles. Es el deporte más puro del automovilismo.',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/pilot-diego',
    background: 'Empresario que encontró en el karting su segunda carrera'
  },
  {
    id: 4,
    name: 'Sebastián Torres',
    age: 16,
    category: 'Mini Max',
    years: 3,
    achievements: ['Revelación del Año 2023', 'Podio en debut'],
    quote: 'Mis padres me apoyaron desde el primer día. En IAME Series encontré mentores increíbles que me han ayudado a crecer como piloto y como persona. ¡Mi meta es competir en Europa!',
    image: 'https://res.cloudinary.com/demo/image/upload/v1/pilot-sebastian',
    background: 'Joven promesa del karting peruano'
  }
];

const successStats = [
  { number: '150+', label: 'Pilotos Formados', icon: '👨‍🏫' },
  { number: '25+', label: 'Campeones Nacionales', icon: '🏆' },
  { number: '8', label: 'Pilotos en Europa', icon: '🌍' },
  { number: '95%', label: 'Satisfacción', icon: '⭐' }
];

export default function TestimonialsSection() {
  return (
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <motion.h2 
          className="text-4xl font-bold text-white mb-4"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Historias de Éxito
        </motion.h2>
        <motion.p 
          className="text-xl text-gray-300 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          Conoce a algunos de nuestros pilotos que han logrado sus sueños en el karting
        </motion.p>
      </div>

      {/* Success Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        {successStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <div className="text-4xl mb-2">{stat.icon}</div>
            <div className="text-3xl font-bold text-white mb-1">{stat.number}</div>
            <div className="text-gray-300 text-sm">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Testimonials Grid */}
      <div className="grid md:grid-cols-2 gap-8">
        {testimonials.map((testimonial, index) => (
          <motion.div
            key={testimonial.id}
            className="testimonial-card"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.2 }}
            viewport={{ once: true }}
          >
            <Card className="bg-white p-8 h-full hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-start space-x-4 mb-6">
                <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                  <ResponsiveImage
                    src={testimonial.image}
                    alt={testimonial.name}
                    width={300}
                    height={300}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{testimonial.name}</h3>
                  <p className="text-gray-600">{testimonial.age} años • {testimonial.category}</p>
                  <p className="text-sm text-gray-500">{testimonial.years} años en karting</p>
                </div>
              </div>

              <blockquote className="text-gray-700 mb-6 italic leading-relaxed">
                "{testimonial.quote}"
              </blockquote>

              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Logros Destacados:</h4>
                  <ul className="space-y-1">
                    {testimonial.achievements.map((achievement, achIndex) => (
                      <li key={achIndex} className="flex items-center text-sm text-gray-600">
                        <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                        {achievement}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500 italic">{testimonial.background}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Call to Action within testimonials */}
      <motion.div
        className="mt-16 text-center"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <Card className="bg-gradient-to-r from-blue-600 to-red-600 p-8 text-white">
          <h3 className="text-2xl font-bold mb-4">¿Listo para escribir tu propia historia de éxito?</h3>
          <p className="text-lg mb-6 opacity-90">
            Únete a más de 150 pilotos que han comenzado su carrera con nosotros
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Contactar Ahora
            </motion.button>
            <motion.button
              className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Ver Más Testimonios
            </motion.button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}