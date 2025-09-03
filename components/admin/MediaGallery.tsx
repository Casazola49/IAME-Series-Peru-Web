'use client';

import React, { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import ImageUploader from './ImageUploader';
import FileUploader from './FileUploader';
import { UPLOAD_PRESETS } from '@/lib/cloudinary/config';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'document' | '3d-model';
  name: string;
  size: number;
  uploadDate: Date;
  folder: string;
  tags?: string[];
}

interface MediaGalleryProps {
  onSelect?: (item: MediaItem) => void;
  onMultiSelect?: (items: MediaItem[]) => void;
  allowMultiple?: boolean;
  filterType?: 'image' | 'video' | 'document' | '3d-model' | 'all';
  preset?: keyof typeof UPLOAD_PRESETS;
  showUpload?: boolean;
  maxSelection?: number;
}

export default function MediaGallery({
  onSelect,
  onMultiSelect,
  allowMultiple = false,
  filterType = 'all',
  preset = 'GALLERY',
  showUpload = true,
  maxSelection = 10
}: MediaGalleryProps) {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');

  // Mock data - replace with actual API call
  useEffect(() => {
    loadMediaItems();
  }, [filterType, selectedFolder]);

  const loadMediaItems = async () => {
    setLoading(true);
    try {
      // Mock API call - replace with actual implementation
      const mockItems: MediaItem[] = [
        {
          id: '1',
          url: 'https://via.placeholder.com/300x200',
          type: 'image',
          name: 'sample-image-1.jpg',
          size: 1024000,
          uploadDate: new Date('2024-01-15'),
          folder: 'events',
          tags: ['karting', 'race']
        },
        {
          id: '2',
          url: 'https://via.placeholder.com/300x200',
          type: 'image',
          name: 'sample-image-2.jpg',
          size: 2048000,
          uploadDate: new Date('2024-01-14'),
          folder: 'news',
          tags: ['announcement']
        }
      ];

      // Filter by type and folder
      let filteredItems = mockItems;
      if (filterType !== 'all') {
        filteredItems = filteredItems.filter(item => item.type === filterType);
      }
      if (selectedFolder !== 'all') {
        filteredItems = filteredItems.filter(item => item.folder === selectedFolder);
      }

      setMediaItems(filteredItems);
    } catch (err) {
      setError('Error al cargar los archivos multimedia');
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedItems = mediaItems
    .filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'date':
        default:
          comparison = a.uploadDate.getTime() - b.uploadDate.getTime();
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleItemClick = (item: MediaItem) => {
    if (allowMultiple) {
      const isSelected = selectedItems.find(selected => selected.id === item.id);
      if (isSelected) {
        const newSelection = selectedItems.filter(selected => selected.id !== item.id);
        setSelectedItems(newSelection);
        onMultiSelect?.(newSelection);
      } else if (selectedItems.length < maxSelection) {
        const newSelection = [...selectedItems, item];
        setSelectedItems(newSelection);
        onMultiSelect?.(newSelection);
      }
    } else {
      onSelect?.(item);
    }
  };

  const handleUploadComplete = (urls: string | string[]) => {
    // Refresh media items after upload
    loadMediaItems();
    setShowUploadModal(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return '🖼️';
      case 'video': return '🎥';
      case 'document': return '📄';
      case '3d-model': return '🎯';
      default: return '📎';
    }
  };

  const folders = ['all', ...Array.from(new Set(mediaItems.map(item => item.folder)))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-iame-blue"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">{error}</p>
        <Button onClick={loadMediaItems} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-semibold text-gray-900">Galería de Medios</h3>
        {showUpload && (
          <Button onClick={() => setShowUploadModal(true)}>
            Subir Archivos
          </Button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Buscar archivos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-iame-blue"
          />
        </div>
        
        <select
          value={selectedFolder}
          onChange={(e) => setSelectedFolder(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-iame-blue"
        >
          {folders.map(folder => (
            <option key={folder} value={folder}>
              {folder === 'all' ? 'Todas las carpetas' : folder}
            </option>
          ))}
        </select>

        <select
          value={`${sortBy}-${sortOrder}`}
          onChange={(e) => {
            const [newSortBy, newSortOrder] = e.target.value.split('-') as [typeof sortBy, typeof sortOrder];
            setSortBy(newSortBy);
            setSortOrder(newSortOrder);
          }}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-iame-blue"
        >
          <option value="date-desc">Más reciente</option>
          <option value="date-asc">Más antiguo</option>
          <option value="name-asc">Nombre A-Z</option>
          <option value="name-desc">Nombre Z-A</option>
          <option value="size-asc">Tamaño menor</option>
          <option value="size-desc">Tamaño mayor</option>
        </select>

        <div className="flex border border-gray-300 rounded-md">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-iame-blue text-white' : 'text-gray-600'}`}
          >
            ⊞
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-2 ${viewMode === 'list' ? 'bg-iame-blue text-white' : 'text-gray-600'}`}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Selection Info */}
      {allowMultiple && selectedItems.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <p className="text-sm text-blue-800">
            {selectedItems.length} archivo{selectedItems.length !== 1 ? 's' : ''} seleccionado{selectedItems.length !== 1 ? 's' : ''}
            {maxSelection > 1 && ` (máximo ${maxSelection})`}
          </p>
        </div>
      )}

      {/* Media Grid/List */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No se encontraron archivos
        </div>
      ) : (
        <div className={
          viewMode === 'grid' 
            ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4'
            : 'space-y-2'
        }>
          {filteredAndSortedItems.map((item) => {
            const isSelected = selectedItems.find(selected => selected.id === item.id);
            
            if (viewMode === 'list') {
              return (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    isSelected ? 'border-iame-blue bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex-shrink-0 mr-3">
                    {item.type === 'image' ? (
                      <ResponsiveImage
                        src={item.url}
                        alt={item.name}
                        width={40}
                        height={40}
                        className="w-10 h-10 rounded"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-lg">
                        {getFileTypeIcon(item.type)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(item.size)} • {item.uploadDate.toLocaleDateString()}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="flex-shrink-0 ml-2">
                      <div className="w-5 h-5 bg-iame-blue rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`relative group cursor-pointer border-2 rounded-lg overflow-hidden transition-all ${
                  isSelected ? 'border-iame-blue' : 'border-transparent hover:border-gray-300'
                }`}
              >
                {item.type === 'image' ? (
                  <ResponsiveImage
                    src={item.url}
                    alt={item.name}
                    className="w-full h-24 object-cover"
                  />
                ) : (
                  <div className="w-full h-24 bg-gray-100 flex items-center justify-center text-2xl">
                    {getFileTypeIcon(item.type)}
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all" />
                
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-iame-blue rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
                
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs truncate">{item.name}</p>
                  <p className="text-xs text-gray-300">{formatFileSize(item.size)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Subir Archivos"
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Subir Imágenes</h4>
            <ImageUploader
              onUpload={handleUploadComplete}
              multiple={true}
              preset={preset}
              maxFiles={maxSelection}
            />
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Subir Documentos</h4>
            <FileUploader
              onUpload={handleUploadComplete}
              accept=".pdf,.doc,.docx"
              fileType="Document"
              maxSize={25}
            />
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Subir Modelos 3D</h4>
            <FileUploader
              onUpload={handleUploadComplete}
              accept=".glb,.gltf,.obj,.fbx"
              fileType="3D Model"
              maxSize={100}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}