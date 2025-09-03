'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '../../lib/utils';
import Card, { CardContent, CardFooter } from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import OptimizedImage from '../ui/OptimizedImage';

export interface NewsCardProps {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  image?: string;
  author: string;
  publishedAt: string;
  category: string;
  tags?: string[];
  readTime?: number;
  featured?: boolean;
  className?: string;
  variant?: 'default' | 'horizontal' | 'minimal';
}

const NewsCard: React.FC<NewsCardProps> = ({
  id,
  title,
  excerpt,
  image,
  author,
  publishedAt,
  category,
  tags = [],
  readTime,
  featured = false,
  className,
  variant = 'default',
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatReadTime = (minutes?: number) => {
    if (!minutes) return null;
    return `${minutes} min de lectura`;
  };

  if (variant === 'horizontal') {
    return (
      <Card className={cn('overflow-hidden hover:shadow-lg transition-all duration-300', className)} hover>
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="relative md:w-1/3 h-48 md:h-auto bg-iame-gray-100">
            {image ? (
              <OptimizedImage
                src={image}
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
                priority={featured}
              />
            ) : (
              <div className="flex items-center justify-center h-full bg-gradient-to-br from-iame-blue to-iame-blue-600">
                <div className="text-white text-4xl">📰</div>
              </div>
            )}
            
            {featured && (
              <div className="absolute top-3 left-3">
                <Badge variant="danger">
                  ⭐ Destacado
                </Badge>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="md:w-2/3 flex flex-col">
            <CardContent className="p-4 flex-1">
              {/* Category and Date */}
              <div className="flex items-center justify-between mb-3">
                <Badge variant="primary">{category}</Badge>
                <span className="text-sm text-iame-gray-500">
                  {formatDate(publishedAt)}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-iame-gray-900 mb-2 line-clamp-2">
                {title}
              </h3>

              {/* Excerpt */}
              <p className="text-iame-gray-600 text-sm mb-4 line-clamp-3">
                {excerpt}
              </p>

              {/* Meta */}
              <div className="flex items-center justify-between text-xs text-iame-gray-500">
                <span>Por {author}</span>
                {readTime && <span>{formatReadTime(readTime)}</span>}
              </div>
            </CardContent>

            <CardFooter className="p-4 pt-0">
              <Link href={`/noticias/${id}`} className="w-full">
                <Button variant="outline" size="sm" className="w-full">
                  Leer Más
                </Button>
              </Link>
            </CardFooter>
          </div>
        </div>
      </Card>
    );
  }

  if (variant === 'minimal') {
    return (
      <Link href={`/noticias/${id}`} className={cn('block group', className)}>
        <article className="space-y-2">
          {/* Category and Date */}
          <div className="flex items-center space-x-2 text-xs">
            <Badge variant="primary" size="sm">{category}</Badge>
            <span className="text-iame-gray-500">{formatDate(publishedAt)}</span>
          </div>

          {/* Title */}
          <h3 className="text-base font-semibold text-iame-gray-900 group-hover:text-iame-blue transition-colors duration-200 line-clamp-2">
            {title}
          </h3>

          {/* Meta */}
          <div className="flex items-center justify-between text-xs text-iame-gray-500">
            <span>Por {author}</span>
            {readTime && <span>{formatReadTime(readTime)}</span>}
          </div>
        </article>
      </Link>
    );
  }

  // Default variant
  return (
    <Card className={cn('overflow-hidden hover:shadow-lg transition-all duration-300', className)} hover>
      {/* Image */}
      <div className="relative h-48 bg-iame-gray-100">
        {image ? (
          <OptimizedImage
            src={image}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            priority={featured}
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-iame-blue to-iame-blue-600">
            <div className="text-white text-4xl">📰</div>
          </div>
        )}
        
        {featured && (
          <div className="absolute top-3 left-3">
            <Badge variant="danger">
              ⭐ Destacado
            </Badge>
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-3 right-3">
          <Badge variant="primary">{category}</Badge>
        </div>
      </div>

      <CardContent className="p-4">
        {/* Title */}
        <h3 className="text-lg font-semibold text-iame-gray-900 mb-2 line-clamp-2">
          {title}
        </h3>

        {/* Excerpt */}
        <p className="text-iame-gray-600 text-sm mb-4 line-clamp-3">
          {excerpt}
        </p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" size="sm">
                {tag}
              </Badge>
            ))}
            {tags.length > 3 && (
              <Badge variant="outline" size="sm">
                +{tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center justify-between text-sm text-iame-gray-500 mb-4">
          <div className="flex items-center space-x-2">
            <span>Por {author}</span>
            <span>•</span>
            <span>{formatDate(publishedAt)}</span>
          </div>
          {readTime && (
            <span>{formatReadTime(readTime)}</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Link href={`/noticias/${id}`} className="w-full">
          <Button variant="outline" size="sm" className="w-full">
            Leer Artículo Completo
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};

export default NewsCard;