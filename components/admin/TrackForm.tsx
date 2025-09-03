'use client';

import React, { useState } from 'react';
import { Track, LapRecord } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ImageUploader from '@/components/admin/ImageUploader';
import FileUploader from '@/components/admin/FileUploader';

interface TrackFormProps {
  track?: Track;
  onSubmit: (track: Track | Omit<Track, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function TrackForm({ track, onSubmit, onCancel }: TrackFormProps) {
  const [formData, setFormData] = useState({
    name: track?.name || '',
    location: track?.location || '',
    layoutImage: track?.layoutImage || '',
    model3dUrl: track?.model3dUrl || '',
    length: track?.length || 0,
    turns: track?.turns || 0,
    description: track?.description || '',
    gallery: track?.gallery || [],
    lapRecord: {
      time: track?.lapRecord?.time || '',
      pilotId: track?.lapRecord?.pilotId || '',
      date: track?.lapRecord?.date 
        ? new Date(track.lapRecord.date).toISOString().split('T')[0]
        : ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre de la pista es requerido';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'La ubicación es requerida';
    }

    if (formData.length <= 0) {
      newErrors.length = 'La longitud debe ser mayor a 0';
    }

    if (formData.turns <= 0) {
      newErrors.turns = 'El número de curvas debe ser mayor a 0';
    }

    if (!formData.layoutImage) {
      newErrors.layoutImage = 'La imagen del layout es requerida';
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
      const trackData = {
        ...formData,
        lapRecord: (formData.lapRecord.time && formData.lapRecord.pilotId) ? {
          ...formData.lapRecord,
          date: new Date(formData.lapRecord.date || new Date())
        } as LapRecord : undefined,
        ...(track && { id: track.id })
      };

      await onSubmit(trackData as Track);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | number | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLapRecordChange = (field: keyof LapRecord, value: string | Date) => {
    setFormData(prev => ({
      ...prev,
      lapRecord: { ...prev.lapRecord, [field]: value }
    }));
  };

  const handleLayoutImageUpload = (url: string | string[]) => {
    const imageUrl = Array.isArray(url) ? url[0] : url;
    handleChange('layoutImage', imageUrl);
  };

  const handleGalleryUpload = (urls: string | string[]) => {
    const urlArray = Array.isArray(urls) ? urls : [urls];
    handleChange('gallery', [...formData.gallery, ...urlArray]);
  };

  const removeGalleryImage = (index: number) => {
    const newGallery = formData.gallery.filter((_, i) => i !== index);
    handleChange('gallery', newGallery);
  };

  const handle3DModelUpload = (url: string) => {
    handleChange('model3dUrl', url);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Nombre de la Pista"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            required
          />
        </div>
        <div>
          <Input
            label="Ubicación"
            value={formData.location}
            onChange={(e) => handleChange('location', e.target.value)}
            error={errors.location}
            placeholder="Lima, Perú"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            type="number"
            label="Longitud (metros)"
            value={formData.length}
            onChange={(e) => handleChange('length', parseInt(e.target.value) || 0)}
            error={errors.length}
            min="1"
            required
          />
        </div>
        <div>
          <Input
            type="number"
            label="Número de Curvas"
            value={formData.turns}
            onChange={(e) => handleChange('turns', parseInt(e.target.value) || 0)}
            error={errors.turns}
            min="1"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descripción de la Pista
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
          placeholder="Características de la pista, historia, dificultad, etc."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Imagen del Layout de la Pista
        </label>
        <ImageUploader
          onUpload={handleLayoutImageUpload}
          currentImage={formData.layoutImage}
          error={errors.layoutImage}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Modelo 3D de la Pista (Opcional)
        </label>
        <FileUploader
          onUpload={handle3DModelUpload}
          currentFile={formData.model3dUrl}
          accept=".glb,.gltf,.obj,.fbx"
          fileType="3D Model"
        />
        <p className="mt-1 text-sm text-gray-500">
          Formatos soportados: GLB, GLTF, OBJ, FBX (máximo 50MB)
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Galería de Imágenes (Opcional)
        </label>
        <ImageUploader
          onUpload={handleGalleryUpload}
          currentImages={formData.gallery}
          onRemove={removeGalleryImage}
          multiple
        />
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Récord de Vuelta (Opcional)</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Tiempo"
            value={formData.lapRecord.time}
            onChange={(e) => handleLapRecordChange('time', e.target.value)}
            placeholder="1:23.456"
          />
          <Input
            label="ID del Piloto"
            value={formData.lapRecord.pilotId}
            onChange={(e) => handleLapRecordChange('pilotId', e.target.value)}
            placeholder="pilot-id"
          />
          <Input
            type="date"
            label="Fecha del Récord"
            value={formData.lapRecord.date}
            onChange={(e) => handleLapRecordChange('date', e.target.value)}
          />
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Completa todos los campos del récord o déjalos vacíos
        </p>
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
          className="bg-iame-blue hover:bg-blue-700"
        >
          {loading ? 'Guardando...' : track ? 'Actualizar' : 'Crear'} Pista
        </Button>
      </div>
    </form>
  );
}