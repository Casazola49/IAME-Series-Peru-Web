import { Metadata } from 'next';
import ProductsPageClient from './ProductsPageClient';

export const metadata: Metadata = {
  title: 'Productos - IAME Series Perú',
  description: 'Explora nuestra gama completa de productos de karting con visualización 3D interactiva. Encuentra karts, motores, partes y accesorios de la más alta calidad.',
  keywords: 'karting, productos, karts, motores, partes, accesorios, IAME, Perú',
  openGraph: {
    title: 'Productos - IAME Series Perú',
    description: 'Explora nuestra gama completa de productos de karting con visualización 3D interactiva.',
    type: 'website',
  },
};

export default function ProductsPage() {
  return <ProductsPageClient />;
}