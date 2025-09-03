import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject, 
  uploadBytesResumable,
  UploadTaskSnapshot 
} from 'firebase/storage';
import { storage } from './config';

export interface UploadProgress {
  progress: number;
  bytesTransferred: number;
  totalBytes: number;
}

export interface StorageUploadResult {
  success: boolean;
  downloadURL?: string;
  error?: string;
}

// Storage paths
export const STORAGE_PATHS = {
  MODELS: 'models',
  KARTS: 'models/karts',
  TRACKS: 'models/tracks',
  PDFS: 'pdfs',
  REGULATIONS: 'pdfs/regulations',
  DOCUMENTS: 'pdfs/documents',
  UPLOADS: 'uploads',
  NEWS: 'uploads/news',
  EVENTS: 'uploads/events',
  TEMP: 'uploads/temp',
} as const;

// File type validation
export const ALLOWED_3D_TYPES = [
  'model/gltf-binary', // .glb
  'model/gltf+json',   // .gltf
  'application/octet-stream', // .glb (alternative MIME type)
] as const;

export const ALLOWED_PDF_TYPES = [
  'application/pdf',
] as const;

export const FILE_SIZE_LIMITS = {
  MODEL_3D: 50 * 1024 * 1024, // 50MB
  PDF: 10 * 1024 * 1024,      // 10MB
} as const;

// Upload file to Firebase Storage
export const uploadFile = async (
  file: File,
  path: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<StorageUploadResult> => {
  try {
    const storageRef = ref(storage, path);
    
    if (onProgress) {
      // Use resumable upload for progress tracking
      const uploadTask = uploadBytesResumable(storageRef, file);
      
      return new Promise((resolve) => {
        uploadTask.on(
          'state_changed',
          (snapshot: UploadTaskSnapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            onProgress({
              progress,
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
            });
          },
          (error) => {
            console.error('Upload error:', error);
            resolve({
              success: false,
              error: error.message,
            });
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve({
                success: true,
                downloadURL,
              });
            } catch (error) {
              resolve({
                success: false,
                error: error instanceof Error ? error.message : 'Failed to get download URL',
              });
            }
          }
        );
      });
    } else {
      // Simple upload without progress tracking
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return {
        success: true,
        downloadURL,
      };
    }
  } catch (error) {
    console.error('Firebase Storage upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
};

// Upload 3D model
export const upload3DModel = async (
  file: File,
  modelType: 'kart' | 'track',
  filename: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<StorageUploadResult> => {
  // Validate file type
  if (!ALLOWED_3D_TYPES.includes(file.type as typeof ALLOWED_3D_TYPES[number])) {
    return {
      success: false,
      error: 'Invalid file type. Please upload a .glb or .gltf file.',
    };
  }

  // Validate file size
  if (file.size > FILE_SIZE_LIMITS.MODEL_3D) {
    return {
      success: false,
      error: `File size exceeds ${FILE_SIZE_LIMITS.MODEL_3D / (1024 * 1024)}MB limit`,
    };
  }

  const basePath = modelType === 'kart' ? STORAGE_PATHS.KARTS : STORAGE_PATHS.TRACKS;
  const path = `${basePath}/${filename}`;

  return uploadFile(file, path, onProgress);
};

// Upload PDF
export const uploadPDF = async (
  file: File,
  category: 'regulations' | 'documents',
  filename: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<StorageUploadResult> => {
  // Validate file type
  if (!ALLOWED_PDF_TYPES.includes(file.type as typeof ALLOWED_PDF_TYPES[number])) {
    return {
      success: false,
      error: 'Invalid file type. Please upload a PDF file.',
    };
  }

  // Validate file size
  if (file.size > FILE_SIZE_LIMITS.PDF) {
    return {
      success: false,
      error: `File size exceeds ${FILE_SIZE_LIMITS.PDF / (1024 * 1024)}MB limit`,
    };
  }

  const basePath = category === 'regulations' ? STORAGE_PATHS.REGULATIONS : STORAGE_PATHS.DOCUMENTS;
  const path = `${basePath}/${filename}`;

  return uploadFile(file, path, onProgress);
};

// Delete file from Firebase Storage
export const deleteFile = async (path: string): Promise<boolean> => {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
    return true;
  } catch (error) {
    console.error('Firebase Storage delete error:', error);
    return false;
  }
};

// Get file URL
export const getFileURL = async (path: string): Promise<string | null> => {
  try {
    const storageRef = ref(storage, path);
    return await getDownloadURL(storageRef);
  } catch (error) {
    console.error('Error getting file URL:', error);
    return null;
  }
};

// Generate unique filename
export const generateUniqueFilename = (originalName: string): string => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = originalName.split('.').pop();
  const nameWithoutExtension = originalName.replace(/\.[^/.]+$/, '');
  
  return `${nameWithoutExtension}_${timestamp}_${randomString}.${extension}`;
};