'use client';

import React, { useState, useEffect } from 'react';
import ResponsiveImage from './ResponsiveImage';
import Modal from './Modal';
import Button from './Button';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  title?: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
}

interface MediaGalleryProps {
  items: MediaItem[];
  columns?: number;
  showTitles?: boolean;
  showFilters?: boolean;
  enableLightbox?: boolean;
  className?: string;
  itemClassName?: string;
  masonry?: boolean;
}

export default function MediaGallery({
  items,
  columns = 4,
  showTitles = false,
  showFilters = true,
  enableLightbox = true,
  className = '',
  itemClassName = '',
  masonry = false
}: MediaGalleryProps) {
  const [filteredItems, setFilteredItems] = useState<MediaItem[]>(items);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilteredItems(items);
    setLoading(false);
  }, [items]);

  // Get unique tags for filtering
  const allTags = Array.from(
    new Set(items.flatMap(item => item.tags || []))
  ).sort();

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    if (filter === 'all') {
      setFilteredItems(items);
    } else {
      setFilteredItems(items.filter(item => 
        item.tags?.includes(filter) || item.type === filter
      ));
    }
  };

  const openLightbox = (index: number) => {
    if (enableLightbox) {
      setLightboxIndex(index);
    }
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (lightboxIndex === null) return;
    
    const newIndex = direction === 'prev' 
      ? (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
      : (lightboxIndex + 1) % filteredItems.length;
    
    setLightboxIndex(newIndex);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (lightboxIndex === null) return;
    
    switch (e.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        navigateLightbox('prev');
        break;
      case 'ArrowRight':
        navigateLightbox('next');
        break;
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  const gridClasses = masonry 
    ? 'columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4'
    : `grid gap-4 ${
        columns === 2 ? 'grid-cols-1 sm:grid-cols-2' :
        columns === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
        columns === 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' :
        columns === 5 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' :
        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6'
      }`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-iame-blue"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Filters */}
      {showFilters && (allTags.length > 0 || items.some(item => item.type === 'video')) && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleFilterChange('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedFilter === 'all'
                ? 'bg-iame-blue text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Todos
          </button>
          
          {items.some(item => item.type === 'image') && (
            <button
              onClick={() => handleFilterChange('image')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedFilter === 'image'
                  ? 'bg-iame-blue text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Imágenes
            </button>
          )}
          
          {items.some(item => item.type === 'video') && (
            <button
              onClick={() => handleFilterChange('video')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedFilter === 'video'
                  ? 'bg-iame-blue text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Videos
            </button>
          )}
          
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => handleFilterChange(tag)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedFilter === tag
                  ? 'bg-iame-blue text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No se encontraron elementos para mostrar
        </div>
      ) : (
        <div className={gridClasses}>
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              className={`group cursor-pointer ${masonry ? 'break-inside-avoid mb-4' : ''} ${itemClassName}`}
              onClick={() => openLightbox(index)}
            >
              <div className="relative overflow-hidden rounded-lg bg-gray-100">
                {item.type === 'image' ? (
                  <ResponsiveImage
                    src={item.url}
                    alt={item.title || `Imagen ${index + 1}`}
                    className="w-full h-auto transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="relative">
                    <ResponsiveImage
                      src={item.thumbnail || item.url}
                      alt={item.title || `Video ${index + 1}`}
                      className="w-full h-auto"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 group-hover:bg-opacity-50 transition-colors">
                      <div className="w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />
              </div>
              
              {/* Title */}
              {showTitles && item.title && (
                <div className="mt-2">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {enableLightbox && lightboxIndex !== null && (
        <Modal
          isOpen={true}
          onClose={closeLightbox}
          size="full"
          className="bg-black bg-opacity-95"
        >
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {/* Navigation Buttons */}
            <button
              onClick={() => navigateLightbox('prev')}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <button
              onClick={() => navigateLightbox('next')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Media Content */}
            <div className="max-w-full max-h-full">
              {filteredItems[lightboxIndex].type === 'image' ? (
                <ResponsiveImage
                  src={filteredItems[lightboxIndex].url}
                  alt={filteredItems[lightboxIndex].title || `Imagen ${lightboxIndex + 1}`}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <video
                  src={filteredItems[lightboxIndex].url}
                  controls
                  autoPlay
                  className="max-w-full max-h-full"
                >
                  Tu navegador no soporta el elemento de video.
                </video>
              )}
            </div>

            {/* Info */}
            {filteredItems[lightboxIndex].title && (
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-lg font-medium">
                  {filteredItems[lightboxIndex].title}
                </h3>
                {filteredItems[lightboxIndex].description && (
                  <p className="text-sm text-gray-300 mt-1">
                    {filteredItems[lightboxIndex].description}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {lightboxIndex + 1} de {filteredItems.length}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}