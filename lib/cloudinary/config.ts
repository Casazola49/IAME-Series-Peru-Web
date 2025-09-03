import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { format, quality } from '@cloudinary/url-gen/actions/delivery';

// Initialize Cloudinary instance
export const cld = new Cloudinary({
  cloud: {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  },
});

// Upload presets for different content types
export const UPLOAD_PRESETS = {
  NEWS: 'iame_news',
  EVENTS: 'iame_events',
  PRODUCTS: 'iame_products',
  PILOTS: 'iame_pilots',
  TEAMS: 'iame_teams',
  TRACKS: 'iame_tracks',
  GALLERY: 'iame_gallery',
} as const;

// Folder structure for organized uploads
export const CLOUDINARY_FOLDERS = {
  NEWS: 'iame/news',
  EVENTS: 'iame/events',
  PRODUCTS: 'iame/products',
  PILOTS: 'iame/pilots',
  TEAMS: 'iame/teams',
  TRACKS: 'iame/tracks',
  GALLERY: 'iame/gallery',
  TEMP: 'iame/temp'
} as const;

// Image transformation helpers
export const getOptimizedImageUrl = (
  publicId: string,
  width?: number,
  height?: number
) => {
  let image = cld.image(publicId);

  // Apply auto format and quality
  image = image
    .delivery(format('auto'))
    .delivery(quality('auto'));

  // Apply resize if dimensions provided
  if (width || height) {
    let resize = auto().gravity(autoGravity());
    
    if (width) {
      resize = resize.width(width);
    }
    
    if (height) {
      resize = resize.height(height);
    }
    
    image = image.resize(resize);
  }

  return image.toURL();
};

// Responsive image breakpoints
export const RESPONSIVE_BREAKPOINTS = [
  { width: 320, name: 'mobile' },
  { width: 768, name: 'tablet' },
  { width: 1024, name: 'desktop' },
  { width: 1440, name: 'large' },
] as const;

// Generate responsive image URLs
export const getResponsiveImageUrls = (publicId: string) => {
  return RESPONSIVE_BREAKPOINTS.reduce((acc, breakpoint) => {
    acc[breakpoint.name] = getOptimizedImageUrl(publicId, breakpoint.width);
    return acc;
  }, {} as Record<string, string>);
};

// Generate srcSet for responsive images
export const getResponsiveImageSrcSet = (publicId: string): string => {
  return RESPONSIVE_BREAKPOINTS
    .map(breakpoint => `${getOptimizedImageUrl(publicId, breakpoint.width)} ${breakpoint.width}w`)
    .join(', ');
};

// Image transformation presets
export const IMAGE_TRANSFORMATIONS = {
  thumbnail: { width: 150, height: 150, crop: 'fill' },
  small: { width: 300, height: 300, crop: 'limit' },
  medium: { width: 600, height: 600, crop: 'limit' },
  large: { width: 1200, height: 1200, crop: 'limit' },
  hero: { width: 1920, height: 1080, crop: 'fill' },
  card: { width: 400, height: 250, crop: 'fill' },
  avatar: { width: 100, height: 100, crop: 'fill', gravity: 'face' }
} as const;

// Generate transformation URL
export const getTransformedImageUrl = (
  publicId: string,
  transformation: keyof typeof IMAGE_TRANSFORMATIONS | { width?: number; height?: number; crop?: string; gravity?: string; quality?: string }
): string => {
  let transformParams: any;
  
  if (typeof transformation === 'string') {
    transformParams = IMAGE_TRANSFORMATIONS[transformation];
  } else {
    transformParams = transformation;
  }

  let image = cld.image(publicId);
  
  // Apply transformations
  if (transformParams.width || transformParams.height) {
    let resize = auto();
    
    if (transformParams.width) resize = resize.width(transformParams.width);
    if (transformParams.height) resize = resize.height(transformParams.height);
    if (transformParams.gravity) resize = resize.gravity(transformParams.gravity);
    
    image = image.resize(resize);
  }

  // Apply quality and format
  image = image
    .delivery(format('auto'))
    .delivery(quality(transformParams.quality || 'auto'));

  return image.toURL();
};

// Image upload configuration
export const CLOUDINARY_CONFIG = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
};

// File size limits (in bytes)
export const FILE_SIZE_LIMITS = {
  IMAGE: 10 * 1024 * 1024, // 10MB
  VIDEO: 100 * 1024 * 1024, // 100MB
} as const;

// Allowed file types
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
] as const;