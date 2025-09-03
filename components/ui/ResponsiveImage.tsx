'use client';

import React, { useState } from 'react';
import { getOptimizedImageUrl, getResponsiveImageUrls } from '@/lib/cloudinary/config';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  quality?: number;
  sizes?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  loading?: 'lazy' | 'eager';
  onLoad?: () => void;
  onError?: () => void;
  placeholder?: string;
  showPlaceholder?: boolean;
}

export default function ResponsiveImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  quality = 80,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  objectFit = 'cover',
  loading = 'lazy',
  onLoad,
  onError,
  placeholder,
  showPlaceholder = true
}: ResponsiveImageProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Extract public ID from Cloudinary URL or use src as is
  const getPublicId = (url: string): string => {
    if (url.includes('cloudinary.com')) {
      const parts = url.split('/');
      const uploadIndex = parts.findIndex(part => part === 'upload');
      if (uploadIndex !== -1 && uploadIndex + 2 < parts.length) {
        return parts.slice(uploadIndex + 2).join('/').split('.')[0];
      }
    }
    return url;
  };

  const publicId = getPublicId(src);
  const isCloudinaryImage = src.includes('cloudinary.com');

  // Generate optimized URLs
  const optimizedSrc = isCloudinaryImage 
    ? getOptimizedImageUrl(publicId, width, height)
    : src;

  const responsiveUrls = isCloudinaryImage 
    ? getResponsiveImageUrls(publicId)
    : {};

  // Generate srcSet for responsive images
  const srcSet = isCloudinaryImage 
    ? Object.entries(responsiveUrls)
        .map(([breakpoint, url]) => {
          const breakpointWidth = {
            mobile: 320,
            tablet: 768,
            desktop: 1024,
            large: 1440
          }[breakpoint] || 1024;
          return `${url} ${breakpointWidth}w`;
        })
        .join(', ')
    : undefined;

  const handleLoad = () => {
    setImageLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setImageError(true);
    onError?.();
  };

  const imageClasses = `
    ${className}
    ${objectFit === 'cover' ? 'object-cover' : ''}
    ${objectFit === 'contain' ? 'object-contain' : ''}
    ${objectFit === 'fill' ? 'object-fill' : ''}
    ${objectFit === 'none' ? 'object-none' : ''}
    ${objectFit === 'scale-down' ? 'object-scale-down' : ''}
    transition-opacity duration-300
    ${imageLoaded ? 'opacity-100' : 'opacity-0'}
  `.trim();

  const placeholderClasses = `
    ${className}
    bg-gray-200 animate-pulse
    flex items-center justify-center
    ${!imageLoaded && !imageError ? 'opacity-100' : 'opacity-0'}
    transition-opacity duration-300
    absolute inset-0
  `.trim();

  if (imageError) {
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center text-gray-400`}>
        <div className="text-center">
          <svg className="mx-auto h-8 w-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-xs">Error al cargar imagen</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Placeholder */}
      {showPlaceholder && (
        <div className={placeholderClasses}>
          {placeholder ? (
            <img src={placeholder} alt="" className="w-full h-full object-cover opacity-50" />
          ) : (
            <div className="text-center text-gray-400">
              <svg className="mx-auto h-8 w-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-xs">Cargando...</p>
            </div>
          )}
        </div>
      )}

      {/* Main Image */}
      <img
        src={optimizedSrc}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : loading}
        className={imageClasses}
        onLoad={handleLoad}
        onError={handleError}
        decoding="async"
      />
    </div>
  );
}