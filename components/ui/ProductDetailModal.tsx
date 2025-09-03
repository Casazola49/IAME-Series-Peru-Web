'use client';

import { useState } from 'react';
import { Product, KartPart } from '@/lib/types';
import Modal from './Modal';
import Button from './Button';
import ResponsiveImage from './ResponsiveImage';
import Interactive3DKart from '../3d/Interactive3DKart';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

interface ProductSpecificationsProps {
  specifications?: Array<{
    name: string;
    value: string;
    unit?: string;
  }>;
}

interface PartInfoPanelProps {
  part: KartPart | null;
}

function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative h-64 bg-gray-100 rounded-lg overflow-hidden">
        <ResponsiveImage
          src={images[selectedImage]}
          alt={`${productName} - Imagen ${selectedImage + 1}`}
          fill
          className="object-cover"
        />
      </div>
      
      {/* Thumbnail Gallery */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                selectedImage === index
                  ? 'border-blue-600'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <ResponsiveImage
                src={image}
                alt={`${productName} - Miniatura ${index + 1}`}
                width={64}
                height={64}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductSpecifications({ specifications }: ProductSpecificationsProps) {
  if (!specifications || specifications.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-gray-900">Especificaciones</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {specifications.map((spec, index) => (
          <div key={index} className="bg-gray-50 p-3 rounded-md">
            <dt className="text-sm font-medium text-gray-600">{spec.name}</dt>
            <dd className="text-sm text-gray-900 font-semibold">
              {spec.value}{spec.unit}
            </dd>
          </div>
        ))}
      </div>
    </div>
  );
}

function PartInfoPanel({ part }: PartInfoPanelProps) {
  if (!part) {
    return (
      <div className="text-center py-8 text-gray-500">
        <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p>Haz clic en una parte del kart para ver más información</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-semibold text-lg text-gray-900 mb-2">{part.name}</h4>
        <p className="text-gray-600">{part.description}</p>
      </div>
      
      {part.images && part.images.length > 0 && (
        <div>
          <h5 className="font-medium text-gray-900 mb-2">Imágenes de la parte</h5>
          <div className="grid grid-cols-2 gap-2">
            {part.images.slice(0, 4).map((image, index) => (
              <div key={index} className="relative h-20 bg-gray-100 rounded-md overflow-hidden">
                <ResponsiveImage
                  src={image}
                  alt={`${part.name} - Imagen ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const [selectedPart, setSelectedPart] = useState<KartPart | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | '3d'>('info');

  if (!product) return null;

  const handlePartClick = (part: KartPart) => {
    setSelectedPart(part);
    setActiveTab('3d'); // Switch to 3D tab when part is clicked
  };

  const has3DModel = product.model3dUrl && product.parts && product.parts.length > 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <div className="max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h2>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-blue-600">
                ${product.price.toLocaleString()}
              </span>
              <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                {product.category}
              </span>
              {product.featured && (
                <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-medium">
                  Destacado
                </span>
              )}
            </div>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        {/* Tabs */}
        {has3DModel && (
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('info')}
              className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'info'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Información del Producto
            </button>
            <button
              onClick={() => setActiveTab('3d')}
              className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === '3d'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Vista 3D Interactiva
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-6">
          {activeTab === 'info' || !has3DModel ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Images */}
              <div>
                <ProductImageGallery images={product.images} productName={product.name} />
              </div>

              {/* Right Column - Details */}
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-3">Descripción</h3>
                  <p className="text-gray-600 leading-relaxed">{product.description}</p>
                </div>

                <ProductSpecifications specifications={product.specifications} />

                {has3DModel && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <h4 className="font-medium text-blue-900">Vista 3D Disponible</h4>
                    </div>
                    <p className="text-blue-700 text-sm mb-3">
                      Este producto incluye un modelo 3D interactivo con partes clickeables.
                    </p>
                    <Button
                      onClick={() => setActiveTab('3d')}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Ver en 3D
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 3D Viewer */}
              <div className="lg:col-span-2">
                <div className="mb-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">Modelo 3D Interactivo</h3>
                  <p className="text-gray-600 text-sm">
                    Haz clic en las partes del kart para ver información detallada. 
                    Usa el mouse para rotar, hacer zoom y explorar el modelo.
                  </p>
                </div>
                <Interactive3DKart
                  modelUrl={product.model3dUrl!}
                  parts={product.parts!}
                  onPartClick={handlePartClick}
                  highlightedPart={selectedPart?.id}
                />
              </div>

              {/* Part Information Panel */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Información de Partes</h3>
                <PartInfoPanel part={selectedPart} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            Contactar para Comprar
          </Button>
        </div>
      </div>
    </Modal>
  );
}