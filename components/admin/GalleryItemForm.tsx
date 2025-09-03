'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Plus, Calendar, Tag, Link, Image as ImageIcon, Video } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import ImageUploader from './ImageUploader';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface MediaItem {
  id?: string;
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

interface Event {
  id: string;
  name: string;
}

interface GalleryItemFormProps {
  item?: MediaItem | null;
  onSubmit: (data: Partial<MediaItem>) => Promise<void>;
  onCancel: () => void;
}

export function GalleryItemForm({ item, onSubmit, onCancel }: GalleryItemFormProps) {
  const [formData, setFormData] = useState<Partial<MediaItem>>({
    type: 'image',
    title: '',
    description: '',
    url: '',
    thumbnail: '',
    tags: [],
    eventId: '',
    eventName: '',
    date: new Date(),
    socialPlatform: undefined,
    embedId: ''
  });
  
  const [events, setEvents] = useState<Event[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Initialize form data
  useEffect(() => {
    if (item) {
      setFormData({
        ...item,
        date: item.date || new Date()
      });
    }
  }, [item]);

  // Load events and tags
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load events
        const eventsResponse = await fetch('/api/events');
        if (eventsResponse.ok) {
          const eventsResult = await eventsResponse.json();
          if (eventsResult.success) {
            setEvents(eventsResult.data);
          }
        }

        // Load existing tags
        const tagsResponse = await fetch('/api/gallery/tags');
        if (tagsResponse.ok) {
          const tagsResult = await tagsResponse.json();
          if (tagsResult.success) {
            setAvailableTags(tagsResult.data);
          }
        }
      } catch (error) {
        console.error('Error loading form data:', error);
      }
    };

    loadData();
  }, []);

  const handleInputChange = (field: keyof MediaItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-populate event name when event is selected
    if (field === 'eventId' && value) {
      const selectedEvent = events.find(e => e.id === value);
      if (selectedEvent) {
        setFormData(prev => ({
          ...prev,
          eventId: value,
          eventName: selectedEvent.name
        }));
      }
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'gallery');

      const response = await fetch('/api/upload/cloudinary', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      if (result.success) {
        handleInputChange('url', result.data.secure_url);
        if (formData.type === 'video') {
          handleInputChange('thumbnail', result.data.secure_url);
        }
      } else {
        alert('Error al subir la imagen');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error al subir la imagen');
    } finally {
      setUploading(false);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      const updatedTags = [...(formData.tags || []), newTag.trim()];
      handleInputChange('tags', updatedTags);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = formData.tags?.filter(tag => tag !== tagToRemove) || [];
    handleInputChange('tags', updatedTags);
  };

  const extractSocialMediaInfo = (url: string) => {
    // TikTok URL patterns
    const tiktokPatterns = [
      /tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
      /tiktok\.com\/v\/(\d+)/,
      /vm\.tiktok\.com\/(\w+)/
    ];

    // Instagram URL patterns
    const instagramPatterns = [
      /instagram\.com\/p\/([A-Za-z0-9_-]+)/,
      /instagram\.com\/reel\/([A-Za-z0-9_-]+)/
    ];

    for (const pattern of tiktokPatterns) {
      const match = url.match(pattern);
      if (match) {
        return {
          platform: 'tiktok' as const,
          embedId: match[1]
        };
      }
    }

    for (const pattern of instagramPatterns) {
      const match = url.match(pattern);
      if (match) {
        return {
          platform: 'instagram' as const,
          embedId: match[1]
        };
      }
    }

    return null;
  };

  const handleUrlChange = (url: string) => {
    handleInputChange('url', url);

    // Auto-detect social media platform and extract embed ID
    if (formData.type === 'video') {
      const socialInfo = extractSocialMediaInfo(url);
      if (socialInfo) {
        handleInputChange('socialPlatform', socialInfo.platform);
        handleInputChange('embedId', socialInfo.embedId);
      } else {
        handleInputChange('socialPlatform', undefined);
        handleInputChange('embedId', '');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title?.trim() || !formData.url?.trim()) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tipo de contenido *
        </label>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="type"
              value="image"
              checked={formData.type === 'image'}
              onChange={(e) => handleInputChange('type', e.target.value)}
              className="mr-2"
            />
            <ImageIcon className="w-4 h-4 mr-1" />
            Imagen
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="type"
              value="video"
              checked={formData.type === 'video'}
              onChange={(e) => handleInputChange('type', e.target.value)}
              className="mr-2"
            />
            <Video className="w-4 h-4 mr-1" />
            Video
          </label>
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Título *
        </label>
        <Input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="Título del elemento"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Descripción
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Descripción del elemento"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Media Upload/URL */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {formData.type === 'image' ? 'Imagen' : 'URL del video'} *
        </label>
        
        {formData.type === 'image' ? (
          <div className="space-y-4">
            <ImageUploader
              onUpload={handleImageUpload}
              currentImage={formData.url}
              loading={uploading}
            />
            <Input
              type="url"
              value={formData.url || ''}
              onChange={(e) => handleInputChange('url', e.target.value)}
              placeholder="O ingresa URL de la imagen"
            />
          </div>
        ) : (
          <div className="space-y-2">
            <Input
              type="url"
              value={formData.url || ''}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="URL del video (TikTok, Instagram, YouTube, etc.)"
              required
            />
            {formData.socialPlatform && (
              <p className="text-sm text-green-600">
                ✓ Detectado: {formData.socialPlatform === 'tiktok' ? 'TikTok' : 'Instagram'} 
                (ID: {formData.embedId})
              </p>
            )}
          </div>
        )}
      </div>

      {/* Thumbnail for videos */}
      {formData.type === 'video' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Miniatura (opcional)
          </label>
          <ImageUploader
            onUpload={async (file) => {
              setUploading(true);
              try {
                const formDataUpload = new FormData();
                formDataUpload.append('file', file);
                formDataUpload.append('folder', 'gallery/thumbnails');

                const response = await fetch('/api/upload/cloudinary', {
                  method: 'POST',
                  body: formDataUpload
                });

                const result = await response.json();
                if (result.success) {
                  handleInputChange('thumbnail', result.data.secure_url);
                }
              } catch (error) {
                console.error('Error uploading thumbnail:', error);
              } finally {
                setUploading(false);
              }
            }}
            currentImage={formData.thumbnail}
            loading={uploading}
          />
        </div>
      )}

      {/* Event Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Evento relacionado
        </label>
        <Select
          value={formData.eventId || ''}
          onChange={(value) => handleInputChange('eventId', value)}
          options={[
            { value: '', label: 'Sin evento específico' },
            ...events.map(event => ({
              value: event.id,
              label: event.name
            }))
          ]}
        />
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fecha *
        </label>
        <Input
          type="date"
          value={formData.date ? formData.date.toISOString().split('T')[0] : ''}
          onChange={(e) => handleInputChange('date', new Date(e.target.value))}
          required
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Etiquetas
        </label>
        
        {/* Current tags */}
        {formData.tags && formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {formData.tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Add new tag */}
        <div className="flex gap-2">
          <Input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Nueva etiqueta"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleAddTag}
            disabled={!newTag.trim()}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Suggested tags */}
        {availableTags.length > 0 && (
          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-2">Etiquetas sugeridas:</p>
            <div className="flex flex-wrap gap-1">
              {availableTags
                .filter(tag => !formData.tags?.includes(tag))
                .slice(0, 10)
                .map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const updatedTags = [...(formData.tags || []), tag];
                      handleInputChange('tags', updatedTags);
                    }}
                    className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-gray-200"
                  >
                    {tag}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={loading || uploading}
          className="flex items-center gap-2"
        >
          {loading && <LoadingSpinner size="sm" color="white" />}
          {item ? 'Actualizar' : 'Crear'} Elemento
        </Button>
      </div>
    </form>
  );
}