'use client';

import React, { useState } from 'react';
import { Team } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ImageUploader from '@/components/admin/ImageUploader';

interface TeamFormProps {
  team?: Team;
  onSubmit: (team: Team | Omit<Team, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function TeamForm({ team, onSubmit, onCancel }: TeamFormProps) {
  const [formData, setFormData] = useState({
    name: team?.name || '',
    logo: team?.logo || '',
    origin: team?.origin || '',
    colorHex: team?.colorHex || '#0033A0',
    status: team?.status || 'active' as const,
    description: team?.description || '',
    website: team?.website || ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del equipo es requerido';
    }

    if (!formData.origin.trim()) {
      newErrors.origin = 'El origen del equipo es requerido';
    }

    if (!formData.logo) {
      newErrors.logo = 'El logo del equipo es requerido';
    }

    // Validate website URL if provided
    if (formData.website && !isValidUrl(formData.website)) {
      newErrors.website = 'La URL del sitio web no es válida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const teamData = {
        ...formData,
        website: formData.website || undefined,
        description: formData.description || undefined,
        ...(team && { id: team.id })
      };

      await onSubmit(teamData as Team);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLogoUpload = (url: string | string[]) => {
    const imageUrl = Array.isArray(url) ? url[0] : url;
    handleChange('logo', imageUrl);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Nombre del Equipo"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            required
          />
        </div>
        <div>
          <Input
            label="Origen/Ciudad"
            value={formData.origin}
            onChange={(e) => handleChange('origin', e.target.value)}
            error={errors.origin}
            placeholder="Lima, Perú"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            type="color"
            label="Color del Equipo"
            value={formData.colorHex}
            onChange={(e) => handleChange('colorHex', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado
          </label>
          <select
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
          >
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Logo del Equipo
        </label>
        <ImageUploader
          onUpload={handleLogoUpload}
          currentImage={formData.logo}
          error={errors.logo}
        />
        <p className="mt-1 text-sm text-gray-500">
          Recomendado: imagen cuadrada, fondo transparente, formato PNG
        </p>
      </div>

      <div>
        <Input
          label="Sitio Web (Opcional)"
          value={formData.website}
          onChange={(e) => handleChange('website', e.target.value)}
          error={errors.website}
          placeholder="https://www.ejemplo.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descripción del Equipo
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
          placeholder="Historia del equipo, logros, filosofía, etc."
        />
      </div>

      {/* Color Preview */}
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium text-gray-700">Vista previa del color:</span>
        <div 
          className="w-16 h-8 rounded border border-gray-300"
          style={{ backgroundColor: formData.colorHex }}
        />
        <span className="text-sm text-gray-500">{formData.colorHex}</span>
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
          {loading ? 'Guardando...' : team ? 'Actualizar' : 'Crear'} Equipo
        </Button>
      </div>
    </form>
  );
}