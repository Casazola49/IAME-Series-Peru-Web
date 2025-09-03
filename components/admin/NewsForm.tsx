'use client';

import React, { useState } from 'react';
import { NewsArticle } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import RichTextEditor from '@/components/admin/RichTextEditor';
import ImageUploader from '@/components/admin/ImageUploader';
import MediaGallery from '@/components/admin/MediaGallery';

interface NewsFormProps {
  article?: NewsArticle;
  onSubmit: (article: NewsArticle | Omit<NewsArticle, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function NewsForm({ article, onSubmit, onCancel }: NewsFormProps) {
  const [formData, setFormData] = useState({
    title: article?.title || '',
    slug: article?.slug || '',
    mainImage: article?.mainImage || '',
    content: article?.content || '',
    author: article?.author || '',
    tags: article?.tags?.join(', ') || '',
    published: article?.published || false,
    publishDate: article?.publishDate 
      ? new Date(article.publishDate).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0],
    gallery: article?.gallery || []
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u')
      .replace(/ñ/g, 'n')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'El título es requerido';
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'El slug es requerido';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'El contenido es requerido';
    }

    if (!formData.author.trim()) {
      newErrors.author = 'El autor es requerido';
    }

    if (!formData.mainImage) {
      newErrors.mainImage = 'La imagen principal es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const articleData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        publishDate: new Date(formData.publishDate),
        createdAt: article?.createdAt || new Date(),
        updatedAt: new Date(),
        ...(article && { id: article.id })
      };

      await onSubmit(articleData as NewsArticle);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | boolean | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-generate slug when title changes
    if (field === 'title' && !article && typeof value === 'string') {
      setFormData(prev => ({ ...prev, slug: generateSlug(value) }));
    }
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleImageUpload = (url: string | string[]) => {
    const imageUrl = Array.isArray(url) ? url[0] : url;
    handleChange('mainImage', imageUrl);
  };

  const handleGalleryUpload = (urls: string | string[]) => {
    const urlArray = Array.isArray(urls) ? urls : [urls];
    handleChange('gallery', [...formData.gallery, ...urlArray]);
  };

  const removeGalleryImage = (index: number) => {
    const newGallery = formData.gallery.filter((_, i) => i !== index);
    handleChange('gallery', newGallery);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Título del Artículo"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            error={errors.title}
            required
          />
        </div>
        <div>
          <Input
            label="Slug (URL)"
            value={formData.slug}
            onChange={(e) => handleChange('slug', e.target.value)}
            error={errors.slug}
            required
            placeholder="titulo-del-articulo"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Autor"
            value={formData.author}
            onChange={(e) => handleChange('author', e.target.value)}
            error={errors.author}
            required
          />
        </div>
        <div>
          <Input
            type="date"
            label="Fecha de Publicación"
            value={formData.publishDate}
            onChange={(e) => handleChange('publishDate', e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <Input
          label="Tags (separados por comas)"
          value={formData.tags}
          onChange={(e) => handleChange('tags', e.target.value)}
          placeholder="karting, competencia, IAME"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Imagen Principal
        </label>
        <ImageUploader
          onUpload={handleImageUpload}
          currentImage={formData.mainImage}
          error={errors.mainImage}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Contenido del Artículo
        </label>
        <RichTextEditor
          value={formData.content}
          onChange={(content) => handleChange('content', content)}
          error={errors.content}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Galería de Imágenes (Opcional)
        </label>
        <ImageUploader
          onUpload={handleGalleryUpload}
          multiple
          currentImages={formData.gallery}
          onRemove={removeGalleryImage}
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="published"
          checked={formData.published}
          onChange={(e) => handleChange('published', e.target.checked)}
          className="h-4 w-4 text-iame-blue focus:ring-iame-blue border-gray-300 rounded"
        />
        <label htmlFor="published" className="ml-2 block text-sm text-gray-900">
          Publicar artículo inmediatamente
        </label>
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t">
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
          disabled={loading}
          className="bg-iame-red hover:bg-red-700"
        >
          {loading ? 'Guardando...' : article ? 'Actualizar' : 'Crear'} Artículo
        </Button>
      </div>
    </form>
  );
}