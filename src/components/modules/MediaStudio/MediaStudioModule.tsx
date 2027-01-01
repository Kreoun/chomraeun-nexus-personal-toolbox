import React, { useState, useEffect } from 'react';
import { FileText, Image as ImageIcon, ShieldCheck, ScanText } from 'lucide-react';
import { PDFToolkit } from './PDFToolkit';
import { ImageStudio } from './ImageStudio';
import { OcrExtractor } from './OcrExtractor';
import { Note } from '../../../types';

export type MediaStudioSection = 'pdf' | 'image' | 'ocr';

interface MediaStudioModuleProps {
  onUseAsAppLogo?: (dataUrl: string) => void;
  onUseAsProfilePhoto?: (dataUrl: string) => void;
  onSaveToNotes?: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialSection?: MediaStudioSection;
  initialFiles?: File[];
  onClearInitialFiles?: () => void;
}

export const MediaStudioModule: React.FC<MediaStudioModuleProps> = ({
  onUseAsAppLogo,
  onUseAsProfilePhoto,
  onSaveToNotes,
  initialSection,
  initialFiles,
  onClearInitialFiles,
}) => {
  const [section, setSection] = useState<MediaStudioSection>(initialSection || 'pdf');

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  const firstFile = initialFiles && initialFiles.length > 0 ? initialFiles[0] : null;
  const imageFiles =
    initialFiles && initialFiles.length > 0
      ? initialFiles.filter((f) => f.type.startsWith('image/'))
      : undefined;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 icon-emblem shrink-0"
            style={{
              '--card-accent':
                section === 'pdf' ? '#f43f5e' : section === 'ocr' ? '#10b981' : '#22d3ee',
            } as React.CSSProperties}
          >
            {section === 'pdf' ? (
              <FileText className="w-5 h-5" />
            ) : section === 'ocr' ? (
              <ScanText className="w-5 h-5" />
            ) : (
              <ImageIcon className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-100 title-3d tracking-tight">
              PDF & Image Power Studio
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>100% private in-browser engine · Files never leave your device</span>
            </p>
          </div>
        </div>

        <div className="tab-strip self-start md:self-auto overflow-x-auto no-scrollbar max-w-full">
          <button
            type="button"
            data-active={section === 'pdf'}
            onClick={() => setSection('pdf')}
            className="tab-btn"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Tools (6)</span>
          </button>
          <button
            type="button"
            data-active={section === 'image'}
            onClick={() => setSection('image')}
            className="tab-btn"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Image Studio</span>
          </button>
          <button
            type="button"
            data-active={section === 'ocr'}
            onClick={() => setSection('ocr')}
            className="tab-btn"
          >
            <ScanText className="w-3.5 h-3.5" />
            <span>OCR Extractor (EN + ខ្មែរ)</span>
          </button>
        </div>
      </div>

      {section === 'pdf' && <PDFToolkit />}
      {section === 'image' && (
        <ImageStudio
          onUseAsAppLogo={onUseAsAppLogo}
          onUseAsProfilePhoto={onUseAsProfilePhoto}
          initialBatchFiles={section === 'image' ? imageFiles : undefined}
          onClearInitialFiles={onClearInitialFiles}
        />
      )}
      {section === 'ocr' && (
        <OcrExtractor
          initialFile={section === 'ocr' ? firstFile : null}
          onClearInitialFile={onClearInitialFiles}
          onSaveToNotes={onSaveToNotes}
        />
      )}
    </div>
  );
};
