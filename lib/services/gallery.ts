import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export interface GalleryItem {
  id?: string;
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
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GalleryFilters {
  type?: 'all' | 'image' | 'video';
  eventId?: string;
  tag?: string;
  dateRange?: 'all' | 'recent' | 'thisYear' | 'lastYear';
  limit?: number;
}

const COLLECTION_NAME = 'gallery';

export class GalleryService {
  // Get all gallery items with optional filters
  static async getItems(filters: GalleryFilters = {}): Promise<GalleryItem[]> {
    try {
      let galleryQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('date', 'desc')
      );

      // Apply type filter
      if (filters.type && filters.type !== 'all') {
        galleryQuery = query(
          collection(db, COLLECTION_NAME),
          where('type', '==', filters.type),
          orderBy('date', 'desc')
        );
      }

      // Apply event filter
      if (filters.eventId) {
        galleryQuery = query(
          collection(db, COLLECTION_NAME),
          where('eventId', '==', filters.eventId),
          orderBy('date', 'desc')
        );
      }

      // Apply limit
      if (filters.limit) {
        galleryQuery = query(galleryQuery, limit(filters.limit));
      }

      const snapshot = await getDocs(galleryQuery);
      let items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate?.() || new Date(doc.data().date),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date()
      })) as GalleryItem[];

      // Apply tag filter (client-side since Firestore doesn't support array-contains with other filters)
      if (filters.tag) {
        items = items.filter(item => 
          item.tags && item.tags.includes(filters.tag!)
        );
      }

      // Apply date range filter (client-side)
      if (filters.dateRange && filters.dateRange !== 'all') {
        const now = new Date();
        items = items.filter(item => {
          const itemDate = new Date(item.date);
          
          switch (filters.dateRange) {
            case 'recent':
              const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
              return itemDate >= thirtyDaysAgo;
            case 'thisYear':
              return itemDate.getFullYear() === now.getFullYear();
            case 'lastYear':
              return itemDate.getFullYear() === now.getFullYear() - 1;
            default:
              return true;
          }
        });
      }

      return items;
    } catch (error) {
      console.error('Error fetching gallery items:', error);
      throw new Error('Error al obtener elementos de la galería');
    }
  }

  // Get a single gallery item by ID
  static async getItem(id: string): Promise<GalleryItem | null> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          date: data.date?.toDate?.() || new Date(data.date),
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date()
        } as GalleryItem;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching gallery item:', error);
      throw new Error('Error al obtener elemento de la galería');
    }
  }

  // Create a new gallery item
  static async createItem(item: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const now = Timestamp.now();
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...item,
        date: Timestamp.fromDate(item.date),
        createdAt: now,
        updatedAt: now
      });
      
      return docRef.id;
    } catch (error) {
      console.error('Error creating gallery item:', error);
      throw new Error('Error al crear elemento de la galería');
    }
  }

  // Update an existing gallery item
  static async updateItem(id: string, updates: Partial<Omit<GalleryItem, 'id' | 'createdAt'>>): Promise<void> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now()
      };

      // Convert date to Timestamp if provided
      if (updates.date) {
        updateData.date = Timestamp.fromDate(updates.date);
      }

      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Error updating gallery item:', error);
      throw new Error('Error al actualizar elemento de la galería');
    }
  }

  // Delete a gallery item
  static async deleteItem(id: string): Promise<void> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting gallery item:', error);
      throw new Error('Error al eliminar elemento de la galería');
    }
  }

  // Get unique tags from all gallery items
  static async getTags(): Promise<string[]> {
    try {
      const snapshot = await getDocs(collection(db, COLLECTION_NAME));
      const allTags = new Set<string>();
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.tags && Array.isArray(data.tags)) {
          data.tags.forEach((tag: string) => allTags.add(tag));
        }
      });
      
      return Array.from(allTags).sort();
    } catch (error) {
      console.error('Error fetching gallery tags:', error);
      throw new Error('Error al obtener etiquetas de la galería');
    }
  }

  // Get unique events from gallery items
  static async getEvents(): Promise<Array<{ id: string; name: string }>> {
    try {
      const snapshot = await getDocs(
        query(
          collection(db, COLLECTION_NAME),
          where('eventId', '!=', null)
        )
      );
      
      const eventsMap = new Map<string, string>();
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.eventId && data.eventName) {
          eventsMap.set(data.eventId, data.eventName);
        }
      });
      
      return Array.from(eventsMap.entries()).map(([id, name]) => ({ id, name }));
    } catch (error) {
      console.error('Error fetching gallery events:', error);
      throw new Error('Error al obtener eventos de la galería');
    }
  }

  // Search gallery items
  static async searchItems(searchTerm: string, filters: GalleryFilters = {}): Promise<GalleryItem[]> {
    try {
      // Get all items first (Firestore doesn't support full-text search)
      const items = await this.getItems(filters);
      
      if (!searchTerm.trim()) {
        return items;
      }
      
      const searchLower = searchTerm.toLowerCase();
      
      return items.filter(item => {
        return (
          item.title.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower) ||
          item.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
          item.eventName?.toLowerCase().includes(searchLower)
        );
      });
    } catch (error) {
      console.error('Error searching gallery items:', error);
      throw new Error('Error al buscar elementos de la galería');
    }
  }
}