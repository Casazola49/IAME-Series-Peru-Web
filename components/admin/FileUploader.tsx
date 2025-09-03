'use client';

import React, { useState, useRef } from 'react';
import Button from '@/components/ui/Button';

interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

interface FileUploaderProps {
  onUpload: (url: string) => void;
  currentFile?: string;
  accept?: string;
  fileType?: string;
  maxSize?: number; // in MB
  error?: string;
  showProgress?: boolean;
  multiple?: boolean;
  onMultipleUpload?: (urls: string[]) => void;
}

const FILE_TYPE_CONFIGS = {
  'PDF': {
    accept: '.pdf,application/pdf',
    maxSize: 50,
    folder: 'pdfs',
    icon: '📄'
  },
  '3D Model': {
    accept: '.glb,.gltf,.obj,.fbx',
    maxSize: 100,
    folder: 'models',
    icon: '🎯'
  },
  'Document': {
    accept: '.pdf,.doc,.docx,.txt',
    maxSize: 25,
    folder: 'documents',
    icon: '📎'
  }
} as const;

export default function FileUploader({ 
  onUpload, 
  currentFile,
  accept = "*/*",
  fileType = "File",
  maxSize = 50,
  error,
  showProgress = true,
  multiple = false,
  onMultipleUpload
}: FileUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return { 
        valid: false, 
        error: `Archivo demasiado grande: ${(file.size / 1024 / 1024).toFixed(2)}MB. Máximo permitido: ${maxSize}MB` 
      };
    }

    // Validate file type if accept is specified
    if (accept !== "*/*") {
      const acceptedTypes = accept.split(',').map(type => type.trim());
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      const isValidType = acceptedTypes.some(type => 
        type === fileExtension || 
        file.type.match(type.replace('*', '.*'))
      );
      
      if (!isValidType) {
        return { 
          valid: false, 
          error: `Tipo de archivo no válido. Tipos permitidos: ${accept}` 
        };
      }
    }

    return { valid: true };
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const filesToProcess = multiple ? fileArray : [fileArray[0]];
    
    // Validate all files first
    const validationResults = filesToProcess.map(file => ({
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
        formData.append('folder', getUploadFolder(fileType));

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
              resolve(data.url);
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

          xhr.open('POST', '/api/upload');
          xhr.send(formData);
        });
      });

      const urls = await Promise.all(uploadPromises);
      
      if (multiple && onMultipleUpload) {
        onMultipleUpload(urls);
      } else {
        onUpload(urls[0]);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error al subir el archivo. Por favor intenta de nuevo.');
    } finally {
      setUploading(false);
      // Clear progress after a delay
      setTimeout(() => setUploadProgress([]), 2000);
    }
  };

  const getUploadFolder = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case '3d model':
        return 'models';
      case 'pdf':
        return 'pdfs';
      default:
        return 'uploads';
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

  const removeFile = () => {
    onUpload('');
  };

  const getFileName = (url: string) => {
    return url.split('/').pop() || 'Archivo';
  };

  const getFileIcon = (fileType: string) => {
    const config = FILE_TYPE_CONFIGS[fileType as keyof typeof FILE_TYPE_CONFIGS];
    return config?.icon || '📎';
  };

  const getFileConfig = (fileType: string) => {
    return FILE_TYPE_CONFIGS[fileType as keyof typeof FILE_TYPE_CONFIGS];
  };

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
          accept={accept}
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />
        
        <div className="space-y-2">
          <div className="text-gray-400">
            <div className="text-4xl">{getFileIcon(fileType)}</div>
          </div>
          <div>
            <p className="text-sm text-gray-600">
              {uploading ? `Subiendo ${fileType.toLowerCase()}...` : `Arrastra ${fileType.toLowerCase()} aquí o`}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={openFileDialog}
              disabled={uploading}
              className="mt-2"
            >
              Seleccionar {fileType}
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            {accept !== "*/*" && `Tipos: ${accept} • `}Máximo {maxSize}MB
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

      {/* Current File */}
      {currentFile && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getFileIcon(fileType)}</span>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {getFileName(currentFile)}
                </p>
                <p className="text-xs text-gray-500">
                  Archivo actual
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <a
                href={currentFile}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-iame-blue hover:underline"
              >
                Ver
              </a>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={removeFile}
                className="text-red-600 border-red-300 hover:bg-red-50"
              >
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}