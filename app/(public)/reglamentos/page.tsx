import { Metadata } from 'next';
import RegulationsClient from './RegulationsClient';

export const metadata: Metadata = {
  title: 'Reglamentos - IAME Series Perú',
  description: 'Consulta los reglamentos oficiales de IAME Series Perú. Accede a las reglas de competencia y descarga documentos oficiales.',
  keywords: ['reglamentos', 'reglas', 'IAME', 'karting', 'competencia', 'Perú'],
};

export default function RegulationsPage() {
  return <RegulationsClient />;
}