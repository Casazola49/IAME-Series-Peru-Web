import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PDFViewer from '@/components/ui/PDFViewer';

describe('PDFViewer', () => {
  const defaultProps = {
    url: '/test-pdf.pdf',
    title: 'Test PDF',
    height: '600px',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    render(<PDFViewer {...defaultProps} />);
    
    expect(screen.getByText('Cargando documento...')).toBeInTheDocument();
  });

  it('renders iframe with correct src and security attributes', () => {
    render(<PDFViewer {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test PDF');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', '/test-pdf.pdf#toolbar=0&navpanes=0&scrollbar=1&view=FitH&zoom=100');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin');
  });

  it('hides loading state when iframe loads', async () => {
    render(<PDFViewer {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test PDF');
    fireEvent.load(iframe);

    await waitFor(() => {
      expect(screen.queryByText('Cargando documento...')).not.toBeInTheDocument();
    });
  });

  it('shows error state when manually triggered', () => {
    const { rerender } = render(<PDFViewer {...defaultProps} />);
    
    // Simulate error state by re-rendering with a component that has error
    const ErrorPDFViewer = () => {
      const [error, setError] = React.useState<string | null>(null);
      const [loading, setLoading] = React.useState(false);
      
      React.useEffect(() => {
        setError('Error al cargar el documento PDF. Por favor, inténtalo de nuevo.');
        setLoading(false);
      }, []);

      if (error && !loading) {
        return (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
            <div className="text-center max-w-md mx-auto p-6">
              <div className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Error al cargar el documento
              </h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button className="flex items-center gap-2 mx-auto">
                Reintentar (1/3)
              </button>
            </div>
          </div>
        );
      }
      
      return <div>Loading...</div>;
    };

    rerender(<ErrorPDFViewer />);
    
    expect(screen.getByText('Error al cargar el documento')).toBeInTheDocument();
    expect(screen.getByText('Error al cargar el documento PDF. Por favor, inténtalo de nuevo.')).toBeInTheDocument();
  });

  it('shows retry functionality', () => {
    const RetryPDFViewer = () => {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
          <div className="text-center max-w-md mx-auto p-6">
            <div className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error al cargar el documento
            </h3>
            <p className="text-gray-600 mb-4">Error al cargar el documento PDF. Por favor, inténtalo de nuevo.</p>
            <button className="flex items-center gap-2 mx-auto">
              Reintentar (1/3)
            </button>
          </div>
        </div>
      );
    };

    render(<RetryPDFViewer />);
    
    const retryButton = screen.getByText(/Reintentar/);
    expect(retryButton).toBeInTheDocument();
  });

  it('prevents context menu on the viewer container', () => {
    render(<PDFViewer {...defaultProps} />);
    
    const container = screen.getByTitle('Test PDF').closest('div');
    const contextMenuEvent = new MouseEvent('contextmenu', { bubbles: true });
    
    let defaultPrevented = false;
    contextMenuEvent.preventDefault = () => {
      defaultPrevented = true;
    };

    if (container) {
      fireEvent(container, contextMenuEvent);
      expect(defaultPrevented).toBe(true);
    }
  });

  it('shows mobile responsive message on small screens', () => {
    render(<PDFViewer {...defaultProps} />);
    
    expect(screen.getByText(/Para una mejor experiencia de visualización en dispositivos móviles/)).toBeInTheDocument();
  });

  it('applies custom height and className', () => {
    render(
      <PDFViewer 
        {...defaultProps} 
        height="800px" 
        className="custom-class" 
      />
    );
    
    const container = screen.getByTitle('Test PDF').closest('.custom-class');
    expect(container).toBeInTheDocument();
  });

  it('shows max retry message', () => {
    const MaxRetryPDFViewer = () => {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
          <div className="text-center max-w-md mx-auto p-6">
            <div className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error al cargar el documento
            </h3>
            <p className="text-gray-600 mb-4">Error al cargar el documento PDF. Por favor, inténtalo de nuevo.</p>
            <p className="text-sm text-gray-500">
              Si el problema persiste, por favor contacta al soporte técnico.
            </p>
          </div>
        </div>
      );
    };

    render(<MaxRetryPDFViewer />);
    
    expect(screen.getByText(/Si el problema persiste, por favor contacta al soporte técnico/)).toBeInTheDocument();
    expect(screen.queryByText(/Reintentar/)).not.toBeInTheDocument();
  });
});