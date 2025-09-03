import { MetadataRoute } from 'next';
import { getAllEvents } from '@/lib/firebase/services/events';
import { getAllNews } from '@/lib/firebase/services/news';
import { getAllProducts } from '@/lib/firebase/services/products';
import { getAllPilots } from '@/lib/firebase/services/pilots';
import { getAllTeams } from '@/lib/firebase/services/teams';
import { getAllTracks } from '@/lib/firebase/services/tracks';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  
  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/eventos`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/noticias`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/productos`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pilotos-y-equipos`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pistas`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/como-ser-piloto`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/reglamentos`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/quienes-somos`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/galeria`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contactanos`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
  ];

  try {
    // Dynamic pages - Events
    const events = await getAllEvents();
    const eventPages = events.map((event) => ({
      url: `${baseUrl}/eventos/${event.id}`,
      lastModified: event.updatedAt ? new Date(event.updatedAt) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

    // Dynamic pages - News
    const news = await getAllNews();
    const newsPages = news.map((article) => ({
      url: `${baseUrl}/noticias/${article.slug || article.id}`,
      lastModified: article.updatedAt ? new Date(article.updatedAt) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

    // Dynamic pages - Products
    const products = await getAllProducts();
    const productPages = products.map((product) => ({
      url: `${baseUrl}/productos/${product.id}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }));

    // Dynamic pages - Pilots
    const pilots = await getAllPilots();
    const pilotPages = pilots.map((pilot) => ({
      url: `${baseUrl}/pilotos-y-equipos/pilotos/${pilot.id}`,
      lastModified: pilot.updatedAt ? new Date(pilot.updatedAt) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }));

    // Dynamic pages - Teams
    const teams = await getAllTeams();
    const teamPages = teams.map((team) => ({
      url: `${baseUrl}/pilotos-y-equipos/equipos/${team.id}`,
      lastModified: team.updatedAt ? new Date(team.updatedAt) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }));

    // Dynamic pages - Tracks
    const tracks = await getAllTracks();
    const trackPages = tracks.map((track) => ({
      url: `${baseUrl}/pistas/${track.id}`,
      lastModified: track.updatedAt ? new Date(track.updatedAt) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

    return [
      ...staticPages,
      ...eventPages,
      ...newsPages,
      ...productPages,
      ...pilotPages,
      ...teamPages,
      ...trackPages,
    ];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    // Return static pages only if dynamic content fails
    return staticPages;
  }
}