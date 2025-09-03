'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import { useIsMobile, useIsTouchDevice } from '../../lib/hooks/useMediaQuery';
import { MobileOptimizer } from '../../lib/utils/mobile-optimization';
import { 
  Menu, 
  X, 
  Home, 
  Calendar, 
  Users, 
  Newspaper, 
  ShoppingCart, 
  MapPin, 
  Camera, 
  UserPlus, 
  FileText, 
  Info, 
  Phone 
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { 
    label: 'Inicio', 
    href: '/', 
    icon: <Home className="w-5 h-5" /> 
  },
  { 
    label: 'Eventos', 
    href: '/eventos', 
    icon: <Calendar className="w-5 h-5" />,
    children: [
      { label: 'Próximos Eventos', href: '/eventos', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Resultados', href: '/eventos/resultados', icon: <Calendar className="w-4 h-4" /> },
    ]
  },
  { 
    label: 'Pilotos', 
    href: '/pilotos-y-equipos', 
    icon: <Users className="w-5 h-5" />,
    children: [
      { label: 'Todos los Pilotos', href: '/pilotos-y-equipos', icon: <Users className="w-4 h-4" /> },
      { label: 'Equipos', href: '/pilotos-y-equipos?filter=teams', icon: <Users className="w-4 h-4" /> },
      { label: 'Podiums', href: '/pilotos-y-equipos?filter=podiums', icon: <Users className="w-4 h-4" /> },
    ]
  },
  { 
    label: 'Noticias', 
    href: '/noticias', 
    icon: <Newspaper className="w-5 h-5" /> 
  },
  { 
    label: 'Productos', 
    href: '/productos', 
    icon: <ShoppingCart className="w-5 h-5" /> 
  },
  { 
    label: 'Pistas', 
    href: '/pistas', 
    icon: <MapPin className="w-5 h-5" /> 
  },
  { 
    label: 'Galería', 
    href: '/galeria', 
    icon: <Camera className="w-5 h-5" /> 
  },
  { 
    label: 'Cómo ser Piloto', 
    href: '/como-ser-piloto', 
    icon: <UserPlus className="w-5 h-5" /> 
  },
  { 
    label: 'Reglamentos', 
    href: '/reglamentos', 
    icon: <FileText className="w-5 h-5" /> 
  },
  { 
    label: 'Quiénes Somos', 
    href: '/quienes-somos', 
    icon: <Info className="w-5 h-5" /> 
  },
  { 
    label: 'Contacto', 
    href: '/contactanos', 
    icon: <Phone className="w-5 h-5" /> 
  },
];

interface MobileNavigationProps {
  className?: string;
}

export default function MobileNavigation({ className }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const isTouch = useIsTouchDevice();
  const [animationConfig, setAnimationConfig] = useState(MobileOptimizer.getAnimationConfig());

  useEffect(() => {
    setAnimationConfig(MobileOptimizer.getAnimationConfig());
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
    setExpandedItems(new Set());
  }, [pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const toggleExpanded = (href: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(href)) {
      newExpanded.delete(href);
    } else {
      newExpanded.add(href);
    }
    setExpandedItems(newExpanded);
  };

  const handleItemClick = (item: NavItem) => {
    if (item.children && item.children.length > 0) {
      toggleExpanded(item.href);
    } else {
      setIsOpen(false);
    }
  };

  // Don't render on desktop
  if (!isMobile) {
    return null;
  }

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'fixed top-4 right-4 z-50 p-3 bg-white rounded-full shadow-lg',
          'text-gray-700 hover:text-blue-600 transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
          isTouch && 'touch-manipulation',
          className
        )}
        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <Menu className="w-6 h-6" />
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Menu */}
      <div
        className={cn(
          'fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white z-50',
          'transform transition-transform duration-300 ease-in-out',
          'shadow-2xl overflow-y-auto',
          isOpen ? 'translate-x-0' : 'translate-x-full',
          !animationConfig.enableComplexAnimations && 'transition-none'
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">IA</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">IAME Series</h2>
              <p className="text-sm text-gray-600">Perú</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <div>
                  {/* Main Item */}
                  <button
                    onClick={() => handleItemClick(item)}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-lg',
                      'text-left transition-colors duration-200',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1',
                      isTouch && 'touch-manipulation',
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={cn(
                        isActive(item.href) ? 'text-blue-600' : 'text-gray-500'
                      )}>
                        {item.icon}
                      </span>
                      <span className="font-medium">{item.label}</span>
                    </div>
                    
                    {item.children && item.children.length > 0 && (
                      <svg
                        className={cn(
                          'w-5 h-5 transition-transform duration-200',
                          expandedItems.has(item.href) ? 'rotate-180' : 'rotate-0'
                        )}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    )}
                  </button>

                  {/* Submenu */}
                  {item.children && expandedItems.has(item.href) && (
                    <ul className={cn(
                      'mt-2 ml-4 space-y-1 border-l-2 border-gray-200 pl-4',
                      animationConfig.enableComplexAnimations && 'animate-slide-down'
                    )}>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className={cn(
                              'flex items-center space-x-3 p-2 rounded-lg',
                              'text-sm transition-colors duration-200',
                              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1',
                              isTouch && 'touch-manipulation',
                              isActive(child.href)
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                            )}
                            onClick={() => setIsOpen(false)}
                          >
                            <span className={cn(
                              isActive(child.href) ? 'text-blue-600' : 'text-gray-400'
                            )}>
                              {child.icon}
                            </span>
                            <span>{child.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Direct link for items without children */}
                {(!item.children || item.children.length === 0) && (
                  <Link
                    href={item.href}
                    className={cn(
                      'block w-full p-3 rounded-lg',
                      'transition-colors duration-200',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1',
                      isTouch && 'touch-manipulation',
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={cn(
                        isActive(item.href) ? 'text-blue-600' : 'text-gray-500'
                      )}>
                        {item.icon}
                      </span>
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 mt-auto">
          <div className="text-center text-sm text-gray-500">
            © 2024 IAME Series Perú
          </div>
        </div>
      </div>
    </>
  );
}