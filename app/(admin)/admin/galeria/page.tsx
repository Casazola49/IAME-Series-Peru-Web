import { Metadata } from 'next';
import GalleryAdminClient from './GalleryAdminClient';

export const metadata: Metadata = {
  title: 'Gestión de Galería | Admin IAME Series Perú',
  description: 'Administra fotos y videos de la galería de medios.',
};

export default function GalleryAdminPage() {
  return <GalleryAdminClient />;
}