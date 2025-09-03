'use client';

import { createHomepageSections } from '@/lib/data/homepage-config';

export default function StaticHomepage() {
  const sections = createHomepageSections();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-800">
      {/* Navigation */}
      <nav className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-white font-bold text-xl">
            IAME Series Perú
          </div>
          <div className="hidden md:flex space-x-6 text-white">
            <a href="/eventos" className="hover:text-blue-400 transition-colors">Eventos</a>
            <a href="/noticias" className="hover:text-blue-400 transition-colors">Noticias</a>
            <a href="/productos" className="hover:text-red-400 transition-colors">Productos</a>
            <a href="/pilotos-y-equipos" className="hover:text-blue-400 transition-colors">Pilotos</a>
            <a href="/pistas" className="hover:text-red-400 transition-colors">Pistas</a>
          </div>
          <button className="md:hidden text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Static kart icon */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 opacity-20">
        <svg width="80" height="80" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="25" width="40" height="15" rx="7" fill="#0033A0"/>
          <rect x="12" y="27" width="36" height="11" rx="5" fill="#E30613"/>
          <circle cx="18" cy="45" r="8" fill="#333"/>
          <circle cx="42" cy="45" r="8" fill="#333"/>
          <circle cx="18" cy="45" r="5" fill="#666"/>
          <circle cx="42" cy="45" r="5" fill="#666"/>
          <circle cx="30" cy="20" r="8" fill="#FFF"/>
          <circle cx="30" cy="20" r="6" fill="#0033A0"/>
          <rect x="28" y="15" width="4" height="8" rx="2" fill="#333"/>
        </svg>
      </div>

      {/* Content sections stacked vertically */}
      <main className="relative z-20">
        {sections.map((section) => (
          <section 
            key={section.id}
            className={`min-h-screen flex items-center justify-center py-20 ${section.className || ''}`}
          >
            {section.content}
          </section>
        ))}
      </main>

      {/* Footer */}
      <footer className="bg-black/20 backdrop-blur-sm border-t border-white/10">
        <div className="container mx-auto px-4 py-6 text-center text-white/70">
          © 2024 IAME Series Perú. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}