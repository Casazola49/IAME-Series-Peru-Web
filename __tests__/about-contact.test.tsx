import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { jest } from '@jest/globals';
import AboutClient from '../app/(public)/quienes-somos/AboutClient';
import ContactClient from '../app/(public)/contactanos/ContactClient';
import ContactForm from '../app/(public)/contactanos/ContactForm';

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: 'div',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    p: 'p',
    a: 'a',
  },
}));

// Mock ResponsiveImage component
jest.mock('../components/ui/ResponsiveImage', () => ({
  ResponsiveImage: ({ alt, ...props }: any) => <img alt={alt} {...props} />,
}));

// Mock Card component
jest.mock('../components/ui/Card', () => ({
  Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

// Mock Button component
jest.mock('../components/ui/Button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));

// Mock Input component
jest.mock('../components/ui/Input', () => ({
  Input: (props: any) => <input {...props} />,
}));

// Mock fetch for contact form
global.fetch = jest.fn();

describe('About Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders about page with all sections', () => {
    render(<AboutClient />);
    
    // Check main sections
    expect(screen.getByText('Quiénes Somos')).toBeInTheDocument();
    expect(screen.getByText('Nuestra Misión')).toBeInTheDocument();
    expect(screen.getByText('Nuestra Visión')).toBeInTheDocument();
    expect(screen.getByText('Nuestra Historia')).toBeInTheDocument();
    expect(screen.getByText('Nuestro Equipo')).toBeInTheDocument();
    expect(screen.getByText('Nuestros Valores')).toBeInTheDocument();
  });

  it('displays mission and vision content', () => {
    render(<AboutClient />);
    
    expect(screen.getByText(/Promover y desarrollar el karting profesional en Perú/)).toBeInTheDocument();
    expect(screen.getByText(/Ser reconocidos como la serie de karting más prestigiosa/)).toBeInTheDocument();
  });

  it('shows timeline milestones', () => {
    render(<AboutClient />);
    
    expect(screen.getByText('2018')).toBeInTheDocument();
    expect(screen.getByText('Fundación')).toBeInTheDocument();
    expect(screen.getByText('2023')).toBeInTheDocument();
    expect(screen.getByText('Crecimiento Digital')).toBeInTheDocument();
  });

  it('displays team members', () => {
    render(<AboutClient />);
    
    expect(screen.getByText('Carlos Rodriguez')).toBeInTheDocument();
    expect(screen.getByText('Director General')).toBeInTheDocument();
    expect(screen.getByText('María González')).toBeInTheDocument();
    expect(screen.getByText('Directora de Operaciones')).toBeInTheDocument();
  });

  it('shows company values', () => {
    render(<AboutClient />);
    
    expect(screen.getByText('Excelencia')).toBeInTheDocument();
    expect(screen.getByText('Integridad')).toBeInTheDocument();
    expect(screen.getByText('Pasión')).toBeInTheDocument();
  });
});

describe('Contact Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders contact page with all sections', () => {
    render(<ContactClient />);
    
    expect(screen.getByText('Contáctanos')).toBeInTheDocument();
    expect(screen.getByText('Envíanos un Mensaje')).toBeInTheDocument();
    expect(screen.getByText('Información de Contacto')).toBeInTheDocument();
    expect(screen.getByText('Nuestra Ubicación')).toBeInTheDocument();
    expect(screen.getByText('Síguenos en Redes Sociales')).toBeInTheDocument();
    expect(screen.getByText('Preguntas Frecuentes')).toBeInTheDocument();
  });

  it('displays contact information', () => {
    render(<ContactClient />);
    
    expect(screen.getByText('info@iameseriespe.com')).toBeInTheDocument();
    expect(screen.getByText('+51 1 234-5678')).toBeInTheDocument();
    expect(screen.getByText('Av. Javier Prado Este 123')).toBeInTheDocument();
    expect(screen.getByText('San Isidro, Lima 15036')).toBeInTheDocument();
  });

  it('shows FAQ section', () => {
    render(<ContactClient />);
    
    expect(screen.getByText('¿Cómo puedo participar en IAME Series Perú?')).toBeInTheDocument();
    expect(screen.getByText('¿Cuál es el costo de participación?')).toBeInTheDocument();
  });

  it('includes embedded map', () => {
    render(<ContactClient />);
    
    const iframe = screen.getByTitle('Ubicación IAME Series Perú');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src');
  });
});

