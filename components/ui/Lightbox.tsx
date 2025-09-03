'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Download, Share2, Calendar, Tag } from 'lucide-react';
import Button from './Button';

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

interface LightboxProps {
  image: MediaItem;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  showNavigation?: boolean;
  className?: string;
}

export function Lightbox({
  image,
  onClose,
  onPrevious,
  onNext,
  showNavigation = false,
  className = ''
}: LightboxProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        onClose();
        break;
      case 'ArrowLeft':
        if (onPrevious) onPrevious();
        break;
      case 'ArrowRight':
        if (onNext) onNext();
        break;
    }
  }, [onClose, onPrevious, onNext]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [handleKeyDown]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${image.title || 'imagen'}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: image.title,
          text: image.description || image.title,
          url: window.location.href
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: copy URL to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        // You could show a toast notification here
      } catch (error) {
        console.error('Error copying to clipboard:', error);
      }
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={`fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4 ${className}`}
        onClick={handleBackdropClick}
      >
        {/* Close Button */}
        <Button
          variant="ghost"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-white hover:bg-white hover:bg-opacity-20 p-2"
        >
          <X className="w-6 h-6" />
        </Button>

        {/* Navigation Buttons */}
        {showNavigation && onPrevious && (
          <Button
            variant="ghost"
            onClick={onPrevious}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 text-white hover:bg-white hover:bg-opacity-20 p-3"
          >
            <ChevronLeft className="w-8 h-8" />
          </Button>
        )}

        {showNavigation && onNext && (
          <Button
            variant="ghost"
            onClick={onNext}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 text-white hover:bg-white hover:bg-opacity-20 p-3"
          >
            <ChevronRight className="w-8 h-8" />
          </Button>
        )}

        {/* Action Buttons */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <Button
            variant="ghost"
            onClick={handleDownload}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            title="Descargar imagen"
          >
            <Download className="w-5 h-5" />
          </Button>
          
          <Button
            variant="ghost"
            onClick={handleShare}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            title="Compartir"
          >
            <Share2 className="w-5 h-5" />
          </Button>
        </div>

        {/* Main Content */}
        <div className="relative max-w-full max-h-full flex flex-col lg:flex-row gap-6">
          {/* Image */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="relative flex-1 flex items-center justify-center"
          >
            <div className="relative max-w-full max-h-[80vh] lg:max-h-full">
              <Image
                src={image.url}
                alt={image.title}
                width={1200}
                height={800}
                className="max-w-full max-h-full object-contain"
                priority
                quality={95}
              />
            </div>
          </motion.div>

          {/* Info Panel */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 50, opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="w-full lg:w-80 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-6 text-white"
          >
            <h2 className="text-xl font-bold mb-3">
              {image.title}
            </h2>

            {image.description && (
              <p className="text-gray-200 mb-4 leading-relaxed">
                {image.description}
              </p>
            )}

            {/* Event and Date Info */}
            <div className="space-y-3 mb-4">
              {image.eventName && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-blue-300" />
                  <span className="text-gray-200">Evento:</span>
                  <span className="font-medium">{image.eventName}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-blue-300" />
                <span className="text-gray-200">Fecha:</span>
                <span className="font-medium">{formatDate(image.date)}</span>
              </div>
            </div>

            {/* Tags */}
            {image.tags.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Tag className="w-4 h-4 text-blue-300" />
                  <span className="text-sm text-gray-200">Etiquetas:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {image.tags.map(tag => (
                    <span
                      key={tag}
                      className="inline-block bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t border-white border-opacity-20">
              <Button
                variant="outline"
                onClick={handleDownload}
                className="flex-1 bg-white bg-opacity-10 border-white border-opacity-30 text-white hover:bg-opacity-20"
              >
                <Download className="w-4 h-4 mr-2" />
                Descargar
              </Button>
              
              <Button
                variant="outline"
                onClick={handleShare}
                className="flex-1 bg-white bg-opacity-10 border-white border-opacity-30 text-white hover:bg-opacity-20"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Compartir
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Mobile Info (Bottom) */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="absolute bottom-4 left-4 right-4 lg:hidden bg-black bg-opacity-50 backdrop-blur-sm rounded-lg p-4 text-white"
        >
          <h3 className="font-semibold mb-1">{image.title}</h3>
          {image.description && (
            <p className="text-sm text-gray-300 mb-2 line-clamp-2">
              {image.description}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-gray-400">
            {image.eventName && <span>{image.eventName}</span>}
            <span>{formatDate(image.date)}</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}