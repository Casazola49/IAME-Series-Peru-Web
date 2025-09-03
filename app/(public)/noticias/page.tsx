'use client';

import React, { useState, useEffect } from 'react';
import { NewsArticle } from '@/lib/types';
import NewsCard from '@/components/cards/NewsCard';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { Search, Filter, User } from 'lucide-react';

const ITEMS_PER_PAGE = 9;

interface NewsFilters {
  search: string;
  tag: string;
  author: string;
}

const NewsPage: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [filteredNews, setFilteredNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<NewsFilters>({
    search: '',
    tag: '',
    author: ''
  });
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [availableAuthors, setAvailableAuthors] = useState<string[]>([]);

  // Fetch news data
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/news');
        
        if (!response.ok) {
          throw new Error('Error al cargar las noticias');
        }

        const data = await response.json();
        setNews(data.data || []);
        
        // Extract unique tags and authors
        const allTags = new Set<string>();
        const allAuthors = new Set<string>();
        
        data.data?.forEach((article: NewsArticle) => {
          article.tags?.forEach(tag => allTags.add(tag));
          allAuthors.add(article.author);
        });
        
        setAvailableTags(Array.from(allTags).sort());
        setAvailableAuthors(Array.from(allAuthors).sort());
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...news];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchLower) ||
        article.content.toLowerCase().includes(searchLower)
      );
    }

    // Tag filter
    if (filters.tag) {
      filtered = filtered.filter(article =>
        article.tags?.includes(filters.tag)
      );
    }

    // Author filter
    if (filters.author) {
      filtered = filtered.filter(article =>
        article.author === filters.author
      );
    }

    setFilteredNews(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [news, filters]);

  const totalPages = Math.ceil(filteredNews.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentNews = filteredNews.slice(startIndex, endIndex);

  const handleFilterChange = (key: keyof NewsFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', tag: '', author: '' });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-200 rounded-lg h-96"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Intentar de nuevo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Noticias</h1>
          <p className="text-lg text-gray-600">
            Mantente al día con las últimas noticias del karting peruano
          </p>
        </div>

        {/* Filters */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </h3>
            {(filters.search || filters.tag || filters.author) && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Limpiar filtros
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Buscar noticias..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Tag Filter */}
            <div className="relative">
              <select
                value={filters.tag}
                onChange={(e) => handleFilterChange('tag', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todas las categorías</option>
                {availableTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>

            {/* Author Filter */}
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={filters.author}
                onChange={(e) => handleFilterChange('author', e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos los autores</option>
                {availableAuthors.map(author => (
                  <option key={author} value={author}>{author}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.search || filters.tag || filters.author) && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm text-gray-600">Filtros activos:</span>
              {filters.search && (
                <Badge variant="primary" className="flex items-center gap-1">
                  Búsqueda: &quot;{filters.search}&quot;
                  <button
                    onClick={() => handleFilterChange('search', '')}
                    className="ml-1 hover:bg-blue-700 rounded-full p-0.5"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.tag && (
                <Badge variant="primary" className="flex items-center gap-1">
                  Categoría: {filters.tag}
                  <button
                    onClick={() => handleFilterChange('tag', '')}
                    className="ml-1 hover:bg-blue-700 rounded-full p-0.5"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.author && (
                <Badge variant="primary" className="flex items-center gap-1">
                  Autor: {filters.author}
                  <button
                    onClick={() => handleFilterChange('author', '')}
                    className="ml-1 hover:bg-blue-700 rounded-full p-0.5"
                  >
                    ×
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            {filteredNews.length === 0 
              ? 'No se encontraron noticias'
              : `Mostrando ${startIndex + 1}-${Math.min(endIndex, filteredNews.length)} de ${filteredNews.length} noticias`
            }
          </p>
        </div>

        {/* News Grid */}
        {currentNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {currentNews.map((article) => (
              <NewsCard
                key={article.id}
                id={article.slug}
                title={article.title}
                excerpt={article.content.substring(0, 150) + '...'}
                image={article.mainImage}
                author={article.author}
                publishedAt={formatDate(article.publishDate)}
                category={article.tags?.[0] || 'General'}
                tags={article.tags}
                featured={false}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📰</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No se encontraron noticias
            </h3>
            <p className="text-gray-600 mb-4">
              Intenta ajustar los filtros o buscar con otros términos
            </p>
            <Button onClick={clearFilters}>
              Limpiar filtros
            </Button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </Button>
            
            <div className="flex space-x-1">
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                const isCurrentPage = page === currentPage;
                
                // Show first page, last page, current page, and pages around current
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <Button
                      key={page}
                      variant={isCurrentPage ? "primary" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  );
                } else if (
                  page === currentPage - 2 ||
                  page === currentPage + 2
                ) {
                  return <span key={page} className="px-2">...</span>;
                }
                return null;
              })}
            </div>

            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Siguiente
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsPage;