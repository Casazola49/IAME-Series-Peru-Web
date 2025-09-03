'use client';

import React, { useState } from 'react';
import { Pilot, Team, SocialLinks } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ImageUploader from '@/components/admin/ImageUploader';

interface PilotFormProps {
  pilot?: Pilot;
  teams: Team[];
  onSubmit: (pilot: Pilot | Omit<Pilot, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function PilotForm({ pilot, teams, onSubmit, onCancel }: PilotFormProps) {
  const [formData, setFormData] = useState({
    fullName: pilot?.fullName || '',
    number: pilot?.number || 0,
    photo: pilot?.photo || '',
    teamId: pilot?.teamId || '',
    status: pilot?.status || 'active' as const,
    biography: pilot?.biography || '',
    achievements: pilot?.achievements?.join('\n') || '',
    socialMedia: {
      instagram: pilot?.socialMedia?.instagram || '',
      tiktok: pilot?.socialMedia?.tiktok || '',
      facebook: pilot?.socialMedia?.facebook || '',
      twitter: pilot?.socialMedia?.twitter || '',
      youtube: pilot?.socialMedia?.youtube || ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'El nombre completo es requerido';
    }

    if (!formData.number || formData.number <= 0) {
      newErrors.number = 'El número del piloto debe ser mayor a 0';
    }

    if (!formData.teamId) {
      newErrors.teamId = 'Debes seleccionar un equipo';
    }

    if (!formData.photo) {
      newErrors.photo = 'La foto del piloto es requerida';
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
      const pilotData = {
        ...formData,
        achievements: formData.achievements 
          ? formData.achievements.split('\n').map(a => a.trim()).filter(a => a)
          : [],
        socialMedia: Object.fromEntries(
          Object.entries(formData.socialMedia).filter(([_, value]) => value.trim())
        ) as SocialLinks,
        ...(pilot && { id: pilot.id })
      };

      await onSubmit(pilotData as Pilot);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSocialMediaChange = (platform: keyof SocialLinks, value: string) => {
    setFormData(prev => ({
      ...prev,
      socialMedia: { ...prev.socialMedia, [platform]: value }
    }));
  };

  const handlePhotoUpload = (url: string | string[]) => {
    const imageUrl = Array.isArray(url) ? url[0] : url;
    handleChange('photo', imageUrl);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Nombre Completo"
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            error={errors.fullName}
            required
          />
        </div>
        <div>
          <Input
            type="number"
            label="Número del Piloto"
            value={formData.number}
            onChange={(e) => handleChange('number', parseInt(e.target.value) || 0)}
            error={errors.number}
            min="1"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Equipo
          </label>
          <select
            value={formData.teamId}
            onChange={(e) => handleChange('teamId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue ${
              errors.teamId ? 'border-red-300' : 'border-gray-300'
            }`}
            required
          >
            <option value="">Seleccionar equipo</option>
            {teams.filter(team => team.status === 'active').map((team) => (
              <option key={team.id} value={team.id}>
                {team.name} - {team.origin}
              </option>
            ))}
          </select>
          {errors.teamId && (
            <p className="mt-1 text-sm text-red-600">{errors.teamId}</p>
          )}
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
          Foto del Piloto
        </label>
        <ImageUploader
          onUpload={handlePhotoUpload}
          currentImage={formData.photo}
          error={errors.photo}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Biografía
        </label>
        <textarea
          value={formData.biography}
          onChange={(e) => handleChange('biography', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
          placeholder="Información sobre el piloto, experiencia, etc."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Logros (uno por línea)
        </label>
        <textarea
          value={formData.achievements}
          onChange={(e) => handleChange('achievements', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue"
          placeholder="Campeón Regional 2023&#10;Podio Nacional 2022&#10;Mejor Novato 2021"
        />
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Redes Sociales (Opcional)</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Instagram"
            value={formData.socialMedia.instagram}
            onChange={(e) => handleSocialMediaChange('instagram', e.target.value)}
            placeholder="@usuario o URL completa"
          />
          <Input
            label="TikTok"
            value={formData.socialMedia.tiktok}
            onChange={(e) => handleSocialMediaChange('tiktok', e.target.value)}
            placeholder="@usuario o URL completa"
          />
          <Input
            label="Facebook"
            value={formData.socialMedia.facebook}
            onChange={(e) => handleSocialMediaChange('facebook', e.target.value)}
            placeholder="URL del perfil"
          />
          <Input
            label="Twitter"
            value={formData.socialMedia.twitter}
            onChange={(e) => handleSocialMediaChange('twitter', e.target.value)}
            placeholder="@usuario o URL completa"
          />
        </div>
        <div className="mt-4">
          <Input
            label="YouTube"
            value={formData.socialMedia.youtube}
            onChange={(e) => handleSocialMediaChange('youtube', e.target.value)}
            placeholder="URL del canal"
          />
        </div>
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
          {loading ? 'Guardando...' : pilot ? 'Actualizar' : 'Registrar'} Piloto
        </Button>
      </div>
    </form>
  );
}