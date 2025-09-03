import { Metadata } from 'next';
import AboutClient from './AboutClient';

export const metadata: Metadata = {
  title: 'Quiénes Somos - IAME Series Perú',
  description: 'Conoce más sobre IAME Series Perú, nuestra misión, historia y el equipo que hace posible el karting profesional en el país.',
  openGraph: {
    title: 'Quiénes Somos - IAME Series Perú',
    description: 'Conoce más sobre IAME Series Perú, nuestra misión, historia y el equipo que hace posible el karting profesional en el país.',
    type: 'website',
  },
};

export default function AboutPage() {
  return <AboutClient />;
}