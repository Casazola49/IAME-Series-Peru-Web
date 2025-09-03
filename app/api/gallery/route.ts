import { NextRequest, NextResponse } from 'next/server';
import { collection, getDocs, query, orderBy, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const eventId = searchParams.get('eventId');
    const tag = searchParams.get('tag');
    const limitParam = searchParams.get('limit');
    
    // Build query
    let galleryQuery = query(
      collection(db, 'gallery'),
      orderBy('date', 'desc')
    );

    // Apply filters
    if (type && type !== 'all') {
      galleryQuery = query(
        collection(db, 'gallery'),
        where('type', '==', type),
        orderBy('date', 'desc')
      );
    }

    if (eventId) {
      galleryQuery = query(
        collection(db, 'gallery'),
        where('eventId', '==', eventId),
        orderBy('date', 'desc')
      );
    }

    if (limitParam) {
      const limitNum = parseInt(limitParam, 10);
      galleryQuery = query(galleryQuery, limit(limitNum));
    }

    const snapshot = await getDocs(galleryQuery);
    const items = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: data.date?.toDate?.() || new Date(data.date)
      };
    });

    // Filter by tag if specified (Firestore doesn't support array-contains with other filters)
    let filteredItems = items;
    if (tag) {
      filteredItems = items.filter((item: any) => 
        item.tags && Array.isArray(item.tags) && item.tags.includes(tag)
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredItems,
      total: filteredItems.length
    });

  } catch (error) {
    console.error('Error fetching gallery items:', error);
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