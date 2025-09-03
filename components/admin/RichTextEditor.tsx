'use client';

import React, { useState, useRef } from 'react';
import Button from '@/components/ui/Button';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export default function RichTextEditor({ value, onChange, error }: RichTextEditorProps) {
  const [isPreview, setIsPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertText = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
    onChange(newText);

    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const formatButtons = [
    { label: 'B', action: () => insertText('**', '**'), title: 'Negrita' },
    { label: 'I', action: () => insertText('*', '*'), title: 'Cursiva' },
    { label: 'H1', action: () => insertText('# '), title: 'Título 1' },
    { label: 'H2', action: () => insertText('## '), title: 'Título 2' },
    { label: 'H3', action: () => insertText('### '), title: 'Título 3' },
    { label: 'Link', action: () => insertText('[', '](url)'), title: 'Enlace' },
    { label: 'Lista', action: () => insertText('- '), title: 'Lista' },
    { label: 'Cita', action: () => insertText('> '), title: 'Cita' },
  ];

  const renderPreview = (text: string) => {
    // Simple markdown-like rendering for preview
    return text
      .replace(/### (.*)/g, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
      .replace(/## (.*)/g, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>')
      .replace(/# (.*)/g, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-blue-600 underline">$1</a>')
      .replace(/^- (.*)/gm, '<li class="ml-4">• $1</li>')
      .replace(/^> (.*)/gm, '<blockquote class="border-l-4 border-gray-300 pl-4 italic">$1</blockquote>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="border border-gray-300 rounded-md overflow-hidden">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 p-2 flex flex-wrap gap-1">
        {formatButtons.map((button) => (
          <button
            key={button.label}
            type="button"
            onClick={button.action}
            title={button.title}
            className="px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-iame-blue"
          >
            {button.label}
          </button>
        ))}
        <div className="ml-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsPreview(!isPreview)}
          >
            {isPreview ? 'Editar' : 'Vista Previa'}
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[300px]">
        {isPreview ? (
          <div 
            className="p-4 prose max-w-none"
            dangerouslySetInnerHTML={{ __html: renderPreview(value) }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-[300px] p-4 border-0 resize-none focus:outline-none focus:ring-0"
            placeholder="Escribe el contenido del artículo aquí...

Puedes usar formato Markdown:
- **texto en negrita**
- *texto en cursiva*
- # Título principal
- ## Subtítulo
- [enlace](url)
- > cita
- - lista"
          />
        )}
      </div>

      {/* Help Text */}
      <div className="bg-gray-50 border-t border-gray-300 p-2 text-xs text-gray-600">
        Tip: Selecciona texto y usa los botones de formato, o escribe directamente en Markdown
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}