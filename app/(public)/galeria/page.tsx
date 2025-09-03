import { Metadata } from 'next';
import GalleryClient from './GalleryClient';

export const metadata: Metadata = {
  title: 'Galería | IAME Series Perú',
  description: 'Explora fotos y videos de los eventos de karting más emocionantes de IAME Series Perú.',
  openGraph: {
    title: 'Galería | IAME Series Perú',
    description: 'Explora fotos y videos de los eventos de karting más emocionantes de IAME Series Perú.',
    type: 'website',
  },
};

export default function GalleryPage() {
  return <GalleryClient />;
}