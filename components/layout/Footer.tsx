'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '../../lib/utils';

interface FooterSection {
  title: string;
  links: {
    label: string;
    href: string;
  }[];
}

const footerSections: FooterSection[] = [
  {
    title: 'Eventos',
    links: [
      { label: 'Próximos Eventos', href: '/eventos' },
      { label: 'Resultados', href: '/eventos/resultados' },
      { label: 'Calendario', href: '/eventos/calendario' },
      { label: 'Inscripciones', href: '/eventos/inscripciones' },
    ],
  },
  {
    title: 'Pilotos',
    links: [
      { label: 'Todos los Pilotos', href: '/pilotos' },
      { label: 'Equipos', href: '/pilotos/equipos' },
      { label: 'Clasificaciones', href: '/pilotos/clasificaciones' },
      { label: 'Estadísticas', href: '/pilotos/estadisticas' },
    ],
  },
  {
    title: 'Información',
    links: [
      { label: 'Noticias', href: '/noticias' },
      { label: 'Pistas', href: '/pistas' },
      { label: 'Reglamentos', href: '/reglamentos' },
      { label: 'Quiénes Somos', href: '/quienes-somos' },
      { label: 'Contacto', href: '/contactanos' },
    ],
  },
  {
    title: 'Productos',
    links: [
      { label: 'Todos los Productos', href: '/productos' },
      { label: 'Karts Completos', href: '/productos?category=Karts Completos' },
      { label: 'Motores', href: '/productos?category=Motores' },
      { label: 'Accesorios', href: '/productos?category=Accesorios' },
    ],
  },
];

const socialLinks = [
  {
    name: 'Facebook',
    href: 'https://facebook.com/iameseriesperu',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/iameseriesperu',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.418-3.323c.928-.875 2.079-1.365 3.323-1.365s2.395.49 3.323 1.365c.928.875 1.418 2.026 1.418 3.323s-.49 2.448-1.418 3.244c-.928.796-2.079 1.297-3.323 1.297zm7.138 0c-1.297 0-2.448-.49-3.323-1.297-.875-.796-1.365-1.947-1.365-3.244s.49-2.448 1.365-3.323c.875-.875 2.026-1.365 3.323-1.365s2.448.49 3.323 1.365c.875.875 1.365 2.026 1.365 3.323s-.49 2.448-1.365 3.244c-.875.796-2.026 1.297-3.323 1.297z"/>
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@iameseriesperu',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
  },
  {
    name: 'Twitter',
    href: 'https://twitter.com/iameseriesperu',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
      </svg>
    ),
  },
];

const Footer: React.FC = () => {
  return (
    <footer className="bg-iame-gray-900 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-iame-blue rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">IA</span>
              </div>
              <div>
                <h3 className="text-lg font-bold">IAME Series Perú</h3>
              </div>
            </Link>
            <p className="text-iame-gray-400 text-sm mb-6">
              La serie de karting más emocionante del Perú. Únete a la competencia 
              y vive la adrenalina de las carreras profesionales.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'p-2 bg-iame-gray-800 rounded-lg text-iame-gray-400',
                    'hover:bg-iame-blue hover:text-white transition-colors duration-200'
                  )}
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                {section.title}
              </h4>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-iame-gray-400 hover:text-white transition-colors duration-200 text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Section */}
        <div className="py-8 border-t border-iame-gray-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h4 className="text-lg font-semibold mb-2">
                Mantente al día con IAME Series Perú
              </h4>
              <p className="text-iame-gray-400 text-sm">
                Recibe las últimas noticias, resultados de carreras y eventos especiales.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Tu correo electrónico"
                className={cn(
                  'flex-1 px-4 py-2 bg-iame-gray-800 border border-iame-gray-700',
                  'rounded-lg text-white placeholder-iame-gray-400',
                  'focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-transparent'
                )}
              />
              <button
                className={cn(
                  'px-6 py-2 bg-iame-blue text-white rounded-lg font-medium',
                  'hover:bg-iame-blue-600 transition-colors duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-iame-blue focus:ring-offset-2 focus:ring-offset-iame-gray-900'
                )}
              >
                Suscribirse
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="py-6 border-t border-iame-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-iame-gray-400 text-sm">
              © {new Date().getFullYear()} IAME Series Perú. Todos los derechos reservados.
            </div>
            <div className="flex space-x-6 text-sm">
              <Link
                href="/privacidad"
                className="text-iame-gray-400 hover:text-white transition-colors duration-200"
              >
                Política de Privacidad
              </Link>
              <Link
                href="/terminos"
                className="text-iame-gray-400 hover:text-white transition-colors duration-200"
              >
                Términos de Uso
              </Link>
              <Link
                href="/cookies"
                className="text-iame-gray-400 hover:text-white transition-colors duration-200"
              >
                Política de Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;