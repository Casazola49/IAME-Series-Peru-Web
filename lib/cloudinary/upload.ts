import { CLOUDINARY_CONFIG, UPLOAD_PRESETS, FILE_SIZE_LIMITS, ALLOWED_IMAGE_TYPES } from './config';

export interface UploadResult {
  success: boolean;
  publicId?: string;
  secureUrl?: string;
  error?: string;
}

export interface UploadOptions {
  preset: keyof typeof UPLOAD_PRESETS;
  folder?: string;
  tags?: string[];
  transformation?: string;
}

// Client-side upload function
export const uploadToCloudinary = async (
  file: File,
  options: UploadOptions
): Promise<UploadResult> => {
  try {
    // Validate file size
    if (file.size > FILE_SIZE_LIMITS.IMAGE) {
      return {
        success: false,
        error: `File size exceeds ${FILE_SIZE_LIMITS.IMAGE / (1024 * 1024)}MB limit`,
      };
    }

    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type as typeof ALLOWED_IMAGE_TYPES[number])) {
      return {
        success: false,
        error: 'Invalid file type. Please upload a valid image file.',
      };
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESETS[options.preset]);
    formData.append('cloud_name', CLOUDINARY_CONFIG.cloudName!);

    if (options.folder) {
      formData.append('folder', options.folder);
    }

    if (options.tags) {
      formData.append('tags', options.tags.join(','));
    }

    if (options.transformation) {
      formData.append('transformation', options.transformation);
    }

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const result = await response.json();

    return {
      success: true,
      publicId: result.public_id,
      secureUrl: result.secure_url,
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
};

// Multiple file upload
export const uploadMultipleToCloudinary = async (
  files: File[],
  options: UploadOptions
): Promise<UploadResult[]> => {
  const uploadPromises = files.map(file => uploadToCloudinary(file, options));
  return Promise.all(uploadPromises);
};

// Delete image from Cloudinary
export const deleteFromCloudinary = async (publicId: string): Promise<boolean> => {
  try {
    const response = await fetch('/api/cloudinary/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ publicId }),
    });

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    return false;
  }
};