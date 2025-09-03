'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';

export interface HeaderProps {
  variant?: 'default' | 'transparent' | 'minimal';
  className?: string;
}

interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { label: 'Inicio', href: '/' },
  { 
    label: 'Eventos', 
    href: '/eventos',
    children: [
      { label: 'Próximos Eventos', href: '/eventos' },
      { label: 'Resultados', href: '/eventos/resultados' },
      { label: 'Calendario', href: '/eventos/calendario' },
    ]
  },
  { 
    label: 'Pilotos', 
    href: '/pilotos-y-equipos',
    children: [
      { label: 'Todos los Pilotos', href: '/pilotos-y-equipos' },
      { label: 'Equipos', href: '/pilotos-y-equipos?filter=teams' },
      { label: 'Podiums', href: '/pilotos-y-equipos?filter=podiums' },
    ]
  },
  { label: 'Noticias', href: '/noticias' },
  { 
    label: 'Productos', 
    href: '/productos',
    children: [
      { label: 'Todos los Productos', href: '/productos' },
      { label: 'Karts Completos', href: '/productos?category=Karts Completos' },
      { label: 'Motores', href: '/productos?category=Motores' },
      { label: 'Chasis', href: '/productos?category=Chasis' },
      { label: 'Accesorios', href: '/productos?category=Accesorios' },
    ]
  },
  { label: 'Pistas', href: '/pistas' },
  { label: 'Galería', href: '/galeria' },
  { label: 'Cómo ser Piloto', href: '/como-ser-piloto' },
  { label: 'Reglamentos', href: '/reglamentos' },
  { label: 'Quiénes Somos', href: '/quienes-somos' },
];

const Header: React.FC<HeaderProps> = ({ variant = 'default', className }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const variantStyles = {
    default: 'bg-white shadow-sm border-b border-gray-200',
    transparent: 'bg-transparent',
    minimal: 'bg-white border-b border-gray-100',
  };

  return (
    <header className={cn(
      'sticky top-0 z-40 w-full transition-all duration-200',
      variantStyles[variant],
      className
    )}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">IA</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-gray-900">
                IAME Series Perú
              </h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <div key={item.href} className="relative group">
                <Link
                  href={item.href}
                  className={cn(
                    'px-3 py-2 text-sm font-medium transition-colors duration-200',
                    'hover:text-blue-600',
                    isActive(item.href)
                      ? 'text-blue-600'
                      : 'text-gray-700'
                  )}
                >
                  {item.label}
                </Link>
                
                {/* Dropdown Menu */}
                {item.children && (
                  <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="py-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            'block px-4 py-2 text-sm transition-colors duration-200',
                            'hover:bg-gray-50 hover:text-blue-600',
                            isActive(child.href)
                              ? 'text-blue-600 bg-blue-50'
                              : 'text-gray-700'
                          )}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* CTA Button */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link href="/contactanos">
              <Button variant="outline" size="sm">
                Contacto
              </Button>
            </Link>
            <Link href="/eventos">
              <Button size="sm">
                Ver Eventos
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            aria-label="Abrir menú"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4 animate-slide-down">
            <nav className="space-y-2">
              {navItems.map((item) => (
                <div key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'block px-3 py-2 text-base font-medium rounded-lg transition-colors duration-200',
                      'hover:bg-gray-50 hover:text-blue-600',
                      isActive(item.href)
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-700'
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                  
                  {/* Mobile Submenu */}
                  {item.children && (
                    <div className="ml-4 mt-2 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            'block px-3 py-1 text-sm rounded-lg transition-colors duration-200',
                            'hover:bg-gray-50 hover:text-blue-600',
                            isActive(child.href)
                              ? 'text-blue-600 bg-blue-50'
                              : 'text-gray-600'
                          )}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              {/* Mobile CTA Buttons */}
              <div className="pt-4 space-y-2">
                <Link href="/contactanos">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Contacto
                  </Button>
                </Link>
                <Link href="/eventos">
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Ver Eventos
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;