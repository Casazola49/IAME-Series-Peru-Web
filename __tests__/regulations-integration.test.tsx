/**
 * Regulations Page Integration Tests
 * 
 * Basic tests to verify the regulations page structure and functionality
 */

import { describe, it, expect } from '@jest/globals';

// Mock Firebase functions
jest.mock('firebase/storage', () => ({
  getStorage: jest.fn(),
  ref: jest.fn(),
  getDownloadURL: jest.fn(),
}));

// Mock Next.js Request/Response
global.Request = jest.fn();
global.Response = jest.fn();

// Mock the components to avoid DOM issues
jest.mock('@/components/ui/PDFViewer', () => {
  return function MockPDFViewer() {
    return <div data-testid="pdf-viewer">PDF Viewer Mock</div>;
  };
});

jest.mock('lucide-react', () => ({
  Download: () => <div>Download Icon</div>,
  FileText: () => <div>FileText Icon</div>,
  AlertCircle: () => <div>AlertCircle Icon</div>,
  Loader2: () => <div>Loader2 Icon</div>,
  RefreshCw: () => <div>RefreshCw Icon</div>,
}));

describe('Regulations Page', () => {
  it('should have the regulations page component', async () => {
    const RegulationsPage = await import('@/app/(public)/reglamentos/page');
    expect(RegulationsPage.default).toBeDefined();
  });

  it('should have the regulations client component', async () => {
    const RegulationsClient = await import('@/app/(public)/reglamentos/RegulationsClient');
    expect(RegulationsClient.default).toBeDefined();
  });

  it('should have the PDF viewer component', async () => {
    const PDFViewer = await import('@/components/ui/PDFViewer');
    expect(PDFViewer.default).toBeDefined();
  });

  it('should have the API routes for PDF handling', async () => {
    const embeddedRoute = await import('@/app/api/regulations/embedded/route');
    const downloadRoute = await import('@/app/api/regulations/download/route');
    
    expect(embeddedRoute.GET).toBeDefined();
    expect(downloadRoute.GET).toBeDefined();
  });

  it('should export metadata from the page', async () => {
    const RegulationsPage = await import('@/app/(public)/reglamentos/page');
    expect(RegulationsPage.metadata).toBeDefined();
    expect(RegulationsPage.metadata.title).toContain('Reglamentos');
  });
});