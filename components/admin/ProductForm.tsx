'use client';

import React, { useState } from 'react';
import { Product, ProductSpec } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ImageUploader from '@/components/admin/ImageUploader';
import FileUploader from '@/components/admin/FileUploader';

interface ProductFormProps {
  product?: Product;
  onSubmit: (product: Product | Omit<Product, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export default function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    category: product?.category || '',
    featured: product?.featured || false,
    order: product?.order || 0,
    images: product?.images || [],
    specifications: product?.specifications || [],
    model3dUrl: product?.model3dUrl || ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = [
    'Motores',
    'Chasis',
    'Neumáticos',
    'Accesorios',
    'Repuestos',
    'Herramientas',
    'Seguridad',
    'Otros'
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del producto es requerido';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es requerida';
    }

    if (formData.price <= 0) {
      newErrors.price = 'El precio debe ser mayor a 0';
    }

    if (!formData.category) {
      newErrors.category = 'Debes seleccionar una categoría';
    }

    if (formData.images.length === 0) {
      newErrors.images = 'Debes subir al menos una imagen';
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
      const productData = {
        ...formData,
        createdAt: product?.createdAt || new Date(),
        updatedAt: new Date(),
        ...(product && { id: product.id })
      };

      await onSubmit(productData as Product);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | number | boolean | string[] | ProductSpec[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleImagesUpload = (urls: string | string[]) => {
    const urlArray = Array.isArray(urls) ? urls : [urls];
    handleChange('images', [...formData.images, ...urlArray]);
  };

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    handleChange('images', newImages);
  };

  const addSpecification = () => {
    const newSpec: ProductSpec = { name: '', value: '', unit: '' };
    handleChange('specifications', [...formData.specifications, newSpec]);
  };

  const updateSpecification = (index: number, field: keyof ProductSpec, value: string) => {
    const newSpecs = [...formData.specifications];
    newSpecs[index] = { ...newSpecs[index], [field]: value };
    handleChange('specifications', newSpecs);
  };

  const removeSpecification = (index: number) => {
    const newSpecs = formData.specifications.filter((_, i) => i !== index);
    handleChange('specifications', newSpecs);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="Nombre del Producto"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría
          </label>
          <select
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue ${
              errors.category ? 'border-red-300' : 'border-gray-300'
            }`}
            required
          >
            <option value="">Seleccionar categoría</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descripción
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={4}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-iame-blue focus:border-iame-blue ${
            errors.description ? 'border-red-300' : 'border-gray-300'
          }`}
          required
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Input
            type="number"
            label="Precio (PEN)"
            value={formData.price}
            onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
            error={errors.price}
            min="0"
            step="0.01"
            required
          />
        </div>
        <div>
          <Input
            type="number"
            label="Orden de Visualización"
            value={formData.order}
            onChange={(e) => handleChange('order', parseInt(e.target.value) || 0)}
            min="0"
          />
        </div>
        <div className="flex items-end">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => handleChange('featured', e.target.checked)}
              className="h-4 w-4 text-iame-blue focus:ring-iame-blue border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-900">Producto destacado</span>
          </label>
        </div>
      </div>

      <div>
        <Input
          label="URL del Modelo 3D (Opcional)"
          value={formData.model3dUrl}
          onChange={(e) => handleChange('model3dUrl', e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Imágenes del Producto
        </label>
        <ImageUploader
          onUpload={handleImagesUpload}
          currentImages={formData.images}
          onRemove={removeImage}
          multiple
          error={errors.images}
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="block text-sm font-medium text-gray-700">
            Especificaciones Técnicas
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addSpecification}
          >
            Agregar Especificación
          </Button>
        </div>
        
        {formData.specifications.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No hay especificaciones agregadas</p>
        ) : (
          <div className="space-y-3">
            {formData.specifications.map((spec, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                <Input
                  label="Nombre"
                  value={spec.name}
                  onChange={(e) => updateSpecification(index, 'name', e.target.value)}
                  placeholder="Ej: Potencia"
                />
                <Input
                  label="Valor"
                  value={spec.value}
                  onChange={(e) => updateSpecification(index, 'value', e.target.value)}
                  placeholder="Ej: 15"
                />
                <Input
                  label="Unidad"
                  value={spec.unit || ''}
                  onChange={(e) => updateSpecification(index, 'unit', e.target.value)}
                  placeholder="Ej: HP"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeSpecification(index)}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  Eliminar
                </Button>
              </div>
            ))}
          </div>
        )}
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
          {loading ? 'Guardando...' : product ? 'Actualizar' : 'Crear'} Producto
        </Button>
      </div>
    </form>
  );
}