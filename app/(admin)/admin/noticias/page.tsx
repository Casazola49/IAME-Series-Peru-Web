'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { NewsArticle } from '@/lib/types';
import { useAuthenticatedApi } from '@/lib/hooks/useApi';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import NewsForm from '@/components/admin/NewsForm';

export default function NewsAdminPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const { get, post, put, delete: del } = useAuthenticatedApi();

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const response = await get('/news');
      
      if (response.success) {
        setArticles((response.data as NewsArticle[]) || []);
      }
    } catch (error) {
      console.error('Error loading articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateArticle = async (articleData: Omit<NewsArticle, 'id'>) => {
    try {
      const response = await post('/admin/news', articleData);

      if (response.success) {
        await loadArticles();
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error('Error creating article:', error);
    }
  };

  const handleUpdateArticle = async (articleData: NewsArticle | Omit<NewsArticle, 'id'>) => {
    try {
      const response = await put(`/admin/news/${(articleData as NewsArticle).id}`, articleData);

      if (response.success) {
        await loadArticles();
        setEditingArticle(null);
      }
    } catch (error) {
      console.error('Error updating article:', error);
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este artículo?')) {
      return;
    }

    try {
      const response = await del(`/admin/news/${articleId}`);

      if (response.success) {
        await loadArticles();
      }
    } catch (error) {
      console.error('Error deleting article:', error);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const truncateContent = (content: string, maxLength: number = 150) => {
    const textContent = content.replace(/<[^>]*>/g, '');
    return textContent.length > maxLength 
      ? textContent.substring(0, maxLength) + '...'
      : textContent;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-iame-blue"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Noticias</h1>
          <p className="text-gray-600">Administra artículos y noticias</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-iame-red hover:bg-red-700"
        >
          Crear Artículo
        </Button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {articles.length === 0 ? (
            <li className="px-6 py-8 text-center text-gray-500">
              No hay artículos registrados
            </li>
          ) : (
            articles.map((article) => (
              <li key={article.id} className="px-6 py-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <h3 className="text-lg font-medium text-gray-900">
                        {article.title}
                      </h3>
                      <span className={`ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        article.published 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {article.published ? 'Publicado' : 'Borrador'}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-600">
                      <p>Por {article.author} • {formatDate(article.publishDate)}</p>
                      <p className="mt-1">{truncateContent(article.content)}</p>
                      {article.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {article.tags.map((tag, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingArticle(article)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteArticle(article.id)}
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Create Article Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nuevo Artículo"
        size="xl"
      >
        <NewsForm
          onSubmit={handleCreateArticle}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Article Modal */}
      <Modal
        isOpen={!!editingArticle}
        onClose={() => setEditingArticle(null)}
        title="Editar Artículo"
        size="xl"
      >
        {editingArticle && (
          <NewsForm
            article={editingArticle}
            onSubmit={handleUpdateArticle}
            onCancel={() => setEditingArticle(null)}
          />
        )}
      </Modal>
    </div>
  );
}