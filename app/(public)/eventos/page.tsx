import { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import EventsTimeline from '@/components/sections/EventsTimeline';

export const metadata: Metadata = {
  title: 'Eventos - IAME Series Perú',
  description: 'Calendario de eventos y resultados de IAME Series Perú. Mantente al día con las próximas carreras y revisa los resultados de eventos pasados.',
};

export default function EventsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Calendario de Eventos
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Descubre las próximas carreras y revive los momentos más emocionantes 
              de los eventos pasados de IAME Series Perú.
            </p>
          </div>
          
          <EventsTimeline />
        </div>
      </main>

      <Footer />
    </div>
  );
}