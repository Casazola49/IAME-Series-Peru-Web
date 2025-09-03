import { storage } from '@/lib/firebase/config';
import { ref, uploadBytes, getDownloadURL, deleteObject, listAll, getMetadata } from 'firebase/storage';
import { v2 as cloudinary } from 'cloudinary';

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'document' | '3d-model';
  size: number;
  uploadDate: Date;
  folder: string;
  metadata?: Record<string, any>;
}

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

export class MediaService {
  // Firebase Storage operations
  static async uploadToFirebase(
    file: File,
    folder: string,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${sanitizedName}`;
    const filePath = `${folder}/${fileName}`;

    const storageRef = ref(storage, filePath);
    const metadata = {
      contentType: file.type,
      customMetadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
        size: file.size.toString()
      }
    };

    // For progress tracking, we'd need to use XMLHttpRequest
    // This is a simplified version
    const snapshot = await uploadBytes(storageRef, file, metadata);
    return await getDownloadURL(snapshot.ref);
  }

  static async uploadToCloudinary(
    file: File,
    preset: string,
    folder: string,
    onProgress?: (progress: number) => void
  ): Promise<{
    url: string;
    publicId: string;
    transformations: Record<string, string>;
  }> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', preset);
      formData.append('folder', folder);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          resolve({
            url: response.secure_url,
            publicId: response.public_id,
            transformations: {
              thumbnail: response.transformations?.thumbnail || response.secure_url,
              medium: response.transformations?.medium || response.secure_url,
              large: response.transformations?.large || response.secure_url
            }
          });
        } else {
          reject(new Error(`Upload failed: ${xhr.statusText}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Network error during upload'));
      });

      xhr.open('POST', '/api/upload/cloudinary');
      xhr.send(formData);
    });
  }

  // List files from Firebase Storage
  static async listFirebaseFiles(folder: string): Promise<MediaFile[]> {
    try {
      const folderRef = ref(storage, folder);
      const result = await listAll(folderRef);
      
      const files: MediaFile[] = [];
      
      for (const itemRef of result.items) {
        try {
          const [url, metadata] = await Promise.all([
            getDownloadURL(itemRef),
            getMetadata(itemRef)
          ]);

          const file: MediaFile = {
            id: itemRef.name,
            name: metadata.customMetadata?.originalName || itemRef.name,
            url,
            type: this.getFileType(metadata.contentType || ''),
            size: metadata.size,
            uploadDate: new Date(metadata.timeCreated),
            folder,
            metadata: metadata.customMetadata
          };

          files.push(file);
        } catch (error) {
          console.error(`Error processing file ${itemRef.name}:`, error);
        }
      }

      return files.sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());
    } catch (error) {
      console.error('Error listing Firebase files:', error);
      return [];
    }
  }

  // List images from Cloudinary
  static async listCloudinaryImages(folder: string): Promise<MediaFile[]> {
    try {
      const response = await fetch(`/api/upload/cloudinary?folder=${encodeURIComponent(folder)}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      return data.resources.map((resource: any): MediaFile => ({
        id: resource.public_id,
        name: resource.display_name || resource.public_id.split('/').pop(),
        url: resource.secure_url,
        type: 'image',
        size: resource.bytes,
        uploadDate: new Date(resource.created_at),
        folder,
        metadata: {
          width: resource.width,
          height: resource.height,
          format: resource.format,
          version: resource.version,
          tags: resource.tags
        }
      }));
    } catch (error) {
      console.error('Error listing Cloudinary images:', error);
      return [];
    }
  }

  // Delete file from Firebase Storage
  static async deleteFirebaseFile(filePath: string): Promise<void> {
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
    } catch (error) {
      console.error('Error deleting Firebase file:', error);
      throw error;
    }
  }

  // Delete image from Cloudinary
  static async deleteCloudinaryImage(publicId: string): Promise<void> {
    try {
      // This would need to be implemented as an API route
      const response = await fetch('/api/upload/cloudinary', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ publicId })
      });

      if (!response.ok) {
        throw new Error('Failed to delete image');
      }
    } catch (error) {
      console.error('Error deleting Cloudinary image:', error);
      throw error;
    }
  }

  // Utility method to determine file type
  private static getFileType(contentType: string): MediaFile['type'] {
    if (contentType.startsWith('image/')) return 'image';
    if (contentType.startsWith('video/')) return 'video';
    if (contentType === 'application/pdf' || contentType.includes('document')) return 'document';
    if (contentType.includes('model') || contentType === 'application/octet-stream') return '3d-model';
    return 'document';
  }

  // Validate file before upload
  static validateFile(file: File, allowedTypes: string[], maxSize: number): {
    valid: boolean;
    error?: string;
  } {
    // Check file type
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type: ${file.type}. Allowed types: ${allowedTypes.join(', ')}`
      };
    }

    // Check file size
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum allowed: ${(maxSize / 1024 / 1024)}MB`
      };
    }

    return { valid: true };
  }

  // Generate optimized image URLs for Cloudinary images
  static getOptimizedImageUrl(
    publicId: string,
    width?: number,
    height?: number,
    quality: string = 'auto'
  ): string {
    if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
      return publicId; // Return original if Cloudinary not configured
    }

    let transformations = [`q_${quality}`, 'f_auto'];
    
    if (width) transformations.push(`w_${width}`);
    if (height) transformations.push(`h_${height}`);
    if (width && height) transformations.push('c_fill');

    const transformationString = transformations.join(',');
    
    return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${transformationString}/${publicId}`;
  }

  // Generate responsive image srcSet
  static getResponsiveImageSrcSet(publicId: string): string {
    const breakpoints = [320, 640, 768, 1024, 1280, 1536];
    
    return breakpoints
      .map(width => `${this.getOptimizedImageUrl(publicId, width)} ${width}w`)
      .join(', ');
  }
}