describe('Contact Form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (fetch as jest.MockedFunction<typeof fetch>).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, message: 'Mensaje enviado correctamente' }),
    } as Response);
  });

  it('renders all form fields', () => {
    render(<ContactForm />);
    
    expect(screen.getByLabelText(/Nombre Completo/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Teléfono/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Categoría de Consulta/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Asunto/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mensaje/)).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(<ContactForm />);
    
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('El nombre es requerido')).toBeInTheDocument();
      expect(screen.getByText('El email es requerido')).toBeInTheDocument();
      expect(screen.getByText('El asunto es requerido')).toBeInTheDocument();
      expect(screen.getByText('El mensaje es requerido')).toBeInTheDocument();
    });
  });

  it('validates email format', async () => {
    render(<ContactForm />);
    
    const emailInput = screen.getByLabelText(/Email/);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Por favor ingresa un email válido')).toBeInTheDocument();
    });
  });

  it('validates minimum field lengths', async () => {
    render(<ContactForm />);
    
    const nameInput = screen.getByLabelText(/Nombre Completo/);
    const subjectInput = screen.getByLabelText(/Asunto/);
    const messageInput = screen.getByLabelText(/Mensaje/);
    
    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.change(subjectInput, { target: { value: 'Hi' } });
    fireEvent.change(messageInput, { target: { value: 'Short' } });
    
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('El nombre debe tener al menos 2 caracteres')).toBeInTheDocument();
      expect(screen.getByText('El asunto debe tener al menos 5 caracteres')).toBeInTheDocument();
      expect(screen.getByText('El mensaje debe tener al menos 10 caracteres')).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    render(<ContactForm />);
    
    // Fill form with valid data
    fireEvent.change(screen.getByLabelText(/Nombre Completo/), {
      target: { value: 'Juan Pérez' }
    });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'juan@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/Asunto/), {
      target: { value: 'Consulta sobre eventos' }
    });
    fireEvent.change(screen.getByLabelText(/Mensaje/), {
      target: { value: 'Me gustaría obtener más información sobre los próximos eventos.' }
    });
    
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: expect.stringContaining('juan@example.com'),
      });
    });
  });

  it('shows success message after submission', async () => {
    render(<ContactForm />);
    
    // Fill and submit form
    fireEvent.change(screen.getByLabelText(/Nombre Completo/), {
      target: { value: 'Juan Pérez' }
    });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'juan@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/Asunto/), {
      target: { value: 'Consulta sobre eventos' }
    });
    fireEvent.change(screen.getByLabelText(/Mensaje/), {
      target: { value: 'Me gustaría obtener más información sobre los próximos eventos.' }
    });
    
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('¡Mensaje Enviado!')).toBeInTheDocument();
      expect(screen.getByText(/Gracias por contactarnos/)).toBeInTheDocument();
    });
  });

  it('handles submission errors', async () => {
    (fetch as jest.MockedFunction<typeof fetch>).mockRejectedValue(
      new Error('Network error')
    );
    
    render(<ContactForm />);
    
    // Fill and submit form
    fireEvent.change(screen.getByLabelText(/Nombre Completo/), {
      target: { value: 'Juan Pérez' }
    });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'juan@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/Asunto/), {
      target: { value: 'Consulta sobre eventos' }
    });
    fireEvent.change(screen.getByLabelText(/Mensaje/), {
      target: { value: 'Me gustaría obtener más información sobre los próximos eventos.' }
    });
    
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/Hubo un error al enviar tu mensaje/)).toBeInTheDocument();
    });
  });

  it('clears errors when user starts typing', async () => {
    render(<ContactForm />);
    
    // Trigger validation error
    const submitButton = screen.getByText('Enviar Mensaje');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('El nombre es requerido')).toBeInTheDocument();
    });
    
    // Start typing in name field
    const nameInput = screen.getByLabelText(/Nombre Completo/);
    fireEvent.change(nameInput, { target: { value: 'J' } });
    
    // Error should be cleared
    expect(screen.queryByText('El nombre es requerido')).not.toBeInTheDocument();
  });
});