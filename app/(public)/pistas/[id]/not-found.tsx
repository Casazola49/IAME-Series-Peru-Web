import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function TrackNotFound() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="p-8 text-center">
          <div className="mb-6">
            <svg 
              className="w-16 h-16 text-gray-400 mx-auto" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" 
              />
            </svg>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Pista no encontrada
          </h1>
          
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            La pista que buscas no existe o ha sido eliminada. 
            Puedes explorar otras pistas disponibles.
          </p>
          
          <div className="space-x-4">
            <Link href="/pistas">
              <Button>
                Ver todas las pistas
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline">
                Ir al inicio
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}