import { NextRequest, NextResponse } from 'next/server';
import { GalleryService } from '@/lib/services/gallery';
import { requireAdminAuth } from '@/lib/utils/auth-middleware';
import { ApiError } from '@/lib/utils/api-helpers';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    await requireAdminAuth(request);

    const { id } = await params;
    const item = await GalleryService.getItem(id);

    if (!item) {
      return NextResponse.json(
        { success: false, error: 'Elemento no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: item
    });

  } catch (error) {
    console.error('Error fetching gallery item:', error);
    
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al obtener elemento de la galería',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    await requireAdminAuth(request);

    const data = await request.json();

    // Convert date string to Date object if provided
    if (data.date) {
      data.date = new Date(data.date);
    }

    const { id } = await params;
    await GalleryService.updateItem(id, data);

    return NextResponse.json({
      success: true,
      message: 'Elemento actualizado correctamente'
    });

  } catch (error) {
    console.error('Error updating gallery item:', error);
    
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al actualizar elemento de la galería',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    await requireAdminAuth(request);

    const { id } = await params;
    await GalleryService.deleteItem(id);

    return NextResponse.json({
      success: true,
      message: 'Elemento eliminado correctamente'
    });

  } catch (error) {
    console.error('Error deleting gallery item:', error);
    
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al eliminar elemento de la galería',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}