import { NextRequest, NextResponse } from 'next/server';
import { GalleryService } from '@/lib/services/gallery';

export async function GET(request: NextRequest) {
  try {
    const tags = await GalleryService.getTags();

    return NextResponse.json({
      success: true,
      data: tags
    });

  } catch (error) {
    console.error('Error fetching gallery tags:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al obtener etiquetas de la galería',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}