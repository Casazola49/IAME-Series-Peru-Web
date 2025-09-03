import { Metadata } from 'next';

// Static generation configuration
export const STATIC_GENERATION_CONFIG = {
  // Pages that should be statically generated
  staticPages: [
    '/',
    '/eventos',
    '/noticias',
    '/productos',
    '/pilotos-y-equipos',
    '/pistas',
    '/como-ser-piloto',
    '/reglamentos',
    '/quienes-somos',
    '/galeria',
    '/contactanos',
  ],
  
  // Revalidation intervals (in seconds)
  revalidation: {
    homepage: 3600, // 1 hour
    events: 1800, // 30 minutes
    news: 900, // 15 minutes
    products: 7200, // 2 hours
    pilots: 3600, // 1 hour
    teams: 3600, // 1 hour
    tracks: 7200, // 2 hours
    static: false, // Never revalidate static pages
  },
};

// Generate static params for dynamic routes
export async function generateStaticParams(
  collection: string,
  getItems: () => Promise<Array<{ id: string; slug?: string }>>
) {
  try {
    const items = await getItems();
    return items.map((item) => ({
      id: item.id,
      slug: item.slug || item.id,
    }));
  } catch (error) {
    console.error(`Error generating static params for ${collection}:`, error);
    return [];
  }
}

// ISR (Incremental Static Regeneration) configuration
export function getISRConfig(pageType: keyof typeof STATIC_GENERATION_CONFIG.revalidation) {
  const revalidate = STATIC_GENERATION_CONFIG.revalidation[pageType];
  
  return {
    revalidate,
    // Enable ISR for dynamic content
    ...(revalidate && {
      fetchCache: 'force-cache' as const,
      next: { revalidate },
    }),
  };
}

// Metadata generation helpers
export function generatePageMetadata({
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  publishedTime,
  modifiedTime,
  author,
  section,
}: {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
}): Metadata {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  const fullUrl = url ? `${baseUrl}${url}` : baseUrl;
  const imageUrl = image ? (image.startsWith('http') ? image : `${baseUrl}${image}`) : `${baseUrl}/images/og-default.jpg`;

  return {
    title: `${title} | IAME Series Perú`,
    description,
    keywords: keywords?.join(', '),
    authors: author ? [{ name: author }] : [{ name: 'IAME Series Perú' }],
    creator: 'IAME Series Perú',
    publisher: 'IAME Series Perú',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: `${title} | IAME Series Perú`,
      description,
      url: fullUrl,
      siteName: 'IAME Series Perú',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: 'es_PE',
      type,
      ...(type === 'article' && {
        publishedTime,
        modifiedTime,
        authors: author ? [author] : ['IAME Series Perú'],
        section,
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | IAME Series Perú`,
      description,
      images: [imageUrl],
      creator: '@iameseriesperu',
      site: '@iameseriesperu',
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
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
  };
}

// Structured data generators
export function generateEventStructuredData(event: {
  id: string;
  name: string;
  date: string;
  location?: string;
  description?: string;
  image?: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: event.name,
    startDate: event.date,
    location: event.location ? {
      '@type': 'Place',
      name: event.location,
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'PE',
      },
    } : undefined,
    description: event.description,
    image: event.image ? (event.image.startsWith('http') ? event.image : `${baseUrl}${event.image}`) : undefined,
    organizer: {
      '@type': 'Organization',
      name: 'IAME Series Perú',
      url: baseUrl,
    },
    sport: 'Karting',
    url: `${baseUrl}/eventos/${event.id}`,
  };
}

export function generateArticleStructuredData(article: {
  title: string;
  description: string;
  content: string;
  author: string;
  publishedAt: string;
  modifiedAt?: string;
  image?: string;
  slug: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    articleBody: article.content,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'IAME Series Perú',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/images/logo.png`,
      },
    },
    datePublished: article.publishedAt,
    dateModified: article.modifiedAt || article.publishedAt,
    image: article.image ? (article.image.startsWith('http') ? article.image : `${baseUrl}${article.image}`) : undefined,
    url: `${baseUrl}/noticias/${article.slug}`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/noticias/${article.slug}`,
    },
  };
}

export function generateOrganizationStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsOrganization',
    name: 'IAME Series Perú',
    alternateName: 'IAME Perú',
    url: baseUrl,
    logo: `${baseUrl}/images/logo.png`,
    description: 'Serie de karting profesional más importante del Perú',
    sport: 'Karting',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'PE',
    },
    sameAs: [
      'https://www.facebook.com/iameseriesperu',
      'https://www.instagram.com/iameseriesperu',
      'https://www.tiktok.com/@iameseriesperu',
    ],
  };
}

export function generateBreadcrumbStructuredData(breadcrumbs: Array<{ name: string; url: string }>) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((breadcrumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: breadcrumb.name,
      item: breadcrumb.url.startsWith('http') ? breadcrumb.url : `${baseUrl}${breadcrumb.url}`,
    })),
  };
}