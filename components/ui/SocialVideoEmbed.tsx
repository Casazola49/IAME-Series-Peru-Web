'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, ExternalLink, Loader2 } from 'lucide-react';
import Button from './Button';

interface SocialVideoEmbedProps {
  platform: 'tiktok' | 'instagram';
  embedId: string;
  title: string;
  className?: string;
}

export function SocialVideoEmbed({
  platform,
  embedId,
  title,
  className = ''
}: SocialVideoEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const [error, setError] = useState(false);

  const getEmbedUrl = () => {
    switch (platform) {
      case 'tiktok':
        return `https://www.tiktok.com/embed/v2/${embedId}`;
      case 'instagram':
        return `https://www.instagram.com/p/${embedId}/embed/`;
      default:
        return '';
    }
  };

  const getDirectUrl = () => {
    switch (platform) {
      case 'tiktok':
        return `https://www.tiktok.com/@iameseriespe/video/${embedId}`;
      case 'instagram':
        return `https://www.instagram.com/p/${embedId}/`;
      default:
        return '';
    }
  };

  const getPlatformIcon = () => {
    switch (platform) {
      case 'tiktok':
        return (
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.43z"/>
          </svg>
        );
      case 'instagram':
        return (
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
        );
      default:
        return <Play className="w-5 h-5" />;
    }
  };

  const handleLoadEmbed = () => {
    setShowEmbed(true);
  };

  const handleIframeLoad = () => {
    setIsLoaded(true);
  };

  const handleIframeError = () => {
    setError(true);
    setIsLoaded(true);
  };

  // Auto-load embed after a delay to improve performance
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!showEmbed) {
        setShowEmbed(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [showEmbed]);

  if (error) {
    return (
      <div className={`bg-gray-100 rounded-lg p-4 text-center ${className}`}>
        <div className="flex items-center justify-center gap-2 text-gray-500 mb-2">
          {getPlatformIcon()}
          <span className="text-sm font-medium">
            Error al cargar el video de {platform === 'tiktok' ? 'TikTok' : 'Instagram'}
          </span>
        </div>
        <p className="text-xs text-gray-400 mb-3">
          No se pudo cargar el contenido embebido
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.open(getDirectUrl(), '_blank')}
          className="flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Ver en {platform === 'tiktok' ? 'TikTok' : 'Instagram'}
        </Button>
      </div>
    );
  }

  if (!showEmbed) {
    return (
      <div className={`bg-gray-100 rounded-lg p-4 text-center ${className}`}>
        <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
          {getPlatformIcon()}
          <span className="text-sm font-medium">
            Video de {platform === 'tiktok' ? 'TikTok' : 'Instagram'}
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          {title}
        </p>
        <div className="flex gap-2 justify-center">
          <Button
            variant="primary"
            size="sm"
            onClick={handleLoadEmbed}
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Cargar video
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(getDirectUrl(), '_blank')}
            className="flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Ver original
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center z-10">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Cargando video...</p>
          </div>
        </div>
      )}
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="relative"
      >
        <iframe
          src={getEmbedUrl()}
          title={title}
          className="w-full h-64 md:h-80 rounded-lg"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          loading="lazy"
        />
        
        {/* Fallback link */}
        <div className="absolute top-2 right-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(getDirectUrl(), '_blank')}
            className="bg-black bg-opacity-50 text-white hover:bg-opacity-70 p-2"
          >
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
}