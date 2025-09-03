import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  category: string;
  timestamp: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactFormData = await request.json();

    // Validate required fields
    const { name, email, subject, message, category } = body;
    
    if (!name || !email || !subject || !message || !category) {
      return NextResponse.json(
        { error: 'Todos los campos requeridos deben ser completados' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Formato de email inválido' },
        { status: 400 }
      );
    }

    // Validate message length
    if (message.length < 10) {
      return NextResponse.json(
        { error: 'El mensaje debe tener al menos 10 caracteres' },
        { status: 400 }
      );
    }

    // Store in Firestore
    const contactData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: body.phone?.trim() || null,
      subject: subject.trim(),
      message: message.trim(),
      category,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ipAddress: request.headers.get('x-forwarded-for') || 
                 request.headers.get('x-real-ip') || 
                 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    };

    const docRef = await addDoc(collection(db, 'contacts'), contactData);

    // In a real application, you would also send an email notification here
    // For now, we'll just log the submission
    console.log('Contact form submission:', {
      id: docRef.id,
      name,
      email,
      subject,
      category
    });

    // You could integrate with email services like:
    // - SendGrid
    // - Nodemailer with SMTP
    // - AWS SES
    // - Resend
    // Example with a hypothetical email service:
    /*
    try {
      await sendEmail({
        to: 'info@iameseriespe.com',
        subject: `Nueva consulta: ${subject}`,
        template: 'contact-form',
        data: {
          name,
          email,
          phone: body.phone,
          subject,
          message,
          category
        }
      });

      // Send confirmation email to user
      await sendEmail({
        to: email,
        subject: 'Confirmación de recepción - IAME Series Perú',
        template: 'contact-confirmation',
        data: {
          name,
          subject
        }
      });
    } catch (emailError) {
      console.error('Error sending email:', emailError);
      // Don't fail the request if email fails
    }
    */

    return NextResponse.json(
      { 
        success: true, 
        message: 'Mensaje enviado correctamente',
        id: docRef.id 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error processing contact form:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor. Por favor intenta nuevamente.' },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Método no permitido' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Método no permitido' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Método no permitido' },
    { status: 405 }
  );
}