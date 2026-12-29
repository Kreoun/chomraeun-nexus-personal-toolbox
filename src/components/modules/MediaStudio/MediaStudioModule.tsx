import React, { useState } from 'react';
import { FileText, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { PDFToolkit } from './PDFToolkit';
import { ImageStudio } from './ImageStudio';

interface MediaStudioModuleProps {
  onUseAsAppLogo?: (dataUrl: string) => void;
  onUseAsProfilePhoto?: (dataUrl: string) => void;
}

export const MediaStudioModule: React.FC<MediaStudioModuleProps> = ({
  onUseAsAppLogo,
  onUseAsProfilePhoto,
}) => {
  const [section, setSection] = useState<'pdf' | 'image'>('pdf');

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 icon-emblem shrink-0"
            style={{ '--card-accent': section === 'pdf' ? '#f43f5e' : '#22d3ee' } as React.CSSProperties}
          >
            {section === 'pdf' ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-100 tracking-tight">
              PDF & Image Power Studio
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>100% private in-browser engine · Files never leave your device</span>
            </p>
          </div>
        </div>

        <div className="tab-strip self-start md:self-auto">
          <button
            type="button"
            data-active={section === 'pdf'}
            onClick={() => setSection('pdf')}
            className="tab-btn"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Power Tools (6)</span>
          </button>
          <button
            type="button"
            data-active={section === 'image'}
            onClick={() => setSection('image')}
            className="tab-btn"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Image Studio (Batch + Editor + Icons)</span>
          </button>
        </div>
      </div>

      {section === 'pdf' ? (
        <PDFToolkit />
      ) : (
        <ImageStudio
          onUseAsAppLogo={onUseAsAppLogo}
          onUseAsProfilePhoto={onUseAsProfilePhoto}
        />
      )}
    </div>
  );
};
