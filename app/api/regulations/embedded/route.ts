import { NextRequest, NextResponse } from 'next/server';
import { ref, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';

export async function GET(_request: NextRequest) {
  try {
    // Get the embedded PDF from Firebase Storage
    const pdfRef = ref(storage, 'pdfs/regulations/embedded-regulations.pdf');
    
    try {
      const downloadURL = await getDownloadURL(pdfRef);
      
      // Fetch the PDF from Firebase Storage
      const response = await fetch(downloadURL);
      
      if (!response.ok) {
        throw new Error('Failed to fetch PDF from storage');
      }

      const pdfBuffer = await response.arrayBuffer();

      // Return the PDF with security headers
      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="regulations-embedded.pdf"',
          // Security headers to prevent caching and downloading
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'SAMEORIGIN',
          // Prevent right-click save
          'Content-Security-Policy': "default-src 'self'; object-src 'none';",
        },
      });
    } catch (storageError) {
      console.error('Error fetching PDF from Firebase Storage:', storageError);
      
      // Fallback: serve a sample PDF or error message
      return new NextResponse(
        JSON.stringify({ 
          error: 'PDF no disponible temporalmente',
          message: 'El documento está siendo actualizado. Por favor, inténtalo más tarde.'
        }),
        {
          status: 503,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  } catch (error) {
    console.error('Error in embedded PDF route:', error);
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Error interno del servidor',
        message: 'No se pudo cargar el documento.'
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