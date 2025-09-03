'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Edit, Trash2, Eye } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EnhancedMediaGallery } from '@/components/ui/EnhancedMediaGallery';
import { GalleryItemForm } from '@/components/admin/GalleryItemForm';
import { useAuthenticatedApi } from '@/lib/hooks/useApi';

interface MediaItem {
  id: string;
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

interface GalleryFilters {
  type: 'all' | 'image' | 'video';
  event: string;
  tag: string;
}

export default function GalleryAdminClient() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<GalleryFilters>({
    type: 'all',
    event: '',
    tag: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const { get, post, put, delete: deleteRequest } = useAuthenticatedApi();

  // Load gallery items
  const loadItems = async () => {
    setLoading(true);
    try {
      const response = await get('/gallery');
      if (response.success) {
        const itemsWithDates = (response.data as any[]).map((item: any) => ({
          ...item,
          date: new Date(item.date)
        }));
        setItems(itemsWithDates);
        setFilteredItems(itemsWithDates);
      }
    } catch (error) {
      console.error('Error loading gallery items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  // Filter items based on search and filters
  useEffect(() => {
    let filtered = items;

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchLower) ||
        item.description?.toLowerCase().includes(searchLower) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
        item.eventName?.toLowerCase().includes(searchLower)
      );
    }

    // Type filter
    if (filters.type !== 'all') {
      filtered = filtered.filter(item => item.type === filters.type);
    }

    // Event filter
    if (filters.event) {
      filtered = filtered.filter(item => item.eventId === filters.event);
    }

    // Tag filter
    if (filters.tag) {
      filtered = filtered.filter(item => item.tags.includes(filters.tag));
    }

    setFilteredItems(filtered);
  }, [items, searchTerm, filters]);

  // Get unique values for filters
  const uniqueEvents = Array.from(
    new Map(
      items
        .filter(item => item.eventId && item.eventName)
        .map(item => [item.eventId!, item.eventName!])
    ).entries()
  ).map(([id, name]) => ({ id, name }));

  const uniqueTags = Array.from(
    new Set(items.flatMap(item => item.tags))
  ).sort();

  const handleCreateItem = () => {
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEditItem = (item: MediaItem) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este elemento?')) {
      return;
    }

    try {
      await deleteRequest(`/admin/gallery/${id}`);
      await loadItems();
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Error al eliminar el elemento');
    }
  };

  const handleFormSubmit = async (data: Partial<MediaItem>) => {
    try {
      if (editingItem) {
        await put(`/admin/gallery/${editingItem.id}`, data);
      } else {
        await post('/admin/gallery', data);
      }
      
      setShowForm(false);
      setEditingItem(null);
      await loadItems();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Error al guardar el elemento');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) return;
    
    if (!confirm(`¿Estás seguro de que quieres eliminar ${selectedItems.size} elementos?`)) {
      return;
    }

    try {
      await Promise.all(
        Array.from(selectedItems).map(id =>
          deleteRequest(`/admin/gallery/${id}`)
        )
      );
      setSelectedItems(new Set());
      await loadItems();
    } catch (error) {
      console.error('Error deleting items:', error);
      alert('Error al eliminar los elementos');
    }
  };

  const toggleItemSelection = (id: string) => {
    const newSelection = new Set(selectedItems);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedItems(newSelection);
  };

  const selectAllItems = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredItems.map(item => item.id)));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Gestión de Galería
          </h1>
          <p className="text-gray-600">
            Administra fotos y videos de la galería de medios
          </p>
        </div>
        
        <Button onClick={handleCreateItem} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Agregar Elemento
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Buscar elementos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {selectedItems.size > 0 && (
              <Button
                variant="outline"
                onClick={handleBulkDelete}
                className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar ({selectedItems.size})
              </Button>
            )}
            
            <Button
              variant={showFilters ? 'primary' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Filtros
            </Button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t pt-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select
                value={filters.type}
                onChange={(value) => setFilters(prev => ({ ...prev, type: value as any }))}
                options={[
                  { value: 'all', label: 'Todos los tipos' },
                  { value: 'image', label: 'Solo imágenes' },
                  { value: 'video', label: 'Solo videos' }
                ]}
              />

              <Select
                value={filters.event}
                onChange={(value) => setFilters(prev => ({ ...prev, event: value }))}
                options={[
                  { value: '', label: 'Todos los eventos' },
                  ...uniqueEvents.map(event => ({
                    value: event.id,
                    label: event.name
                  }))
                ]}
              />

              <Select
                value={filters.tag}
                onChange={(value) => setFilters(prev => ({ ...prev, tag: value }))}
                options={[
                  { value: '', label: 'Todas las etiquetas' },
                  ...uniqueTags.map(tag => ({
                    value: tag,
                    label: tag
                  }))
                ]}
              />
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ type: 'all', event: '', tag: '' });
                  setSearchTerm('');
                }}
              >
                Limpiar filtros
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Bulk Actions */}
      {filteredItems.length > 0 && (
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
              onChange={selectAllItems}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-600">
              {selectedItems.size > 0 
                ? `${selectedItems.size} de ${filteredItems.length} seleccionados`
                : `${filteredItems.length} elementos`
              }
            </span>
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 text-lg">
            No se encontraron elementos que coincidan con tu búsqueda.
          </p>
          <Button
            onClick={handleCreateItem}
            className="mt-4 flex items-center gap-2 mx-auto"
          >
            <Plus className="w-4 h-4" />
            Agregar primer elemento
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-lg border p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <div key={item.id} className="relative group">
                {/* Selection Checkbox */}
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedItems.has(item.id)}
                    onChange={() => toggleItemSelection(item.id)}
                    className="rounded border-gray-300 bg-white shadow-sm"
                  />
                </div>

                {/* Action Buttons */}
                <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`/galeria`, '_blank')}
                    className="bg-white bg-opacity-90 hover:bg-opacity-100 p-1"
                    title="Ver en galería pública"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditItem(item)}
                    className="bg-white bg-opacity-90 hover:bg-opacity-100 p-1"
                    title="Editar"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteItem(item.id)}
                    className="bg-white bg-opacity-90 hover:bg-opacity-100 p-1 text-red-600 hover:text-red-700"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Media Item */}
                <EnhancedMediaGallery
                  items={[item]}
                  viewMode="grid"
                  className="pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <Modal
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
          title={editingItem ? 'Editar Elemento' : 'Agregar Elemento'}
          size="lg"
        >
          <GalleryItemForm
            item={editingItem}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}