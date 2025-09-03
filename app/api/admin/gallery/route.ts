import { NextRequest, NextResponse } from 'next/server';
import { GalleryService } from '@/lib/services/gallery';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { ApiError } from '@/lib/utils/api-helpers';

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    await requireAdminAuth(request);

    const { searchParams } = new URL(request.url);
    const filters = {
      type: searchParams.get('type') as any,
      eventId: searchParams.get('eventId') || undefined,
      tag: searchParams.get('tag') || undefined,
      dateRange: searchParams.get('dateRange') as any,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined
    };

    const items = await GalleryService.getItems(filters);

    return NextResponse.json({
      success: true,
      data: items
    });

  } catch (error) {
    console.error('Error fetching gallery items:', error);
    
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al obtener elementos de la galería',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    await requireAdminAuth(request);

    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.url || !data.type) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }

    // Convert date string to Date object
    if (data.date) {
      data.date = new Date(data.date);
    }

    const itemId = await GalleryService.createItem(data);

    return NextResponse.json({
      success: true,
      data: { id: itemId }
    });

  } catch (error) {
    console.error('Error creating gallery item:', error);
    
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al crear elemento de la galería',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}