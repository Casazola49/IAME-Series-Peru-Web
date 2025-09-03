import { Track } from '../types';

export const sampleTracks: Track[] = [
  {
    id: 'track1',
    name: 'Circuito Internacional de Lima',
    location: 'Lima, Perú',
    layoutImage: '/images/tracks/lima-layout.jpg',
    model3dUrl: '/models/tracks/lima.glb',
    length: 1200,
    turns: 14,
    description: 'El circuito principal de IAME Series Perú, ubicado en Lima. Este trazado técnico combina curvas rápidas y lentas, ofreciendo un desafío completo para los pilotos. Con una longitud de 1200 metros y 14 curvas estratégicamente ubicadas, es considerado uno de los circuitos más completos del país.',
    gallery: [
      '/images/tracks/lima1.jpg',
      '/images/tracks/lima2.jpg',
      '/images/tracks/lima3.jpg',
      '/images/tracks/lima4.jpg'
    ],
    lapRecord: {
      time: '1:21.456',
      pilotId: 'pilot3',
      date: new Date('2024-06-30')
    }
  },
  {
    id: 'track2',
    name: 'Autódromo de Arequipa',
    location: 'Arequipa, Perú',
    layoutImage: '/images/tracks/arequipa-layout.jpg',
    model3dUrl: '/models/tracks/arequipa.glb',
    length: 980,
    turns: 10,
    description: 'Circuito técnico en la ciudad blanca de Arequipa. Conocido por sus curvas cerradas y su diseño compacto, este trazado pone a prueba la precisión y habilidad de los pilotos. La altitud de Arequipa añade un desafío adicional en términos de rendimiento del motor.',
    gallery: [
      '/images/tracks/arequipa1.jpg',
      '/images/tracks/arequipa2.jpg'
    ],
    lapRecord: {
      time: '1:18.234',
      pilotId: 'pilot1',
      date: new Date('2024-05-25')
    }
  },
  {
    id: 'track3',
    name: 'Pista Norte Trujillo',
    location: 'Trujillo, Perú',
    layoutImage: '/images/tracks/trujillo-layout.jpg',
    model3dUrl: '/models/tracks/trujillo.glb',
    length: 1100,
    turns: 12,
    description: 'Circuito rápido del norte del país, caracterizado por sus largas rectas y curvas de alta velocidad. Este trazado favorece a los pilotos agresivos y permite adelantamientos espectaculares. La superficie lisa y el clima favorable de Trujillo lo convierten en uno de los favoritos de los competidores.',
    gallery: [
      '/images/tracks/trujillo1.jpg',
      '/images/tracks/trujillo2.jpg',
      '/images/tracks/trujillo3.jpg'
    ],
    lapRecord: {
      time: '1:19.876',
      pilotId: 'pilot2',
      date: new Date('2024-04-20')
    }
  },
  {
    id: 'track4',
    name: 'Kartódromo Cusco',
    location: 'Cusco, Perú',
    layoutImage: '/images/tracks/cusco-layout.jpg',
    model3dUrl: '/models/tracks/cusco.glb',
    length: 950,
    turns: 11,
    description: 'Situado en la histórica ciudad del Cusco, este kartódromo ofrece una experiencia única con vistas espectaculares de los Andes. El circuito presenta desafíos únicos debido a la altitud, requiriendo ajustes especiales en la configuración de los karts.',
    gallery: [
      '/images/tracks/cusco1.jpg',
      '/images/tracks/cusco2.jpg'
    ],
    lapRecord: {
      time: '1:22.789',
      pilotId: 'pilot1',
      date: new Date('2024-03-15')
    }
  },
  {
    id: 'track5',
    name: 'Circuito Iquitos Amazónico',
    location: 'Iquitos, Perú',
    layoutImage: '/images/tracks/iquitos-layout.jpg',
    model3dUrl: '/models/tracks/iquitos.glb',
    length: 1050,
    turns: 9,
    description: 'El único circuito de karting en la selva peruana. Las condiciones climáticas tropicales y la humedad constante crean un ambiente de carrera único. Este trazado fluido con curvas amplias permite carreras muy competitivas.',
    gallery: [
      '/images/tracks/iquitos1.jpg'
    ],
    lapRecord: {
      time: '1:20.123',
      pilotId: 'pilot3',
      date: new Date('2024-02-10')
    }
  },
  {
    id: 'track6',
    name: 'Pista Huancayo Central',
    location: 'Huancayo, Perú',
    layoutImage: '/images/tracks/huancayo-layout.jpg',
    model3dUrl: '/models/tracks/huancayo.glb',
    length: 1150,
    turns: 13,
    description: 'Ubicado en el valle del Mantaro, este circuito combina sectores técnicos con zonas de alta velocidad. La altitud moderada y el clima templado lo convierten en un circuito ideal para el desarrollo de nuevos talentos.',
    gallery: [
      '/images/tracks/huancayo1.jpg',
      '/images/tracks/huancayo2.jpg',
      '/images/tracks/huancayo3.jpg'
    ]
    // No lap record yet - new track
  }
];

// Helper functions for track data
export const getTrackById = (id: string): Track | undefined => {
  return sampleTracks.find(track => track.id === id);
};

export const getTracksByLocation = (location: string): Track[] => {
  return sampleTracks.filter(track => track.location === location);
};

export const getTracksWithRecords = (): Track[] => {
  return sampleTracks.filter(track => track.lapRecord);
};

export const getTracksWith3D = (): Track[] => {
  return sampleTracks.filter(track => track.model3dUrl);
};

export const getUniqueLocations = (): string[] => {
  const locations = sampleTracks.map(track => track.location);
  return [...new Set(locations)].sort();
};

export const searchTracks = (searchTerm: string): Track[] => {
  const lowerSearchTerm = searchTerm.toLowerCase();
  return sampleTracks.filter(track =>
    track.name.toLowerCase().includes(lowerSearchTerm) ||
    track.location.toLowerCase().includes(lowerSearchTerm) ||
    (track.description && track.description.toLowerCase().includes(lowerSearchTerm))
  );
};

export const getTracksByLength = (): Track[] => {
  return [...sampleTracks].sort((a, b) => b.length - a.length);
};