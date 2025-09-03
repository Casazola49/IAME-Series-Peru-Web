'use client';

import React from 'react';
import { Metadata } from 'next';
import StructuredData from './StructuredData';
import { generateArticleStructuredData, generateBreadcrumbStructuredData } from '@/lib/utils/static-generation';

interface NewsArticleSEOProps {
  article: {
    id: string;
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    mainImage?: string;
    author: string;
    publishedAt: string;
    updatedAt?: string;
    tags?: string[];
    category: string;
  };
}

export default function NewsArticleSEO({ article }: NewsArticleSEOProps) {
  // Generate structured data
  const articleStructuredData = generateArticleStructuredData({
    title: article.title,
    description: article.excerpt,
    content: article.content,
    author: article.author,
    publishedAt: article.publishedAt,
    modifiedAt: article.updatedAt,
    image: article.mainImage,
    slug: article.slug,
  });

  const breadcrumbData = generateBreadcrumbStructuredData([
    { name: 'Inicio', url: '/' },
    { name: 'Noticias', url: '/noticias' },
    { name: article.title, url: `/noticias/${article.slug}` },
  ]);

  const faqStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `¿Cuándo se publicó "${article.title}"?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Este artículo fue publicado el ${new Date(article.publishedAt).toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })} por ${article.author}.`,
        },
      },
      {
        '@type': 'Question',
        name: '¿Dónde puedo encontrar más noticias de karting?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Puedes encontrar todas las noticias de karting y IAME Series Perú en nuestra sección de noticias.',
        },
      },
    ],
  };

  return (
    <StructuredData 
      data={[
        articleStructuredData, 
        breadcrumbData, 
        faqStructuredData
      ]} 
    />
  );
}

// Generate metadata for news articles
export function generateNewsArticleMetadata(article: NewsArticleSEOProps['article']): Metadata {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';
  const articleUrl = `/noticias/${article.slug}`;
  const imageUrl = article.mainImage || '/images/og-news-default.jpg';

  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.tags?.join(', '),
    authors: [{ name: article.author }],
    category: article.category,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: `${baseUrl}${articleUrl}`,
      siteName: 'IAME Series Perú',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
      locale: 'es_PE',
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      authors: [article.author],
      section: article.category,
      tags: article.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: [imageUrl],
      creator: '@iameseriesperu',
      site: '@iameseriesperu',
    },
    alternates: {
      canonical: `${baseUrl}${articleUrl}`,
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