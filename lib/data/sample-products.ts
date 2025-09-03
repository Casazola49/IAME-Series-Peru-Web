import { Product, KartPart } from '@/lib/types';

// Sample kart parts for 3D interaction
export const sampleKartParts: KartPart[] = [
  {
    id: 'engine',
    name: 'Motor IAME X30',
    description: 'Motor de alto rendimiento IAME X30 con tecnología de punta para competición profesional.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/engine1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/engine2.jpg'
    ],
    position: [0, 0.5, -0.5],
    meshName: 'engine'
  },
  {
    id: 'chassis',
    name: 'Chasis CRG Road Rebel',
    description: 'Chasis de fibra de carbono ultraligero diseñado para máximo rendimiento en pista.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/chassis1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/chassis2.jpg'
    ],
    position: [0, 0.2, 0],
    meshName: 'chassis'
  },
  {
    id: 'wheels-front',
    name: 'Llantas Delanteras Vega',
    description: 'Llantas delanteras de alta adherencia para condiciones de pista seca.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/wheels1.jpg'
    ],
    position: [0, 0, -0.8],
    meshName: 'front-wheels'
  },
  {
    id: 'wheels-rear',
    name: 'Llantas Traseras Vega',
    description: 'Llantas traseras de compuesto blando para máxima tracción en curvas.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/wheels2.jpg'
    ],
    position: [0, 0, 0.8],
    meshName: 'rear-wheels'
  },
  {
    id: 'seat',
    name: 'Asiento Tillett B5',
    description: 'Asiento ergonómico de fibra de vidrio con soporte lumbar ajustable.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/seat1.jpg'
    ],
    position: [0, 0.4, 0.3],
    meshName: 'seat'
  }
];

