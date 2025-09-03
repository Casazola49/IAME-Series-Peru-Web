'use client';

import React, { useState, useRef } from 'react';
import Button from '@/components/ui/Button';
import { UPLOAD_PRESETS, ALLOWED_IMAGE_TYPES, FILE_SIZE_LIMITS } from '@/lib/cloudinary/config';

interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

interface ImageUploaderProps {
  onUpload: (url: string | string[]) => void;
  onRemove?: (index: number) => void;
  currentImage?: string;
  currentImages?: string[];
  multiple?: boolean;
  error?: string;
  preset?: keyof typeof UPLOAD_PRESETS;
  maxFiles?: number;
  showProgress?: boolean;
}

export default function ImageUploader({ 
  onUpload, 
  onRemove,
  currentImage, 
  currentImages = [],
  multiple = false,
  error,
  preset = 'GALLERY',
  maxFiles = 10,
  showProgress = true
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Check file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type as any)) {
      return { 
        valid: false, 
        error: `Tipo de archivo no válido: ${file.type}. Tipos permitidos: ${ALLOWED_IMAGE_TYPES.join(', ')}` 
      };
    }

    // Check file size
    if (file.size > FILE_SIZE_LIMITS.IMAGE) {
      return { 
        valid: false, 
        error: `Archivo demasiado grande: ${(file.size / 1024 / 1024).toFixed(2)}MB. Máximo permitido: ${FILE_SIZE_LIMITS.IMAGE / 1024 / 1024}MB` 
      };
    }

    return { valid: true };
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    
    // Check max files limit
    if (multiple && fileArray.length > maxFiles) {
      alert(`Máximo ${maxFiles} archivos permitidos`);
      return;
    }

    // Validate all files first
    const validationResults = fileArray.map(file => ({
      file,
      ...validateFile(file)
    }));

    const invalidFiles = validationResults.filter(result => !result.valid);
    if (invalidFiles.length > 0) {
      alert(`Archivos inválidos:\n${invalidFiles.map(f => `${f.file.name}: ${f.error}`).join('\n')}`);
      return;
    }

    const validFiles = validationResults.map(result => result.file);
    
    setUploading(true);
    setUploadProgress(validFiles.map(file => ({
      fileName: file.name,
      progress: 0,
      status: 'uploading'
    })));

    try {
      const uploadPromises = validFiles.map(async (file, index) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', UPLOAD_PRESETS[preset]);
        formData.append('folder', `iame/${preset.toLowerCase()}`);

        return new Promise<string>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          
          // Track upload progress
          xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable && showProgress) {
              const progress = Math.round((event.loaded / event.total) * 100);
              setUploadProgress(prev => prev.map((item, i) => 
                i === index ? { ...item, progress } : item
              ));
            }
          });

          xhr.addEventListener('load', () => {
            if (xhr.status === 200) {
              const data = JSON.parse(xhr.responseText);
              setUploadProgress(prev => prev.map((item, i) => 
                i === index ? { ...item, status: 'completed', progress: 100 } : item
              ));
              resolve(data.secure_url);
            } else {
              const errorMsg = `Upload failed: ${xhr.statusText}`;
              setUploadProgress(prev => prev.map((item, i) => 
                i === index ? { ...item, status: 'error', error: errorMsg } : item
              ));
              reject(new Error(errorMsg));
            }
          });

          xhr.addEventListener('error', () => {
            const errorMsg = 'Network error during upload';
            setUploadProgress(prev => prev.map((item, i) => 
              i === index ? { ...item, status: 'error', error: errorMsg } : item
            ));
            reject(new Error(errorMsg));
          });

          xhr.open('POST', `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`);
          xhr.send(formData);
        });
      });

      const urls = await Promise.all(uploadPromises);
      
      if (multiple) {
        onUpload(urls);
      } else {
        onUpload(urls[0]);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error al subir las imágenes. Por favor intenta de nuevo.');
    } finally {
      setUploading(false);
      // Clear progress after a delay
      setTimeout(() => setUploadProgress([]), 2000);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const displayImages = multiple ? currentImages : (currentImage ? [currentImage] : []);

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragOver 
            ? 'border-iame-blue bg-blue-50' 
            : error
            ? 'border-red-300 bg-red-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />
        
        <div className="space-y-2">
          <div className="text-gray-400">
            <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-gray-600">
              {uploading ? 'Subiendo imágenes...' : 'Arrastra imágenes aquí o'}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={openFileDialog}
              disabled={uploading}
              className="mt-2"
            >
              Seleccionar {multiple ? 'Imágenes' : 'Imagen'}
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            PNG, JPG, GIF hasta 10MB {multiple ? '(múltiples archivos)' : ''}
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {/* Upload Progress */}
      {showProgress && uploadProgress.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Progreso de subida:</h4>
          {uploadProgress.map((progress, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 truncate">
                  {progress.fileName}
                </span>
                <span className="text-sm text-gray-500">
                  {progress.status === 'uploading' && `${progress.progress}%`}
                  {progress.status === 'completed' && '✓ Completado'}
                  {progress.status === 'error' && '✗ Error'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    progress.status === 'completed' ? 'bg-green-500' :
                    progress.status === 'error' ? 'bg-red-500' : 'bg-iame-blue'
                  }`}
                  style={{ width: `${progress.progress}%` }}
                />
              </div>
              {progress.error && (
                <p className="text-xs text-red-600 mt-1">{progress.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Current Images */}
      {displayImages.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            {multiple ? 'Imágenes actuales:' : 'Imagen actual:'}
          </h4>
          <div className={`grid gap-4 ${multiple ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 max-w-xs'}`}>
            {displayImages.map((url, index) => (
              <div key={index} className="relative group">
                <img
                  src={url}
                  alt={`Imagen ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border border-gray-200"
                  loading="lazy"
                />
                {onRemove && multiple && (
                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    title="Eliminar imagen"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}