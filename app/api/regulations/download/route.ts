import { NextRequest, NextResponse } from 'next/server';
import { ref, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';

export async function GET(_request: NextRequest) {
  try {
    // Get the official downloadable PDF from Firebase Storage
    const pdfRef = ref(storage, 'pdfs/regulations/official-regulations.pdf');
    
    try {
      const downloadURL = await getDownloadURL(pdfRef);
      
      // Fetch the PDF from Firebase Storage
      const response = await fetch(downloadURL);
      
      if (!response.ok) {
        throw new Error('Failed to fetch PDF from storage');
      }

      const pdfBuffer = await response.arrayBuffer();

      // Generate filename with current date
      const currentDate = new Date().toISOString().split('T')[0];
      const filename = `reglamentos-iame-series-peru-${currentDate}.pdf`;

      // Return the PDF for download
      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Length': pdfBuffer.byteLength.toString(),
          // Allow caching for downloads
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    } catch (storageError) {
      console.error('Error fetching PDF from Firebase Storage:', storageError);
      
      return new NextResponse(
        JSON.stringify({ 
          error: 'PDF no disponible',
          message: 'El documento oficial no está disponible en este momento. Por favor, contacta al soporte técnico.'
        }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error in download PDF route:', error);
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Error interno del servidor',
        message: 'No se pudo descargar el documento.'
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}