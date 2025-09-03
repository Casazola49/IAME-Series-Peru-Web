import { Metadata } from 'next';
import { Team } from '@/lib/types';
import TeamDetailClient from './TeamDetailClient';

interface TeamPageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: TeamPageProps): Promise<Metadata> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/teams`, {
      cache: 'no-store'
    });
    
    if (!response.ok) {
      return {
        title: 'Equipo - IAME Series Perú',
        description: 'Información del equipo de IAME Series Perú'
      };
    }

    const data = await response.json();
    const team = data.data?.find((t: Team) => t.id === params.id);

    if (!team) {
      return {
        title: 'Equipo no encontrado - IAME Series Perú',
        description: 'El equipo solicitado no fue encontrado'
      };
    }

    return {
      title: `${team.name} - IAME Series Perú`,
      description: `Conoce más sobre ${team.name}, equipo de ${team.origin} que compite en IAME Series Perú. ${team.description || ''}`,
      keywords: `${team.name}, equipo, karting, IAME Series Perú, ${team.origin}`,
    };
  } catch (error) {
    return {
      title: 'Equipo - IAME Series Perú',
      description: 'Información del equipo de IAME Series Perú'
    };
  }
}

export default function TeamPage({ params }: TeamPageProps) {
  return <TeamDetailClient teamId={params.id} />;
}