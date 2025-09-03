import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Track } from '@/lib/types';
import TrackDetailClient from './TrackDetailClient';

interface TrackPageProps {
  params: {
    id: string;
  };
}

// Generate metadata for SEO
export async function generateMetadata({ params }: TrackPageProps): Promise<Metadata> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/tracks`, {
      cache: 'no-store'
    });
    
    if (!response.ok) {
      return {
        title: 'Pista no encontrada - IAME Series Perú',
      };
    }

    const data = await response.json();
    const tracks = data.data || [];
    const track = tracks.find((t: Track) => t.id === params.id);

    if (!track) {
      return {
        title: 'Pista no encontrada - IAME Series Perú',
      };
    }

    return {
      title: `${track.name} - IAME Series Perú`,
      description: track.description || `Información detallada sobre ${track.name} en ${track.location}`,
      openGraph: {
        title: `${track.name} - IAME Series Perú`,
        description: track.description || `Información detallada sobre ${track.name} en ${track.location}`,
        images: track.layoutImage ? [track.layoutImage] : [],
      },
    };
  } catch (error) {
    return {
      title: 'Pista - IAME Series Perú',
    };
  }
}

export default async function TrackPage({ params }: TrackPageProps) {
  // Fetch track data server-side for better SEO
  let track = null;
  
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/tracks`, {
      cache: 'no-store'
    });
    
    if (response.ok) {
      const data = await response.json();
      const tracks = data.data || [];
      track = tracks.find((t: Track) => t.id === params.id);
    }
  } catch (error) {
    console.error('Error fetching track:', error);
  }

  if (!track) {
    notFound();
  }

  return <TrackDetailClient initialTrack={track} />;
}