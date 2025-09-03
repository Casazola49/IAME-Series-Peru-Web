import { z } from 'zod';
import { Event, NewsArticle, Product, Pilot, Team, Track } from '../types';

// Validation schemas using Zod
export const eventSchema = z.object({
  name: z.string().min(1, 'Event name is required'),
  date: z.date(),
  trackId: z.string().min(1, 'Track ID is required'),
  status: z.enum(['past', 'future', 'confirmed', 'tbc']),
  colorHex: z.string().optional(),
  description: z.string().optional(),
  images: z.array(z.string()).optional(),
  results: z.array(z.object({
    position: z.number().min(1),
    pilotId: z.string().min(1),
    teamId: z.string().min(1),
    time: z.string().optional(),
    points: z.number().min(0),
  })).optional(),
});

export const newsSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  mainImage: z.string().min(1, 'Main image is required'),
  content: z.string().min(1, 'Content is required'),
  gallery: z.array(z.string()).optional(),
  publishDate: z.date(),
  author: z.string().min(1, 'Author is required'),
  tags: z.array(z.string()),
  published: z.boolean().default(false),
});

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().min(0, 'Price must be positive'),
  images: z.array(z.string()).min(1, 'At least one image is required'),
  featured: z.boolean().default(false),
  category: z.string().min(1, 'Category is required'),
  order: z.number().optional(),
  model3dUrl: z.string().optional(),
  specifications: z.array(z.object({
    name: z.string().min(1),
    value: z.string().min(1),
    unit: z.string().optional(),
  })).optional(),
  parts: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    images: z.array(z.string()),
    position: z.tuple([z.number(), z.number(), z.number()]),
    meshName: z.string().min(1),
  })).optional(),
});

export const pilotSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  number: z.number().min(1, 'Pilot number is required'),
  photo: z.string().min(1, 'Photo is required'),
  teamId: z.string().min(1, 'Team ID is required'),
  status: z.enum(['active', 'inactive']).default('active'),
  biography: z.string().optional(),
  achievements: z.array(z.string()).optional(),
  socialMedia: z.object({
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
    facebook: z.string().optional(),
    twitter: z.string().optional(),
    youtube: z.string().optional(),
  }).optional(),
});

export const teamSchema = z.object({
  name: z.string().min(1, 'Team name is required'),
  logo: z.string().min(1, 'Logo is required'),
  origin: z.string().min(1, 'Origin is required'),
  colorHex: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color hex format'),
  status: z.enum(['active', 'inactive']).default('active'),
  description: z.string().optional(),
  pilots: z.array(z.string()).optional(),
  website: z.string().url().optional(),
});

export const trackSchema = z.object({
  name: z.string().min(1, 'Track name is required'),
  location: z.string().min(1, 'Location is required'),
  layoutImage: z.string().min(1, 'Layout image is required'),
  model3dUrl: z.string().min(1, '3D model URL is required'),
  length: z.number().min(0, 'Length must be positive'),
  turns: z.number().min(0, 'Number of turns must be positive'),
  description: z.string().optional(),
  gallery: z.array(z.string()).optional(),
  lapRecord: z.object({
    time: z.string().min(1),
    pilotId: z.string().min(1),
    date: z.date(),
  }).optional(),
});

// Validation functions
export const validateEvent = (data: unknown) => eventSchema.parse(data);
export const validateNews = (data: unknown) => newsSchema.parse(data);
export const validateProduct = (data: unknown) => productSchema.parse(data);
export const validatePilot = (data: unknown) => pilotSchema.parse(data);
export const validateTeam = (data: unknown) => teamSchema.parse(data);
export const validateTrack = (data: unknown) => trackSchema.parse(data);

// Partial validation for updates
export const validateEventUpdate = (data: unknown) => eventSchema.partial().parse(data);
export const validateNewsUpdate = (data: unknown) => newsSchema.partial().parse(data);
export const validateProductUpdate = (data: unknown) => productSchema.partial().parse(data);
export const validatePilotUpdate = (data: unknown) => pilotSchema.partial().parse(data);
export const validateTeamUpdate = (data: unknown) => teamSchema.partial().parse(data);
export const validateTrackUpdate = (data: unknown) => trackSchema.partial().parse(data);

// Basic validation functions
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  return phoneRegex.test(cleanPhone) && cleanPhone.length >= 7;
};

export const validateRequired = (value: any): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};

// Data validation functions
export const validateEventData = (data: any): boolean => {
  try {
    eventSchema.parse(data);
    return true;
  } catch {
    return false;
  }
};

export const validateNewsData = (data: any): boolean => {
  try {
    newsSchema.parse(data);
    return true;
  } catch {
    return false;
  }
};

export const validateProductData = (data: any): boolean => {
  try {
    productSchema.parse(data);
    return true;
  } catch {
    return false;
  }
};

export const validatePilotData = (data: any): boolean => {
  try {
    pilotSchema.parse(data);
    return true;
  } catch {
    return false;
  }
};

export const validateTeamData = (data: any): boolean => {
  try {
    teamSchema.parse(data);
    return true;
  } catch {
    return false;
  }
};

export const validateTrackData = (data: any): boolean => {
  try {
    trackSchema.parse(data);
    return true;
  } catch {
    return false;
  }
};