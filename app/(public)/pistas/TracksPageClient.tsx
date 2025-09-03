'use client';

import { useState, useEffect, useCallback } from 'react';
import { Track } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import TrackCard from '@/components/cards/TrackCard';

export default function TracksPageClient() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [filteredTracks, setFilteredTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [locations, setLocations] = useState<string[]>([]);

  const fetchTracks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tracks');
      if (!response.ok) {
        throw new Error('Failed to fetch tracks');
      }
      const data = await response.json();
      setTracks(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading tracks');
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/tracks?locations=true');
      if (response.ok) {
        const data = await response.json();
        setLocations(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching locations:', err);
    }
  };

  const filterAndSortTracks = useCallback(() => {
    let filtered = [...tracks];

    // Apply search filter
    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(track =>
        track.name.toLowerCase().includes(lowerSearchTerm) ||
        track.location.toLowerCase().includes(lowerSearchTerm)
      );
    }

    // Apply location filter
    if (locationFilter !== 'all') {
      filtered = filtered.filter(track => track.location === locationFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'location':
          return a.location.localeCompare(b.location);
        case 'length':
          return b.length - a.length;
        case 'turns':
          return b.turns - a.turns;
        default:
          return 0;
      }
    });

    setFilteredTracks(filtered);
  }, [tracks, searchTerm, locationFilter, sortBy]);

  useEffect(() => {
    fetchTracks();
    fetchLocations();
  }, []);

  useEffect(() => {
    filterAndSortTracks();
  }, [filterAndSortTracks]);

  const clearFilters = () => {
    setSearchTerm('');
    setLocationFilter('all');
    setSortBy('name');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando pistas...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchTracks}>Reintentar</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Pistas de IAME Series Perú
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explora nuestros circuitos con visualización 3D, información técnica y récords de vuelta
          </p>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar pista
              </label>
              <Input
                type="text"
                placeholder="Nombre o ubicación..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ubicación
              </label>
              <Select
                value={locationFilter}
                onChange={(value) => setLocationFilter(value)}
                options={[
                  { value: 'all', label: 'Todas las ubicaciones' },
                  ...locations.map(location => ({
                    value: location,
                    label: location
                  }))
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <Select
                value={sortBy}
                onChange={(value) => setSortBy(value)}
                options={[
                  { value: 'name', label: 'Nombre' },
                  { value: 'location', label: 'Ubicación' },
                  { value: 'length', label: 'Longitud' },
                  { value: 'turns', label: 'Número de curvas' }
                ]}
              />
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={clearFilters}
                className="w-full"
              >
                Limpiar filtros
              </Button>
            </div>
          </div>
        </Card>

        {/* Results count */}
        <div className="mb-6">
          <p className="text-gray-600">
            {filteredTracks.length} pista{filteredTracks.length !== 1 ? 's' : ''} encontrada{filteredTracks.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Tracks grid */}
        {filteredTracks.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600">
              No se encontraron pistas que coincidan con los filtros seleccionados.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}