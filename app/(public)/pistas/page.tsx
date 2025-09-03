import { Metadata } from 'next';
import TracksPageClient from './TracksPageClient';

export const metadata: Metadata = {
  title: 'Pistas - IAME Series Perú',
  description: 'Explora las pistas de karting de IAME Series Perú con visualización 3D y información detallada.',
};

export default function TracksPage() {
  return <TracksPageClient />;
}