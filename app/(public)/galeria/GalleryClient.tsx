'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Grid, List, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { EnhancedMediaGallery } from '@/components/ui/EnhancedMediaGallery';
import { SocialVideoEmbed } from '@/components/ui/SocialVideoEmbed';
import { Lightbox } from '@/components/ui/Lightbox';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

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

interface GalleryFilters {
  type: 'all' | 'images' | 'videos';
  event: string;
  tag: string;
  dateRange: 'all' | 'recent' | 'thisYear' | 'lastYear';
}

export default function GalleryClient() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<GalleryFilters>({
    type: 'all',
    event: '',
    tag: '',
    dateRange: 'all'
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedImage, setSelectedImage] = useState<MediaItem | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Load media items from API
  useEffect(() => {
    const loadMediaItems = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/gallery');
        const result = await response.json();
        
        if (result.success) {
          // Convert date strings back to Date objects
          const items = result.data.map((item: any) => ({
            ...item,
            date: new Date(item.date)
          }));
          setMediaItems(items);
        } else {
          console.error('Error loading gallery:', result.error);
          // Fallback to sample data for demo
          const sampleItems: MediaItem[] = [
            {
              id: '1',
              type: 'image',
              url: 'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg',
              title: 'Carrera Final - Evento 1',
              description: 'Momento emocionante de la carrera final',
              tags: ['carrera', 'final', 'emocionante'],
              eventId: 'event-1',
              eventName: 'Gran Premio Lima',
              date: new Date('2024-01-15')
            },
            {
              id: '2',
              type: 'video',
              url: 'https://www.tiktok.com/@iameseriespe/video/1234567890',
              thumbnail: 'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg',
              title: 'Highlights del Gran Premio',
              description: 'Los mejores momentos del evento',
              tags: ['highlights', 'video', 'tiktok'],
              eventId: 'event-1',
              eventName: 'Gran Premio Lima',
              date: new Date('2024-01-15'),
              socialPlatform: 'tiktok',
              embedId: '1234567890'
            },
            {
              id: '3',
              type: 'image',
              url: 'https://res.cloudinary.com/demo/image/upload/v2/sample.jpg',
              title: 'Podium Ceremony',
              description: 'Ceremonia de premiación',
              tags: ['podium', 'ceremonia', 'ganadores'],
              eventId: 'event-2',
              eventName: 'Copa Nacional',
              date: new Date('2024-02-20')
            },
            {
              id: '4',
              type: 'video',
              url: 'https://www.instagram.com/p/ABC123/',
              thumbnail: 'https://res.cloudinary.com/demo/image/upload/v3/sample.jpg',
              title: 'Behind the Scenes',
              description: 'Detrás de cámaras del evento',
              tags: ['behind-scenes', 'instagram', 'preparacion'],
              eventId: 'event-2',
              eventName: 'Copa Nacional',
              date: new Date('2024-02-20'),
              socialPlatform: 'instagram',
              embedId: 'ABC123'
            }
          ];
          setMediaItems(sampleItems);
        }
      } catch (error) {
        console.error('Error loading media items:', error);
        // Fallback to empty array
        setMediaItems([]);
      } finally {
        setLoading(false);
      }
    };

    loadMediaItems();
  }, []);

  // Filter and search logic
  const filteredItems = useMemo(() => {
    return mediaItems.filter(item => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          item.title.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower) ||
          item.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
          item.eventName?.toLowerCase().includes(searchLower);
        
        if (!matchesSearch) return false;
      }

      // Type filter
      if (filters.type !== 'all') {
        if (filters.type === 'images' && item.type !== 'image') return false;
        if (filters.type === 'videos' && item.type !== 'video') return false;
      }

      // Event filter
      if (filters.event && item.eventId !== filters.event) return false;

      // Tag filter
      if (filters.tag && !item.tags.includes(filters.tag)) return false;

      // Date range filter
      if (filters.dateRange !== 'all') {
        const now = new Date();
        const itemDate = new Date(item.date);
        
        switch (filters.dateRange) {
          case 'recent':
            const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            if (itemDate < thirtyDaysAgo) return false;
            break;
          case 'thisYear':
            if (itemDate.getFullYear() !== now.getFullYear()) return false;
            break;
          case 'lastYear':
            if (itemDate.getFullYear() !== now.getFullYear() - 1) return false;
            break;
        }
      }

      return true;
    });
  }, [mediaItems, searchTerm, filters]);

  // Get unique values for filter options
  const uniqueEvents = useMemo(() => {
    const events = mediaItems
      .filter(item => item.eventId && item.eventName)
      .map(item => ({ id: item.eventId!, name: item.eventName! }));
    
    return Array.from(new Map(events.map(e => [e.id, e])).values());
  }, [mediaItems]);

  const uniqueTags = useMemo(() => {
    const allTags = mediaItems.flatMap(item => item.tags);
    return Array.from(new Set(allTags)).sort();
  }, [mediaItems]);

  const handleImageClick = (item: MediaItem) => {
    if (item.type === 'image') {
      setSelectedImage(item);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-red-600 text-white py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Galería de Medios
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
              Revive los momentos más emocionantes del karting peruano
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Buscar fotos y videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Toggle and View Mode */}
            <div className="flex items-center gap-2">
              <Button
                variant={showFilters ? 'primary' : 'outline'}
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Filtros
              </Button>
              
              <div className="flex border rounded-lg overflow-hidden">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                  onClick={() => setViewMode('grid')}
                  className="rounded-none"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'primary' : 'ghost'}
                  onClick={() => setViewMode('list')}
                  className="rounded-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-4 bg-gray-50 rounded-lg"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Select
                  value={filters.type}
                  onChange={(value) => setFilters(prev => ({ ...prev, type: value as any }))}
                  options={[
                    { value: 'all', label: 'Todos los medios' },
                    { value: 'images', label: 'Solo imágenes' },
                    { value: 'videos', label: 'Solo videos' }
                  ]}
                />

                <Select
                  value={filters.event}
                  onChange={(value) => setFilters(prev => ({ ...prev, event: value }))}
                  options={[
                    { value: '', label: 'Todos los eventos' },
                    ...uniqueEvents.map(event => ({
                      value: event.id,
                      label: event.name
                    }))
                  ]}
                />

                <Select
                  value={filters.tag}
                  onChange={(value) => setFilters(prev => ({ ...prev, tag: value }))}
                  options={[
                    { value: '', label: 'Todas las etiquetas' },
                    ...uniqueTags.map(tag => ({
                      value: tag,
                      label: tag
                    }))
                  ]}
                />

                <Select
                  value={filters.dateRange}
                  onChange={(value) => setFilters(prev => ({ ...prev, dateRange: value as any }))}
                  options={[
                    { value: 'all', label: 'Todas las fechas' },
                    { value: 'recent', label: 'Últimos 30 días' },
                    { value: 'thisYear', label: 'Este año' },
                    { value: 'lastYear', label: 'Año pasado' }
                  ]}
                />
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilters({
                      type: 'all',
                      event: '',
                      tag: '',
                      dateRange: 'all'
                    });
                    setSearchTerm('');
                  }}
                >
                  Limpiar filtros
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Results Count */}
      <section className="container mx-auto px-4 py-4">
        <p className="text-gray-600">
          Mostrando {filteredItems.length} de {mediaItems.length} elementos
        </p>
      </section>

      {/* Media Gallery */}
      <section className="container mx-auto px-4 pb-16">
        {filteredItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              No se encontraron elementos que coincidan con tu búsqueda.
            </p>
          </div>
        ) : (
          <EnhancedMediaGallery
            items={filteredItems}
            viewMode={viewMode}
            onImageClick={handleImageClick}
          />
        )}
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <Lightbox
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </div>
  );
}