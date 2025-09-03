/**
 * Media utility functions for file handling, validation, and optimization
 */

// File type detection
export const getFileType = (file: File | string): 'image' | 'video' | 'document' | '3d-model' | 'unknown' => {
  const mimeType = typeof file === 'string' ? '' : file.type;
  const fileName = typeof file === 'string' ? file : file.name;

  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType === 'application/pdf' || mimeType.includes('document')) return 'document';
  
  // Check by file extension for 3D models
  if (fileName.match(/\.(glb|gltf|obj|fbx|dae|3ds|blend)$/i)) return '3d-model';
  
  // Check by file extension for other types
  if (fileName.match(/\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)$/i)) return 'image';
  if (fileName.match(/\.(mp4|webm|ogg|avi|mov|wmv|flv|mkv)$/i)) return 'video';
  if (fileName.match(/\.(pdf|doc|docx|txt|rtf|odt)$/i)) return 'document';

  return 'unknown';
};

// File size formatting
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// File name sanitization
export const sanitizeFileName = (fileName: string): string => {
  return fileName
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
};

// Generate unique file name
export const generateUniqueFileName = (originalName: string): string => {
  const timestamp = Date.now();
  const sanitized = sanitizeFileName(originalName);
  return `${timestamp}_${sanitized}`;
};

// Image dimension validation
export const validateImageDimensions = (
  file: File,
  minWidth?: number,
  minHeight?: number,
  maxWidth?: number,
  maxHeight?: number
): Promise<{ valid: boolean; error?: string; dimensions?: { width: number; height: number } }> => {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve({ valid: false, error: 'File is not an image' });
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      
      const { width, height } = img;
      const dimensions = { width, height };

      if (minWidth && width < minWidth) {
        resolve({ 
          valid: false, 
          error: `Image width (${width}px) is less than minimum required (${minWidth}px)`,
          dimensions 
        });
        return;
      }

      if (minHeight && height < minHeight) {
        resolve({ 
          valid: false, 
          error: `Image height (${height}px) is less than minimum required (${minHeight}px)`,
          dimensions 
        });
        return;
      }

      if (maxWidth && width > maxWidth) {
        resolve({ 
          valid: false, 
          error: `Image width (${width}px) exceeds maximum allowed (${maxWidth}px)`,
          dimensions 
        });
        return;
      }

      if (maxHeight && height > maxHeight) {
        resolve({ 
          valid: false, 
          error: `Image height (${height}px) exceeds maximum allowed (${maxHeight}px)`,
          dimensions 
        });
        return;
      }

      resolve({ valid: true, dimensions });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ valid: false, error: 'Failed to load image' });
    };

    img.src = url;
  });
};

// Compress image before upload
export const compressImage = (
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } else {
            reject(new Error('Failed to compress image'));
          }
        },
        file.type,
        quality
      );
    };

    img.onerror = () => reject(new Error('Failed to load image for compression'));
    img.src = URL.createObjectURL(file);
  });
};

// Generate image thumbnail
export const generateThumbnail = (
  file: File,
  size: number = 150
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File is not an image'));
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = size;
      canvas.height = size;

      // Calculate crop dimensions for square thumbnail
      const { width, height } = img;
      const minDimension = Math.min(width, height);
      const x = (width - minDimension) / 2;
      const y = (height - minDimension) / 2;

      ctx?.drawImage(img, x, y, minDimension, minDimension, 0, 0, size, size);
      
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      resolve(dataUrl);
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

// Extract video thumbnail
export const extractVideoThumbnail = (
  file: File,
  timeInSeconds: number = 1
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('video/')) {
      reject(new Error('File is not a video'));
      return;
    }

    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    video.addEventListener('loadedmetadata', () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      video.currentTime = Math.min(timeInSeconds, video.duration);
    });

    video.addEventListener('seeked', () => {
      ctx?.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      URL.revokeObjectURL(video.src);
      resolve(dataUrl);
    });

    video.addEventListener('error', () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Failed to load video'));
    });

    video.src = URL.createObjectURL(file);
  });
};

// Batch file validation
export const validateFiles = (
  files: File[],
  options: {
    allowedTypes?: string[];
    maxSize?: number;
    maxFiles?: number;
    minDimensions?: { width: number; height: number };
    maxDimensions?: { width: number; height: number };
  }
): Promise<{
  valid: File[];
  invalid: { file: File; error: string }[];
}> => {
  return new Promise(async (resolve) => {
    const {
      allowedTypes,
      maxSize,
      maxFiles,
      minDimensions,
      maxDimensions
    } = options;

    const valid: File[] = [];
    const invalid: { file: File; error: string }[] = [];

    // Check max files limit
    if (maxFiles && files.length > maxFiles) {
      resolve({
        valid: [],
        invalid: files.map(file => ({
          file,
          error: `Maximum ${maxFiles} files allowed`
        }))
      });
      return;
    }

    for (const file of files) {
      // Check file type
      if (allowedTypes && !allowedTypes.includes(file.type)) {
        invalid.push({
          file,
          error: `Invalid file type: ${file.type}`
        });
        continue;
      }

      // Check file size
      if (maxSize && file.size > maxSize) {
        invalid.push({
          file,
          error: `File too large: ${formatFileSize(file.size)}`
        });
        continue;
      }

      // Check image dimensions if applicable
      if (file.type.startsWith('image/') && (minDimensions || maxDimensions)) {
        try {
          const dimensionCheck = await validateImageDimensions(
            file,
            minDimensions?.width,
            minDimensions?.height,
            maxDimensions?.width,
            maxDimensions?.height
          );

          if (!dimensionCheck.valid) {
            invalid.push({
              file,
              error: dimensionCheck.error || 'Invalid image dimensions'
            });
            continue;
          }
        } catch (error) {
          invalid.push({
            file,
            error: 'Failed to validate image dimensions'
          });
          continue;
        }
      }

      valid.push(file);
    }

    resolve({ valid, invalid });
  });
};

// URL validation for external media
export const isValidMediaUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return ['http:', 'https:'].includes(urlObj.protocol);
  } catch {
    return false;
  }
};

// Extract file extension
export const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop()?.toLowerCase() || '';
};

// Check if file is supported for preview
export const isPreviewSupported = (file: File | string): boolean => {
  const type = getFileType(file);
  return ['image', 'video'].includes(type);
};

// Generate file icon based on type
export const getFileIcon = (file: File | string): string => {
  const type = getFileType(file);
  
  switch (type) {
    case 'image': return '🖼️';
    case 'video': return '🎥';
    case 'document': return '📄';
    case '3d-model': return '🎯';
    default: return '📎';
  }
};

// Additional functions for testing
export const optimizeImageUrl = (url: string, options: { width?: number; height?: number }): string => {
  if (!url.includes('cloudinary.com')) {
    return url;
  }
  
  const { width, height } = options;
  let transformations = [];
  
  if (width) transformations.push(`w_${width}`);
  if (height) transformations.push(`h_${height}`);
  
  if (transformations.length === 0) return url;
  
  const transformString = transformations.join(',');
  return url.replace('/upload/', `/upload/${transformString}/`);
};

export const getResponsiveImageSizes = (): Array<{ width: number; height: number }> => {
  return [
    { width: 320, height: 240 },
    { width: 640, height: 480 },
    { width: 768, height: 576 },
    { width: 1024, height: 768 },
    { width: 1280, height: 960 },
    { width: 1920, height: 1440 }
  ];
};

export const validateImageFile = (file: File): boolean => {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return false;
  }
  
  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    return false;
  }
  
  return true;
};