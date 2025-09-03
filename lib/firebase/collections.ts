import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp,
  WhereFilterOp
} from 'firebase/firestore';
import { db } from './config';
import type { 
  Event, 
  NewsArticle, 
  Product, 
  Pilot, 
  Team, 
  Track 
} from '@/lib/types';

// Collection names
export const COLLECTIONS = {
  EVENTS: 'events',
  NEWS: 'news',
  PRODUCTS: 'products',
  PILOTS: 'pilots',
  TEAMS: 'teams',
  TRACKS: 'tracks',
} as const;

// Generic CRUD operations
export class FirebaseService<T> {
  constructor(private collectionName: string) {}

  async getAll(): Promise<T[]> {
    try {
      const querySnapshot = await getDocs(collection(db, this.collectionName));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[];
    } catch (error) {
      console.error(`Error fetching ${this.collectionName}:`, error);
      throw error;
    }
  }

  async getById(id: string): Promise<T | null> {
    try {
      const docRef = doc(db, this.collectionName, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data()
        } as T;
      }
      return null;
    } catch (error) {
      console.error(`Error fetching ${this.collectionName} by ID:`, error);
      throw error;
    }
  }

  async create(data: Omit<T, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.collectionName), {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error(`Error creating ${this.collectionName}:`, error);
      throw error;
    }
  }

  async update(id: string, data: Partial<T>): Promise<void> {
    try {
      const docRef = doc(db, this.collectionName, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error(`Error updating ${this.collectionName}:`, error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const docRef = doc(db, this.collectionName, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error(`Error deleting ${this.collectionName}:`, error);
      throw error;
    }
  }

  async getWhere(field: string, operator: WhereFilterOp, value: unknown): Promise<T[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where(field, operator, value)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[];
    } catch (error) {
      console.error(`Error querying ${this.collectionName}:`, error);
      throw error;
    }
  }
}

// Service instances
export const eventsService = new FirebaseService<Event>(COLLECTIONS.EVENTS);
export const newsService = new FirebaseService<NewsArticle>(COLLECTIONS.NEWS);
export const productsService = new FirebaseService<Product>(COLLECTIONS.PRODUCTS);
export const pilotsService = new FirebaseService<Pilot>(COLLECTIONS.PILOTS);
export const teamsService = new FirebaseService<Team>(COLLECTIONS.TEAMS);
export const tracksService = new FirebaseService<Track>(COLLECTIONS.TRACKS);

// Specialized queries
export const getUpcomingEvents = async (): Promise<Event[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.EVENTS),
      where('status', 'in', ['future', 'confirmed', 'tbc']),
      orderBy('date', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Event[];
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    throw error;
  }
};

export const getPastEvents = async (): Promise<Event[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.EVENTS),
      where('status', '==', 'past'),
      orderBy('date', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Event[];
  } catch (error) {
    console.error('Error fetching past events:', error);
    throw error;
  }
};

export const getPublishedNews = async (limitCount?: number): Promise<NewsArticle[]> => {
  try {
    let q = query(
      collection(db, COLLECTIONS.NEWS),
      where('published', '==', true),
      orderBy('publishDate', 'desc')
    );
    
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as NewsArticle[];
  } catch (error) {
    console.error('Error fetching published news:', error);
    throw error;
  }
};

export const getFeaturedProducts = async (): Promise<Product[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.PRODUCTS),
      where('featured', '==', true),
      orderBy('order', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Product[];
  } catch (error) {
    console.error('Error fetching featured products:', error);
    throw error;
  }
};

export const getActivePilots = async (): Promise<Pilot[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.PILOTS),
      where('status', '==', 'active'),
      orderBy('number', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Pilot[];
  } catch (error) {
    console.error('Error fetching active pilots:', error);
    throw error;
  }
};

export const getActiveTeams = async (): Promise<Team[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.TEAMS),
      where('status', '==', 'active'),
      orderBy('name', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Team[];
  } catch (error) {
    console.error('Error fetching active teams:', error);
    throw error;
  }
};