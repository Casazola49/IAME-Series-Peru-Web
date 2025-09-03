'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Upload, X, Loader2, Play, Calendar, Tag } from 'lucide-react';
import Button from './Button';
import { SocialVideoEmbed } from './SocialVideoEmbed';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  title: string;
  description?: string;
  tags: string[];
  eventId?: string;
  eventName?: string;
  date: Date;
  socialPlatform?: 'tiktok' | 'instagram';
  embedId?: string;
}

interface MediaGalleryProps {
  items: MediaItem[];
  viewMode?: 'grid' | 'list';
  onUpload?: (files: FileList) => void;
  onDelete?: (id: string) => void;
  onImageClick?: (item: MediaItem) => void;
  isUploading?: boolean;
  className?: string;
}

export function EnhancedMediaGallery({
  items,
  viewMode = 'grid',
  onUpload,
  onDelete,
  onImageClick,
  isUploading = false,
  className = ''
}: MediaGalleryProps) {
  const [dragOver, setDragOver] = useState(false);
  const [loadingItems, setLoadingItems] = useState<Set<string>>(new Set());

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    if (onUpload && e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onUpload && e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
  };

  const handleImageLoad = (itemId: string) => {
    setLoadingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  };

  const handleImageLoadStart = (itemId: string) => {
    setLoadingItems(prev => new Set(prev).add(itemId));
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  if (viewMode === 'list') {
    return (
      <div className={`space-y-4 ${className}`}>
        {/* Upload Area */}
        {onUpload && (
          <div
            className={`
              border-2 border-dashed rounded-lg p-8 text-center transition-colors
              ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
              ${isUploading ? 'opacity-50 pointer-events-none' : 'hover:border-gray-400'}
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {isUploading ? (
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                <span className="text-gray-600">Subiendo archivos...</span>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  Arrastra archivos aquí o haz clic para seleccionar
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Formatos soportados: JPG, PNG, GIF, MP4, MOV
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <Button
                  as="label"
                  htmlFor="file-upload"
                  variant="outline"
                  className="cursor-pointer"
                >
                  Seleccionar archivos
                </Button>
              </>
            )}
          </div>
        )}

        {/* List View */}
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex gap-4">
              {/* Thumbnail */}
              <div className="relative w-32 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {item.type === 'image' ? (
                  <>
                    {loadingItems.has(item.id) && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                      </div>
                    )}
                    <Image
                      src={item.url}
                      alt={item.title}
                      fill
                      className="object-cover cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => onImageClick?.(item)}
                      onLoadStart={() => handleImageLoadStart(item.id)}
                      onLoad={() => handleImageLoad(item.id)}
                      sizes="(max-width: 768px) 128px, 128px"
                    />
                  </>
                ) : (
                  <div className="relative w-full h-full">
                    {item.socialPlatform ? (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <Play className="w-8 h-8 text-gray-400" />
                        <span className="absolute bottom-1 right-1 text-xs bg-black bg-opacity-50 text-white px-1 rounded">
                          {item.socialPlatform.toUpperCase()}
                        </span>
                      </div>
                    ) : (
                      <>
                        {item.thumbnail && (
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 128px, 128px"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play className="w-8 h-8 text-white drop-shadow-lg" />
                        </div>
                      </>
                    )}
                  </div>
                )}
                
                {onDelete && (
                  <button
                    onClick={() => onDelete(item.id)}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 mb-1 truncate">
                  {item.title}
                </h3>
                
                {item.description && (
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                    {item.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-2">
                  {item.eventName && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{item.eventName}</span>
                    </div>
                  )}
                  
                  <span>{formatDate(item.date)}</span>
                </div>

                {item.tags.length > 0 && (
                  <div className="flex items-center gap-1 flex-wrap">
                    <Tag className="w-4 h-4 text-gray-400" />
                    {item.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{item.tags.length - 3} más
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Social Video Embed */}
            {item.type === 'video' && item.socialPlatform && item.embedId && (
              <div className="mt-4 pt-4 border-t">
                <SocialVideoEmbed
                  platform={item.socialPlatform}
                  embedId={item.embedId}
                  title={item.title}
                />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    );
  }

  // Grid View
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Upload Area */}
      {onUpload && (
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
            ${isUploading ? 'opacity-50 pointer-events-none' : 'hover:border-gray-400'}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isUploading ? (
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <span className="text-gray-600">Subiendo archivos...</span>
            </div>
          ) : (
            <>
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">
                Arrastra archivos aquí o haz clic para seleccionar
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Formatos soportados: JPG, PNG, GIF, MP4, MOV
              </p>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <Button
                as="label"
                htmlFor="file-upload"
                variant="outline"
                className="cursor-pointer"
              >
                Seleccionar archivos
              </Button>
            </>
          )}
        </div>
      )}

      {/* Media Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="group bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300"
            >
              {/* Media Container */}
              <div className="relative aspect-square bg-gray-100 overflow-hidden">
                {item.type === 'image' ? (
                  <>
                    {loadingItems.has(item.id) && (
                      <div className="absolute inset-0 flex items-center justify-center z-10">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                      </div>
                    )}
                    <Image
                      src={item.url}
                      alt={item.title}
                      fill
                      className="object-cover cursor-pointer transition-transform group-hover:scale-105"
                      onClick={() => onImageClick?.(item)}
                      onLoadStart={() => handleImageLoadStart(item.id)}
                      onLoad={() => handleImageLoad(item.id)}
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </>
                ) : (
                  <div className="relative w-full h-full">
                    {item.socialPlatform ? (
                      <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                        <Play className="w-12 h-12 text-white drop-shadow-lg" />
                        <span className="absolute bottom-2 right-2 text-xs bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                          {item.socialPlatform.toUpperCase()}
                        </span>
                      </div>
                    ) : (
                      <>
                        {item.thumbnail && (
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play className="w-12 h-12 text-white drop-shadow-lg" />
                        </div>
                      </>
                    )}
                  </div>
                )}
                
                {onDelete && (
                  <button
                    onClick={() => onDelete(item.id)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                  {item.title}
                </h3>
                
                {item.description && (
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                    {item.description}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                  {item.eventName && (
                    <span className="truncate">{item.eventName}</span>
                  )}
                  <span>{formatDate(item.date)}</span>
                </div>

                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.tags.slice(0, 2).map(tag => (
                      <span
                        key={tag}
                        className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                    {item.tags.length > 2 && (
                      <span className="text-xs text-gray-500 self-center">
                        +{item.tags.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Social Video Embed */}
              {item.type === 'video' && item.socialPlatform && item.embedId && (
                <div className="px-4 pb-4">
                  <SocialVideoEmbed
                    platform={item.socialPlatform}
                    embedId={item.embedId}
                    title={item.title}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {items.length === 0 && !onUpload && (
        <div className="text-center py-12 text-gray-500">
          No hay elementos en la galería
        </div>
      )}
    </div>
  );
}