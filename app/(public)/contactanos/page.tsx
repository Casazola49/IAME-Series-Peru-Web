import { Metadata } from 'next';
import ContactClient from './ContactClient';

export const metadata: Metadata = {
  title: 'Contáctanos - IAME Series Perú',
  description: 'Ponte en contacto con IAME Series Perú. Envíanos tus consultas, sugerencias o solicitudes de información.',
  openGraph: {
    title: 'Contáctanos - IAME Series Perú',
    description: 'Ponte en contacto con IAME Series Perú. Envíanos tus consultas, sugerencias o solicitudes de información.',
    type: 'website',
  },
};

export default function ContactPage() {
  return <ContactClient />;
}