// Sample products data
export const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Kart Completo IAME X30 Senior',
    description: 'Kart completo de competición con motor IAME X30, chasis CRG y componentes de alta gama. Perfecto para pilotos senior que buscan el máximo rendimiento en pista.',
    price: 8500,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/kart-complete-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/kart-complete-2.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/kart-complete-3.jpg'
    ],
    featured: true,
    category: 'Karts Completos',
    order: 1,
    specifications: [
      { name: 'Motor', value: 'IAME X30 Senior' },
      { name: 'Potencia', value: '30', unit: ' HP' },
      { name: 'Peso', value: '75', unit: ' kg' },
      { name: 'Chasis', value: 'CRG Road Rebel' },
      { name: 'Frenos', value: 'Brembo 206mm' }
    ],
    model3dUrl: '/models/karts/default-kart.glb',
    parts: sampleKartParts,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: '2',
    name: 'Motor IAME X30 Senior',
    description: 'Motor de 2 tiempos refrigerado por agua, diseñado específicamente para la categoría Senior. Incluye carburador Tillotson y sistema de arranque eléctrico.',
    price: 3200,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/engine-x30-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/engine-x30-2.jpg'
    ],
    featured: true,
    category: 'Motores',
    order: 2,
    specifications: [
      { name: 'Cilindrada', value: '125', unit: ' cc' },
      { name: 'Potencia', value: '30', unit: ' HP' },
      { name: 'Peso', value: '11.5', unit: ' kg' },
      { name: 'Refrigeración', value: 'Agua' },
      { name: 'Arranque', value: 'Eléctrico' }
    ],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10')
  },
  {
    id: '3',
    name: 'Chasis CRG Road Rebel',
    description: 'Chasis de competición fabricado en acero al cromo-molibdeno con geometría optimizada para máximo rendimiento. Incluye kit de montaje completo.',
    price: 2800,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/chassis-crg-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/chassis-crg-2.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/chassis-crg-3.jpg'
    ],
    featured: true,
    category: 'Chasis',
    order: 3,
    specifications: [
      { name: 'Material', value: 'Acero Cr-Mo' },
      { name: 'Peso', value: '32', unit: ' kg' },
      { name: 'Batalla', value: '1040', unit: ' mm' },
      { name: 'Trocha Delantera', value: '1420', unit: ' mm' },
      { name: 'Trocha Trasera', value: '1380', unit: ' mm' }
    ],
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-08')
  },
  {
    id: '4',
    name: 'Juego de Llantas Vega XM3',
    description: 'Set completo de 4 llantas Vega XM3 para condiciones de pista seca. Compuesto medio para durabilidad y rendimiento equilibrado.',
    price: 420,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/tires-vega-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/tires-vega-2.jpg'
    ],
    featured: false,
    category: 'Llantas',
    order: 4,
    specifications: [
      { name: 'Compuesto', value: 'XM3 Medio' },
      { name: 'Medida Delantera', value: '10x4.60-5' },
      { name: 'Medida Trasera', value: '11x7.10-5' },
      { name: 'Presión Recomendada', value: '0.8-1.0', unit: ' bar' }
    ],
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-05')
  },
  {
    id: '5',
    name: 'Asiento Tillett B5',
    description: 'Asiento de fibra de vidrio con diseño ergonómico y soporte lumbar. Disponible en diferentes tallas para adaptarse a cada piloto.',
    price: 280,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/seat-tillett-1.jpg'
    ],
    featured: false,
    category: 'Accesorios',
    order: 5,
    specifications: [
      { name: 'Material', value: 'Fibra de Vidrio' },
      { name: 'Peso', value: '3.2', unit: ' kg' },
      { name: 'Tallas', value: 'S, M, L, XL' },
      { name: 'Color', value: 'Negro/Azul' }
    ],
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03')
  },
  {
    id: '6',
    name: 'Kit de Frenos Brembo',
    description: 'Sistema de frenos completo Brembo con disco de 206mm, pinza de 2 pistones y pastillas de alto rendimiento.',
    price: 650,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/brakes-brembo-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/brakes-brembo-2.jpg'
    ],
    featured: false,
    category: 'Frenos',
    order: 6,
    specifications: [
      { name: 'Disco', value: '206', unit: ' mm' },
      { name: 'Pinza', value: '2 Pistones' },
      { name: 'Material Disco', value: 'Acero Inoxidable' },
      { name: 'Pastillas', value: 'Compuesto Racing' }
    ],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: '7',
    name: 'Casco Arai GP-6S',
    description: 'Casco de competición homologado FIA con tecnología avanzada de absorción de impactos y sistema de ventilación optimizado.',
    price: 1200,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/helmet-arai-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/helmet-arai-2.jpg'
    ],
    featured: true,
    category: 'Seguridad',
    order: 7,
    specifications: [
      { name: 'Homologación', value: 'FIA 8859-2015' },
      { name: 'Peso', value: '1.35', unit: ' kg' },
      { name: 'Material', value: 'Fibra de Carbono' },
      { name: 'Tallas', value: 'XS-XL' }
    ],
    createdAt: new Date('2023-12-28'),
    updatedAt: new Date('2023-12-28')
  },
  {
    id: '8',
    name: 'Mono de Competición Sparco',
    description: 'Mono de una pieza homologado CIK-FIA Level 2 con tecnología Hocotex para máxima transpirabilidad y comodidad.',
    price: 380,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/suit-sparco-1.jpg'
    ],
    featured: false,
    category: 'Seguridad',
    order: 8,
    specifications: [
      { name: 'Homologación', value: 'CIK-FIA Level 2' },
      { name: 'Material', value: 'Hocotex' },
      { name: 'Tallas', value: '46-62' },
      { name: 'Colores', value: 'Azul, Rojo, Negro' }
    ],
    createdAt: new Date('2023-12-25'),
    updatedAt: new Date('2023-12-25')
  }
];

// Helper function to get featured products
export const getFeaturedProducts = (): Product[] => {
  return sampleProducts.filter(product => product.featured);
};

// Helper function to get products by category
export const getProductsByCategory = (category: string): Product[] => {
  return sampleProducts.filter(product => product.category === category);
};

// Helper function to get all categories
export const getCategories = (): string[] => {
  const categories = [...new Set(sampleProducts.map(product => product.category))];
  return categories.sort();
};