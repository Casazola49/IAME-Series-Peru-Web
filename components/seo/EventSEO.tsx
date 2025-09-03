'use client';

import React from 'react';
import { Metadata } from 'next';
import StructuredData from './StructuredData';
import { generateEventStructuredData, generateBreadcrumbStructuredData } from '@/lib/utils/static-generation';

interface EventSEOProps {
  event: {
    id: string;
    name: string;
    date: string;
    trackId?: string;
    trackName?: string;
    location?: string;
    description?: string;
    image?: string;
    status: 'past' | 'future' | 'confirmed' | 'tbc';
    results?: Array<{
      position: number;
      pilotName: string;
      teamName: string;
      time?: string;
      points: number;
    }>;
  };
}

export default function EventSEO({ event }: EventSEOProps) {
  // Generate structured data
  const eventStructuredData = generateEventStructuredData({
    id: event.id,
    name: event.name,
    date: event.date,
    location: event.location || event.trackName,
    description: event.description,
    image: event.image,
  });

  const breadcrumbData = generateBreadcrumbStructuredData([
    { name: 'Inicio', url: '/' },
    { name: 'Eventos', url: '/eventos' },
    { name: event.name, url: `/eventos/${event.id}` },
  ]);

  // Add results structured data if available
  const resultsStructuredData = event.results && event.results.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: event.name,
    startDate: event.date,
    eventStatus: event.status === 'past' ? 'EventScheduled' : 'EventPostponed',
    competitor: event.results.map((result) => ({
      '@type': 'Person',
      name: result.pilotName,
      memberOf: {
        '@type': 'SportsTeam',
        name: result.teamName,
      },
    })),
    result: event.results.map((result) => ({
      '@type': 'Result',
      position: result.position,
      participant: {
        '@type': 'Person',
        name: result.pilotName,
      },
      score: result.points,
      time: result.time,
    })),
  } : null;

  const structuredDataArray = [eventStructuredData, breadcrumbData];
  if (resultsStructuredData) {
    structuredDataArray.push(resultsStructuredData);
  }

  return <StructuredData data={structuredDataArray} />;
}

// Generate metadata for events
export function generateEventMetadata(event: EventSEOProps['event']): Metadata {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  const eventUrl = `/eventos/${event.id}`;
  const imageUrl = event.image || '/images/og-event-default.jpg';
  
  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const description = event.description || 
    `${event.name} - Evento de karting IAME Series Perú programado para el ${formattedDate}${event.location ? ` en ${event.location}` : ''}.`;

  const title = `${event.name} - ${formattedDate}`;

  return {
    title,
    description,
    keywords: [
      'karting', 'IAME', 'evento', 'competición', 'Perú',
      event.name, event.trackName, 'motorsport', 'racing'
    ].filter(Boolean).join(', '),
    authors: [{ name: 'IAME Series Perú' }],
    category: 'sports',
    openGraph: {
      title,
      description,
      url: `${baseUrl}${eventUrl}`,
      siteName: 'IAME Series Perú',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: event.name,
        },
      ],
      locale: 'es_PE',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
      creator: '@iameseriesperu',
      site: '@iameseriesperu',
    },
    alternates: {
      canonical: `${baseUrl}${eventUrl}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}