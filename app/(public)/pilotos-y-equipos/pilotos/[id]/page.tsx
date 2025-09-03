import { Metadata } from 'next';
import { Pilot } from '@/lib/types';
import PilotDetailClient from './PilotDetailClient';

interface PilotPageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: PilotPageProps): Promise<Metadata> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/pilots`, {
      cache: 'no-store'
    });
    
    if (!response.ok) {
      return {
        title: 'Piloto - IAME Series Perú',
        description: 'Información del piloto de IAME Series Perú'
      };
    }

    const data = await response.json();
    const pilot = data.data?.find((p: Pilot) => p.id === params.id);

    if (!pilot) {
      return {
        title: 'Piloto no encontrado - IAME Series Perú',
        description: 'El piloto solicitado no fue encontrado'
      };
    }

    return {
      title: `${pilot.fullName} #${pilot.number} - IAME Series Perú`,
      description: `Conoce más sobre ${pilot.fullName}, piloto #${pilot.number} que compite en IAME Series Perú. ${pilot.biography || ''}`,
      keywords: `${pilot.fullName}, piloto, karting, IAME Series Perú, número ${pilot.number}`,
    };
  } catch (error) {
    return {
      title: 'Piloto - IAME Series Perú',
      description: 'Información del piloto de IAME Series Perú'
    };
  }
}

export default function PilotPage({ params }: PilotPageProps) {
  return <PilotDetailClient pilotId={params.id} />;
}