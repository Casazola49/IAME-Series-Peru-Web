# Design Document

## Overview

The IAME Series Perú website is a modern, dynamic web application built with Next.js 14 using the App Router architecture. The site emphasizes visual storytelling through advanced scroll-based animations, 3D visualizations, and interactive content management. The design follows a mobile-first approach with a focus on performance and user engagement.

### Key Design Principles

- **Visual Impact**: Scroll-driven animations create an immersive experience
- **Performance First**: Optimized loading and smooth animations across devices
- **Content-Driven**: Comprehensive CMS for easy content management
- **Brand Consistency**: IAME Series Perú color palette and visual identity
- **Accessibility**: WCAG 2.1 AA compliance for inclusive design

## Architecture

### System Architecture

```mermaid
graph TB
    A[Next.js Frontend] --> B[Firebase Auth]
    A --> C[Firestore Database]
    A --> D[Firebase Storage]
    A --> E[Cloudinary CDN]
    A --> F[Vercel Deployment]
    
    G[Admin Panel] --> B
    G --> C
    G --> D
    G --> E
    
    H[Public Pages] --> A
    I[3D Models] --> D
    J[Images] --> E
    K[PDFs] --> D
```

### Technology Stack Integration

- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Animations**: GSAP (ScrollTrigger) for scroll animations, Framer Motion for UI interactions
- **3D Rendering**: React Three Fiber with Drei helpers
- **Backend**: Firebase (Firestore, Storage, Auth)
- **Media**: Cloudinary for image optimization and delivery
- **Deployment**: Vercel with automatic deployments

### Folder Structure

```
/
├── app/
│   ├── (admin)/
│   │   └── admin/
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── eventos/
│   │       ├── noticias/
│   │       ├── productos/
│   │       ├── pilotos/
│   │       ├── equipos/
│   │       └── pistas/
│   ├── (public)/
│   │   ├── eventos/
│   │   ├── noticias/
│   │   ├── productos/
│   │   ├── pilotos-y-equipos/
│   │   ├── pistas/
│   │   ├── como-ser-piloto/
│   │   ├── reglamentos/
│   │   ├── quienes-somos/
│   │   ├── galeria/
│   │   └── contactanos/
│   ├── api/
│   │   ├── auth/
│   │   ├── events/
│   │   ├── news/
│   │   ├── products/
│   │   ├── pilots/
│   │   ├── teams/
│   │   └── tracks/
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/
│   ├── admin/
│   ├── animations/
│   ├── 3d/
│   └── layout/
├── lib/
│   ├── firebase/
│   ├── cloudinary/
│   ├── utils/
│   └── types/
└── public/
    ├── models/
    ├── images/
    └── icons/
```

## Components and Interfaces

### Core Components

#### 1. Homepage Scroll Animation System

**ScrollKartAnimation Component**
- Uses GSAP ScrollTrigger to control kart movement along predefined path
- Manages section reveals as kart progresses
- Responsive path calculations for different screen sizes

```typescript
interface ScrollKartAnimationProps {
  kartModel: '2d' | '3d';
  trackPath: PathPoint[];
  sections: ScrollSection[];
}

interface PathPoint {
  x: number;
  y: number;
  rotation?: number;
}

interface ScrollSection {
  id: string;
  content: React.ReactNode;
  triggerPoint: number;
  animationType: 'slideLeft' | 'slideRight' | 'fadeIn';
}
```

#### 2. 3D Visualization Components

**Interactive3DKart Component**
- React Three Fiber canvas with orbital controls
- Clickable parts system with information overlays
- Engine highlighting and part-specific data display

```typescript
interface Interactive3DKartProps {
  modelUrl: string;
  parts: KartPart[];
  onPartClick: (part: KartPart) => void;
  highlightedPart?: string;
}

interface KartPart {
  id: string;
  name: string;
  description: string;
  images: string[];
  position: [number, number, number];
  meshName: string;
}
```

**Track3DViewer Component**
- 3D track layout visualization
- Camera controls and preset viewpoints
- Track data overlay system

#### 3. Admin Panel Components

**AdminLayout Component**
- Sidebar navigation for different content types
- Authentication wrapper
- Breadcrumb navigation

**ContentEditor Component**
- Rich text editor with image upload
- Form validation and error handling
- Real-time preview capabilities

```typescript
interface ContentEditorProps<T> {
  data?: T;
  schema: FormSchema<T>;
  onSave: (data: T) => Promise<void>;
  onCancel: () => void;
}
```

#### 4. Media Management Components

**CloudinaryUploader Component**
- Direct upload to Cloudinary
- Image optimization presets
- Progress tracking and error handling

**FirebaseFileUploader Component**
- PDF and 3D model uploads to Firebase Storage
- File type validation
- Upload progress and completion callbacks

### Data Interfaces

#### Core Data Models

```typescript
// Events
interface Event {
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

interface EventResult {
  position: number;
  pilotId: string;
  teamId: string;
  time?: string;
  points: number;
}

// News
interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  mainImage: string;
  content: string;
  gallery?: string[];
  publishDate: Date;
  author: string;
  tags: string[];
}

// Products
interface Product {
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
}

interface ProductSpec {
  name: string;
  value: string;
  unit?: string;
}

// Pilots
interface Pilot {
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
interface Team {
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
interface Track {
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

interface LapRecord {
  time: string;
  pilotId: string;
  date: Date;
}
```

