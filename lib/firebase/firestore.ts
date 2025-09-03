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
  DocumentData,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './config';
import {
  Event,
  NewsArticle,
  Product,
  Pilot,
  Team,
  Track,
  EventResult,
} from '../types';

// Collection names
export const COLLECTIONS = {
  EVENTS: 'events',
  NEWS: 'news',
  PRODUCTS: 'products',
  PILOTS: 'pilots',
  TEAMS: 'teams',
  TRACKS: 'tracks',
} as const;

// Helper function to convert Firestore timestamps to Date objects
const convertTimestamps = (data: DocumentData): DocumentData => {
  const converted = { ...data };
  
  // Convert Timestamp fields to Date objects
  if (converted.date && converted.date.toDate) {
    converted.date = converted.date.toDate();
  }
  if (converted.publishDate && converted.publishDate.toDate) {
    converted.publishDate = converted.publishDate.toDate();
  }
  if (converted.createdAt && converted.createdAt.toDate) {
    converted.createdAt = converted.createdAt.toDate();
  }
  if (converted.updatedAt && converted.updatedAt.toDate) {
    converted.updatedAt = converted.updatedAt.toDate();
  }
  if (converted.lapRecord?.date && converted.lapRecord.date.toDate) {
    converted.lapRecord.date = converted.lapRecord.date.toDate();
  }
  
  return converted;
};

// Helper function to convert Date objects to Firestore timestamps
const convertToTimestamps = (data: DocumentData): DocumentData => {
  const converted = { ...data };
  
  // Convert Date fields to Timestamp objects
  if (converted.date instanceof Date) {
    converted.date = Timestamp.fromDate(converted.date);
  }
  if (converted.publishDate instanceof Date) {
    converted.publishDate = Timestamp.fromDate(converted.publishDate);
  }
  if (converted.createdAt instanceof Date) {
    converted.createdAt = Timestamp.fromDate(converted.createdAt);
  }
  if (converted.updatedAt instanceof Date) {
    converted.updatedAt = Timestamp.fromDate(converted.updatedAt);
  }
  if (converted.lapRecord?.date instanceof Date) {
    converted.lapRecord.date = Timestamp.fromDate(converted.lapRecord.date);
  }
  
  return converted;
};

// Generic CRUD operations
export class FirestoreService<T extends { id: string }> {
  constructor(private collectionName: string) {}

  async getAll(constraints: QueryConstraint[] = []): Promise<T[]> {
    try {
      const collectionRef = collection(db, this.collectionName);
      const q = constraints.length > 0 ? query(collectionRef, ...constraints) : collectionRef;
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
      })) as T[];
    } catch (error) {
      console.error(`Error getting ${this.collectionName}:`, error);
      throw new Error(`Failed to fetch ${this.collectionName}`);
    }
  }

  async getById(id: string): Promise<T | null> {
    try {
      const docRef = doc(db, this.collectionName, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...convertTimestamps(docSnap.data()),
        } as T;
      }
      
      return null;
    } catch (error) {
      console.error(`Error getting ${this.collectionName} by ID:`, error);
      throw new Error(`Failed to fetch ${this.collectionName} with ID: ${id}`);
    }
  }

  async create(data: Omit<T, 'id'>): Promise<string> {
    try {
      const now = new Date();
      const dataWithTimestamps = {
        ...data,
        createdAt: now,
        updatedAt: now,
      };
      
      const collectionRef = collection(db, this.collectionName);
      const docRef = await addDoc(collectionRef, convertToTimestamps(dataWithTimestamps));
      
      return docRef.id;
    } catch (error) {
      console.error(`Error creating ${this.collectionName}:`, error);
      throw new Error(`Failed to create ${this.collectionName}`);
    }
  }

  async update(id: string, data: Partial<Omit<T, 'id'>>): Promise<void> {
    try {
      const dataWithTimestamp = {
        ...data,
        updatedAt: new Date(),
      };
      
      const docRef = doc(db, this.collectionName, id);
      await updateDoc(docRef, convertToTimestamps(dataWithTimestamp));
    } catch (error) {
      console.error(`Error updating ${this.collectionName}:`, error);
      throw new Error(`Failed to update ${this.collectionName} with ID: ${id}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const docRef = doc(db, this.collectionName, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error(`Error deleting ${this.collectionName}:`, error);
      throw new Error(`Failed to delete ${this.collectionName} with ID: ${id}`);
    }
  }
}