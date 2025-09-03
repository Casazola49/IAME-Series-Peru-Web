import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { UPLOAD_PRESETS, ALLOWED_IMAGE_TYPES, FILE_SIZE_LIMITS } from '@/lib/cloudinary/config';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function validateImageFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as any)) {
    return {
      valid: false,
      error: `Invalid file type: ${file.type}. Allowed types: ${ALLOWED_IMAGE_TYPES.join(', ')}`
    };
  }

  // Check file size
  if (file.size > FILE_SIZE_LIMITS.IMAGE) {
    return {
      valid: false,
      error: `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum allowed: ${FILE_SIZE_LIMITS.IMAGE / 1024 / 1024}MB`
    };
  }

  return { valid: true };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const preset = (formData.get('preset') as string) || 'GALLERY';
    const folder = (formData.get('folder') as string) || 'iame/gallery';
    const tags = (formData.get('tags') as string) || '';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Validate preset
    const uploadPreset = UPLOAD_PRESETS[preset as keyof typeof UPLOAD_PRESETS];
    if (!uploadPreset) {
      return NextResponse.json(
        { error: `Invalid preset: ${preset}` },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

    // Prepare upload options
    const uploadOptions = {
      upload_preset: uploadPreset,
      folder: folder,
      resource_type: 'image' as const,
      public_id: `${Date.now()}_${file.name.split('.')[0]}`,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      context: {
        alt: file.name,
        caption: file.name
      },
      // Auto-optimization
      quality: 'auto',
      fetch_format: 'auto',
      // Generate responsive breakpoints
      responsive_breakpoints: {
        create_derived: true,
        bytes_step: 20000,
        min_width: 320,
        max_width: 1440,
        transformation: {
          quality: 'auto',
          fetch_format: 'auto'
        }
      }
    };

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(base64, uploadOptions);

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
      version: result.version,
      folder: result.folder,
      tags: result.tags,
      // Responsive breakpoints
      responsive_breakpoints: result.responsive_breakpoints?.[0]?.breakpoints || [],
      // Transformation URLs
      transformations: {
        thumbnail: cloudinary.url(result.public_id, {
          width: 150,
          height: 150,
          crop: 'fill',
          quality: 'auto',
          fetch_format: 'auto'
        }),
        medium: cloudinary.url(result.public_id, {
          width: 500,
          height: 500,
          crop: 'limit',
          quality: 'auto',
          fetch_format: 'auto'
        }),
        large: cloudinary.url(result.public_id, {
          width: 1200,
          height: 1200,
          crop: 'limit',
          quality: 'auto',
          fetch_format: 'auto'
        })
      }
    });

  } catch (error) {
    console.error('Cloudinary upload error:', error);
    
    let errorMessage = 'Upload failed. Please try again.';
    
    if (error instanceof Error) {
      if (error.message.includes('Invalid image file')) {
        errorMessage = 'Invalid image file format.';
      } else if (error.message.includes('File size too large')) {
        errorMessage = 'File size exceeds the maximum limit.';
      } else if (error.message.includes('Upload preset')) {
        errorMessage = 'Invalid upload configuration.';
      } else if (error.message.includes('API key')) {
        errorMessage = 'Configuration error. Please contact support.';
      }
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve image information
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const publicId = searchParams.get('publicId');
    const folder = searchParams.get('folder');

    if (publicId) {
      // Get specific image details
      const result = await cloudinary.api.resource(publicId, {
        image_metadata: true,
        colors: true,
        derived: true
      });

      return NextResponse.json({
        success: true,
        resource: result
      });
    } else if (folder) {
      // List images in folder
      const result = await cloudinary.api.resources({
        type: 'upload',
        prefix: folder,
        max_results: 100,
        resource_type: 'image'
      });

      return NextResponse.json({
        success: true,
        resources: result.resources,
        total_count: result.total_count
      });
    } else {
      return NextResponse.json(
        { error: 'Missing publicId or folder parameter' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Cloudinary API error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve image information' },
      { status: 500 }
    );
  }
}