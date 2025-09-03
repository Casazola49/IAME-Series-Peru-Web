'use client';

import { motion } from 'framer-motion';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import Card from '@/components/ui/Card';

interface TeamMember {
  name: string;
  position: string;
  image: string;
  description: string;
}

const teamMembers: TeamMember[] = [
  {
    name: 'Carlos Rodriguez',
    position: 'Director General',
    image: '/images/team/carlos-rodriguez.jpg',
    description: 'Con más de 15 años de experiencia en el karting profesional, Carlos lidera la visión estratégica de IAME Series Perú.'
  },
  {
    name: 'María González',
    position: 'Directora de Operaciones',
    image: '/images/team/maria-gonzalez.jpg',
    description: 'Especialista en gestión deportiva, María coordina todos los eventos y competencias de la serie.'
  },
  {
    name: 'Luis Mendoza',
    position: 'Director Técnico',
    image: '/images/team/luis-mendoza.jpg',
    description: 'Ingeniero mecánico con amplia experiencia en motorsport, supervisa los aspectos técnicos y reglamentarios.'
  },
  {
    name: 'Ana Vargas',
    position: 'Coordinadora de Comunicaciones',
    image: '/images/team/ana-vargas.jpg',
    description: 'Periodista deportiva especializada en automovilismo, gestiona la comunicación y relaciones públicas.'
  }
];

const milestones = [
  {
    year: '2018',
    title: 'Fundación',
    description: 'Nace IAME Series Perú con la visión de profesionalizar el karting en el país.'
  },
  {
    year: '2019',
    title: 'Primera Temporada',
    description: 'Se realiza la primera temporada oficial con 6 fechas y más de 50 pilotos participantes.'
  },
  {
    year: '2020',
    title: 'Expansión Nacional',
    description: 'La serie se expande a nivel nacional, incluyendo pistas en Lima, Arequipa y Trujillo.'
  },
  {
    year: '2021',
    title: 'Alianza Internacional',
    description: 'Se establece alianza con IAME Internacional para el suministro oficial de motores.'
  },
  {
    year: '2022',
    title: 'Reconocimiento FIA',
    description: 'La serie obtiene reconocimiento oficial de la Federación Internacional del Automóvil.'
  },
  {
    year: '2023',
    title: 'Crecimiento Digital',
    description: 'Lanzamiento de la plataforma digital y transmisiones en vivo de todas las carreras.'
  }
];

export default function AboutClient() {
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
              Quiénes Somos
            </h1>
            <p className="text-xl md:text-2xl max-w-3xl mx-auto">
              Somos la principal serie de karting profesional en Perú, 
              comprometidos con el desarrollo del automovilismo nacional.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Nuestra Misión
              </h2>
              <p className="text-lg text-gray-700 mb-6">
                Promover y desarrollar el karting profesional en Perú, brindando una plataforma 
                competitiva de clase mundial que permita a los pilotos nacionales alcanzar su 
                máximo potencial y proyectarse internacionalmente.
              </p>
              <p className="text-lg text-gray-700">
                Nos enfocamos en mantener los más altos estándares de seguridad, 
                competitividad y profesionalismo en cada evento que organizamos.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative"
            >
              <ResponsiveImage
                src="/images/about/mission-image.jpg"
                alt="IAME Series Perú en acción"
                width={600}
                height={400}
                className="rounded-lg shadow-lg"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="order-2 md:order-1"
            >
              <ResponsiveImage
                src="/images/about/vision-image.jpg"
                alt="Visión IAME Series Perú"
                width={600}
                height={400}
                className="rounded-lg shadow-lg"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="order-1 md:order-2"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Nuestra Visión
              </h2>
              <p className="text-lg text-gray-700 mb-6">
                Ser reconocidos como la serie de karting más prestigiosa de Sudamérica, 
                sirviendo como trampolín para que los talentos peruanos compitan en 
                campeonatos internacionales y fórmulas superiores.
              </p>
              <p className="text-lg text-gray-700">
                Aspiramos a convertir el karting en un deporte masivo en Perú, 
                inspirando a las nuevas generaciones a perseguir sus sueños en el automovilismo.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Nuestra Historia
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Un recorrido por los momentos más importantes que han marcado 
              el crecimiento de IAME Series Perú.
            </p>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-blue-600 h-full hidden md:block"></div>
            
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <motion.div
                  key={milestone.year}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className={`flex items-center ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  <div className={`w-full md:w-5/12 ${
                    index % 2 === 0 ? 'md:pr-8' : 'md:pl-8'
                  }`}>
                    <Card className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                          {milestone.year}
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {milestone.title}
                      </h3>
                      <p className="text-gray-700">
                        {milestone.description}
                      </p>
                    </Card>
                  </div>
                  
                  {/* Timeline dot */}
                  <div className="hidden md:block w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-lg"></div>
                  
                  <div className="hidden md:block w-5/12"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Nuestro Equipo
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Conoce a las personas que hacen posible cada evento de IAME Series Perú.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6 text-center h-full">
                  <div className="mb-4">
                    <ResponsiveImage
                      src={member.image}
                      alt={member.name}
                      width={200}
                      height={200}
                      className="rounded-full mx-auto"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {member.name}
                  </h3>
                  <p className="text-blue-600 font-semibold mb-3">
                    {member.position}
                  </p>
                  <p className="text-gray-700 text-sm">
                    {member.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-gradient-to-r from-blue-900 to-red-600 text-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Nuestros Valores
            </h2>
            <p className="text-lg max-w-2xl mx-auto">
              Los principios que guían cada decisión y acción en IAME Series Perú.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Excelencia',
                description: 'Buscamos la perfección en cada evento, desde la organización hasta la competencia.'
              },
              {
                title: 'Integridad',
                description: 'Actuamos con transparencia y honestidad en todas nuestras relaciones.'
              },
              {
                title: 'Pasión',
                description: 'El amor por el automovilismo impulsa todo lo que hacemos.'
              }
            ].map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <h3 className="text-2xl font-bold mb-4">{value.title}</h3>
                <p className="text-lg opacity-90">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}