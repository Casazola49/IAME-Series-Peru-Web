import { Metadata } from 'next';
import BecomeAPilotClient from './BecomeAPilotClient';

export const metadata: Metadata = {
  title: 'Cómo ser Piloto - IAME Series Perú',
  description: 'Descubre cómo convertirte en piloto de karting con IAME Series Perú. Guía paso a paso, requisitos y todo lo que necesitas saber para comenzar tu carrera en el karting.',
  keywords: 'karting, piloto, IAME, Peru, como ser piloto, carrera, automovilismo',
  openGraph: {
    title: 'Cómo ser Piloto - IAME Series Perú',
    description: 'Descubre cómo convertirte en piloto de karting con IAME Series Perú',
    type: 'website',
  },
};

export default function BecomeAPilotPage() {
  return <BecomeAPilotClient />;
}