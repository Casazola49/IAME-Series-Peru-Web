import { orderBy, where, limit, QueryConstraint } from 'firebase/firestore';
import { FirestoreService, COLLECTIONS } from '../firestore';
import { NewsArticle } from '../../types';

class NewsService extends FirestoreService<NewsArticle> {
  constructor() {
    super(COLLECTIONS.NEWS);
  }

  // Get all published news articles
  async getPublishedNews(): Promise<NewsArticle[]> {
    return this.getAll([
      where('published', '==', true),
      orderBy('publishDate', 'desc')
    ]);
  }

  // Get news article by slug
  async getBySlug(slug: string): Promise<NewsArticle | null> {
    const articles = await this.getAll([
      where('slug', '==', slug),
      where('published', '==', true),
      limit(1)
    ]);
    
    return articles.length > 0 ? articles[0] : null;
  }

  // Get recent news (limited number)
  async getRecentNews(limitCount: number = 5): Promise<NewsArticle[]> {
    return this.getAll([
      where('published', '==', true),
      orderBy('publishDate', 'desc'),
      limit(limitCount)
    ]);
  }

  // Get news by tag
  async getNewsByTag(tag: string): Promise<NewsArticle[]> {
    return this.getAll([
      where('tags', 'array-contains', tag),
      where('published', '==', true),
      orderBy('publishDate', 'desc')
    ]);
  }

  // Get news by author
  async getNewsByAuthor(author: string): Promise<NewsArticle[]> {
    return this.getAll([
      where('author', '==', author),
      where('published', '==', true),
      orderBy('publishDate', 'desc')
    ]);
  }

  // Admin: Get all news (including unpublished)
  async getAllNewsAdmin(): Promise<NewsArticle[]> {
    return this.getAll([orderBy('createdAt', 'desc')]);
  }
}

export const newsService = new NewsService();