'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PDFViewer from '@/components/ui/PDFViewer';
import { Download, FileText, AlertCircle } from 'lucide-react';

export default function RegulationsClient() {
  const [isDownloading, setIsDownloading] = useState(false);

  // Sample PDF URLs - these would come from Firebase Storage in a real implementation
  const embeddedPdfUrl = '/api/regulations/embedded';
  const downloadPdfUrl = '/api/regulations/download';

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      
      // Create a temporary link to trigger download
      const response = await fetch(downloadPdfUrl);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'reglamentos-iame-series-peru.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error al descargar el documento. Por favor, inténtalo de nuevo.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Reglamentos Oficiales
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Consulta los reglamentos oficiales de IAME Series Perú. 
            Conoce las reglas de competencia, especificaciones técnicas y normativas vigentes.
          </p>
        </div>

        {/* Download Section */}
        <div className="mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Reglamento Oficial 2024
                  </h3>
                  <p className="text-gray-600">
                    Documento oficial con todas las reglas y especificaciones
                  </p>
                </div>
              </div>
              <Button
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {isDownloading ? 'Descargando...' : 'Descargar PDF'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Important Notice */}
        <div className="mb-8">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-amber-800 mb-1">
                  Importante
                </h4>
                <p className="text-amber-700 text-sm">
                  El documento mostrado a continuación es solo para consulta. 
                  Para obtener la versión oficial descargable, utiliza el botón de descarga superior.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <PDFViewer
            url={embeddedPdfUrl}
            title="Reglamentos IAME Series Perú"
            height="800px"
          />
        </div>

        {/* Additional Information */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Actualizaciones
            </h3>
            <p className="text-gray-600 mb-4">
              Los reglamentos se actualizan periódicamente. Asegúrate de consultar 
              la versión más reciente antes de cada competencia.
            </p>
            <p className="text-sm text-gray-500">
              Última actualización: Enero 2024
            </p>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Consultas
            </h3>
            <p className="text-gray-600 mb-4">
              ¿Tienes dudas sobre los reglamentos? Contacta con nuestro equipo 
              técnico para aclaraciones específicas.
            </p>
            <Button variant="outline" size="sm">
              Contactar Soporte
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}