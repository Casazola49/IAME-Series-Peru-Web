// Core Data Models for IAME Series Perú

// Events
export interface Event {
  id: string;
  name: string;
  date: Date;
  trackId: string;
  status: 'past' | 'future' | 'confirmed' | 'tbc';
  colorHex?: string;
  results?: EventResult[];
  description?: string;
  images?: string[];
}

export interface EventResult {
  position: number;
  pilotId: string;
  teamId: string;
  time?: string;
  points: number;
}

// News
export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  mainImage: string;
  content: string;
  gallery?: string[];
  publishDate: Date;
  author: string;
  tags: string[];
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Products
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  featured: boolean;
  category: string;
  order?: number;
  specifications?: ProductSpec[];
  model3dUrl?: string;
  parts?: KartPart[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductSpec {
  name: string;
  value: string;
  unit?: string;
}

export interface KartPart {
  id: string;
  name: string;
  description: string;
  images: string[];
  position: [number, number, number];
  meshName: string;
}

// Pilots
export interface Pilot {
  id: string;
  fullName: string;
  number: number;
  photo: string;
  teamId: string;
  status: 'active' | 'inactive';
  biography?: string;
  achievements?: string[];
  socialMedia?: SocialLinks;
}

// Teams
export interface Team {
  id: string;
  name: string;
  logo: string;
  origin: string;
  colorHex: string;
  status: 'active' | 'inactive';
  description?: string;
  pilots?: string[];
  website?: string;
}

// Tracks
export interface Track {
  id: string;
  name: string;
  location: string;
  layoutImage: string;
  model3dUrl: string;
  length: number;
  turns: number;
  description?: string;
  gallery?: string[];
  lapRecord?: LapRecord;
}

export interface LapRecord {
  time: string;
  pilotId: string;
  date: Date;
}

// Social Media Links
export interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  twitter?: string;
  youtube?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Form Types
export interface FormError {
  field: string;
  message: string;
}

// Animation Types
export interface PathPoint {
  x: number;
  y: number;
  rotation?: number;
}

export interface ScrollSection {
  id: string;
  content: React.ReactNode;
  triggerPoint: number;
  animationType: 'slideLeft' | 'slideRight' | 'fadeIn';
}

// Component Props Types
export interface ScrollKartAnimationProps {
  kartModel: '2d' | '3d';
  trackPath: PathPoint[];
  sections: ScrollSection[];
}

export interface Interactive3DKartProps {
  modelUrl: string;
  parts: KartPart[];
  onPartClick: (part: KartPart) => void;
  highlightedPart?: string;
}

export interface ContentEditorProps<T> {
  data?: T;
  schema: FormSchema<T>;
  onSave: (data: T) => Promise<void>;
  onCancel: () => void;
}

export interface FormSchema<T> {
  fields: FormField[];
  validation: (data: T) => FormError[];
}

export interface FormField {
  name: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'file' | 'richtext';
  label: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  accept?: string; // for file inputs
}