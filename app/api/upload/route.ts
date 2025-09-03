import { NextRequest, NextResponse } from 'next/server';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';

// File type validation
const ALLOWED_FILE_TYPES = {
  images: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
  documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
  models: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'], // .glb, .gltf, .obj, .fbx
  videos: ['video/mp4', 'video/webm', 'video/ogg']
};

// File size limits (in bytes)
const FILE_SIZE_LIMITS = {
  images: 10 * 1024 * 1024, // 10MB
  documents: 50 * 1024 * 1024, // 50MB
  models: 100 * 1024 * 1024, // 100MB
  videos: 200 * 1024 * 1024 // 200MB
};

// Folder mapping
const FOLDER_MAPPING = {
  'pdfs': 'documents',
  'models': 'models',
  'documents': 'documents',
  'uploads': 'uploads',
  'images': 'images',
  'videos': 'videos'
};

function validateFile(file: File, folder: string): { valid: boolean; error?: string; category?: string } {
  // Determine file category based on folder or file type
  let category = 'uploads';
  
  if (folder in FOLDER_MAPPING) {
    category = FOLDER_MAPPING[folder as keyof typeof FOLDER_MAPPING];
  } else if (file.type.startsWith('image/')) {
    category = 'images';
  } else if (file.type.startsWith('video/')) {
    category = 'videos';
  } else if (file.type === 'application/pdf' || file.type.includes('document')) {
    category = 'documents';
  } else if (file.name.match(/\.(glb|gltf|obj|fbx)$/i)) {
    category = 'models';
  }

  // Check file type
  const allowedTypes = ALLOWED_FILE_TYPES[category as keyof typeof ALLOWED_FILE_TYPES];
  if (allowedTypes && !allowedTypes.includes(file.type) && category !== 'models') {
    // Special handling for 3D models as they might have generic MIME types
    if (category === 'models' && !file.name.match(/\.(glb|gltf|obj|fbx)$/i)) {
      return {
        valid: false,
        error: `Invalid file type for 3D models. Allowed extensions: .glb, .gltf, .obj, .fbx`
      };
    } else if (category !== 'models') {
      return {
        valid: false,
        error: `Invalid file type: ${file.type}. Allowed types for ${category}: ${allowedTypes.join(', ')}`
      };
    }
  }

  // Check file size
  const maxSize = FILE_SIZE_LIMITS[category as keyof typeof FILE_SIZE_LIMITS] || FILE_SIZE_LIMITS.documents;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum allowed for ${category}: ${(maxSize / 1024 / 1024)}MB`
    };
  }

  return { valid: true, category };
}

function sanitizeFileName(fileName: string): string {
  // Remove special characters and spaces, keep only alphanumeric, dots, hyphens, and underscores
  return fileName.replace(/[^a-zA-Z0-9.-]/g, '_').replace(/_{2,}/g, '_');
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = (formData.get('folder') as string) || 'uploads';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateFile(file, folder);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedName = sanitizeFileName(file.name);
    const fileName = `${timestamp}_${sanitizedName}`;
    const filePath = `${folder}/${fileName}`;

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Prepare metadata
    const metadata = {
      contentType: file.type,
      customMetadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
        category: validation.category || 'uploads',
        size: file.size.toString()
      }
    };

    // Upload to Firebase Storage
    const storageRef = ref(storage, filePath);
    const snapshot = await uploadBytes(storageRef, buffer, metadata);

    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    return NextResponse.json({
      success: true,
      url: downloadURL,
      fileName: fileName,
      originalName: file.name,
      size: file.size,
      type: file.type,
      category: validation.category,
      path: filePath
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Upload failed. Please try again.';
    
    if (error instanceof Error) {
      if (error.message.includes('storage/unauthorized')) {
        errorMessage = 'Unauthorized to upload files. Please check your permissions.';
      } else if (error.message.includes('storage/canceled')) {
        errorMessage = 'Upload was canceled.';
      } else if (error.message.includes('storage/unknown')) {
        errorMessage = 'Unknown error occurred during upload.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}