### API Design

#### REST API Endpoints

```typescript
// Public API Routes
GET /api/events - List all events
GET /api/events/[id] - Get event details
GET /api/news - List news articles
GET /api/news/[slug] - Get article by slug
GET /api/products - List products
GET /api/products/[id] - Get product details
GET /api/pilots - List pilots
GET /api/teams - List teams
GET /api/tracks - List tracks
GET /api/tracks/[id] - Get track details

// Admin API Routes (Protected)
POST /api/admin/events - Create event
PUT /api/admin/events/[id] - Update event
DELETE /api/admin/events/[id] - Delete event
// Similar CRUD patterns for all content types
```

## Data Models

### Firestore Collections Structure

#### Events Collection
```typescript
{
  id: string;
  name: string;
  date: Timestamp;
  trackId: string;
  status: 'past' | 'future';
  results: {
    position: number;
    pilotId: string;
    teamId: string;
    time?: string;
    points: number;
  }[];
  description?: string;
  images?: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### News Collection
```typescript
{
  id: string;
  title: string;
  slug: string;
  mainImage: string;
  content: string;
  gallery?: string[];
  publishDate: Timestamp;
  author: string;
  tags: string[];
  published: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### Products Collection
```typescript
{
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  featured: boolean;
  category: string;
  specifications?: {
    name: string;
    value: string;
    unit?: string;
  }[];
  model3dUrl?: string;
  parts?: {
    id: string;
    name: string;
    description: string;
    images: string[];
    meshName: string;
  }[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Firebase Storage Structure

```
/
├── models/
│   ├── karts/
│   │   ├── kart-model-1.glb
│   │   └── kart-model-2.glb
│   └── tracks/
│       ├── track-1.glb
│       └── track-2.glb
├── pdfs/
│   ├── regulations/
│   │   ├── official-rules.pdf
│   │   └── embedded-rules.pdf
│   └── documents/
└── uploads/
    ├── news/
    ├── events/
    └── temp/
```

### Cloudinary Integration

- **Image Transformations**: Automatic optimization, responsive breakpoints
- **Upload Presets**: Different presets for news, events, products, pilots
- **Folder Structure**: Organized by content type for easy management

## Error Handling

### Client-Side Error Handling

```typescript
// Global error boundary for React components
class GlobalErrorBoundary extends React.Component {
  // Error boundary implementation
}

// API error handling
interface ApiError {
  code: string;
  message: string;
  details?: any;
}

// Form validation errors
interface ValidationError {
  field: string;
  message: string;
}
```

### Server-Side Error Handling

- **Firebase Errors**: Authentication, Firestore, and Storage error handling
- **API Route Errors**: Standardized error responses
- **File Upload Errors**: Size limits, type validation, upload failures

### User Experience Error Handling

- **Loading States**: Skeleton loaders for content
- **Error Messages**: User-friendly error displays
- **Retry Mechanisms**: Automatic retry for failed operations
- **Offline Support**: Service worker for basic offline functionality

## Testing Strategy

### Unit Testing
- **Components**: React Testing Library for component testing
- **Utilities**: Jest for utility function testing
- **API Routes**: Supertest for API endpoint testing

### Integration Testing
- **Firebase Integration**: Test Firestore operations
- **3D Components**: Test Three.js component rendering
- **Animation Systems**: Test GSAP animation triggers

### End-to-End Testing
- **User Flows**: Playwright for critical user journeys
- **Admin Panel**: Complete CRUD operation testing
- **Cross-Browser**: Testing across different browsers and devices

### Performance Testing
- **Core Web Vitals**: LCP, FID, CLS monitoring
- **3D Performance**: Frame rate monitoring for 3D scenes
- **Animation Performance**: Smooth 60fps animation validation

## Security Considerations

### Authentication & Authorization
- **Firebase Auth**: Secure admin authentication
- **Route Protection**: Server-side route guards for admin pages
- **API Security**: Request validation and rate limiting

### Data Security
- **Firestore Rules**: Strict read/write permissions
- **File Upload Security**: File type and size validation
- **Input Sanitization**: XSS prevention for user inputs

### Performance Security
- **CDN Security**: Cloudinary secure URLs
- **API Rate Limiting**: Prevent abuse of API endpoints
- **Content Security Policy**: CSP headers for XSS protection

## Deployment Strategy

### Vercel Configuration
- **Environment Variables**: Secure storage of API keys
- **Build Optimization**: Static generation where possible
- **Edge Functions**: API routes deployed to edge locations

### CI/CD Pipeline
- **Automated Testing**: Run tests on every commit
- **Build Verification**: Ensure successful builds before deployment
- **Environment Promotion**: Staging to production workflow

### Monitoring & Analytics
- **Performance Monitoring**: Vercel Analytics integration
- **Error Tracking**: Sentry for error monitoring
- **User Analytics**: Privacy-compliant user behavior tracking