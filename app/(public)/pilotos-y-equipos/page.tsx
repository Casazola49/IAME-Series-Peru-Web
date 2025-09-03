import { Metadata } from 'next';
import PilotsTeamsClient from './PilotsTeamsClient';

export const metadata: Metadata = {
  title: 'Pilotos y Equipos - IAME Series Perú',
  description: 'Conoce a los pilotos y equipos que compiten en IAME Series Perú. Explora perfiles, estadísticas y resultados.',
  keywords: 'pilotos, equipos, karting, IAME Series Perú, competidores, resultados',
};

export default function PilotsTeamsPage() {
  return <PilotsTeamsClient />;
}