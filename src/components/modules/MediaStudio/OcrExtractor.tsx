import React, { useState, useRef, useEffect } from 'react';
import {
  ScanText,
  Upload,
  Copy,
  Check,
  Download,
  Loader2,
  X,
  FileText,
  BookOpenCheck,
  Trash2,
  Languages,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker, Worker as TesseractWorker } from 'tesseract.js';
import { downloadBlob, formatBytes, parsePageRanges } from './pdfEngine';
import { Note } from '../../../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

type OcrLang = 'eng' | 'khm' | 'eng+khm';
type OcrMode = 'ocr' | 'pdfText';

interface PageResult {
  pageLabel: string;
  text: string;
  confidence?: number;
}

interface OcrExtractorProps {
  initialFile?: File | null;
  onClearInitialFile?: () => void;
  onSaveToNotes?: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const OcrExtractor: React.FC<OcrExtractorProps> = ({
  initialFile,
  onClearInitialFile,
  onSaveToNotes,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef(false);
  const workerRef = useRef<TesseractWorker | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPdf, setIsPdf] = useState(false);
  const [pdfPageCount, setPdfPageCount] = useState<number>(0);
  const [pageRange, setPageRange] = useState('');
  const [ocrLang, setOcrLang] = useState<OcrLang>('eng');
  const [mode, setMode] = useState<OcrMode>('ocr');
  const [renderScale, setRenderScale] = useState<number>(2);
  const [isDragging, setIsDragging] = useState(false);

  const [running, setRunning] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressPct, setProgressPct] = useState(0);

  const [pages, setPages] = useState<PageResult[]>([]);
  const [combinedText, setCombinedText] = useState('');
  const [activePageTab, setActivePageTab] = useState<number | 'all'>('all');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (workerRef.current) {
        workerRef.current.terminate().catch(() => undefined);
      }
    };
  }, [previewUrl]);

  const loadFile = async (selected: File | undefined) => {
    if (!selected) return;
    setErrorMsg(null);
    setPages([]);
    setCombinedText('');
    setActivePageTab('all');

    const pdfCheck = selected.type === 'application/pdf' || selected.name.toLowerCase().endsWith('.pdf');
    const imgCheck = selected.type.startsWith('image/');
    if (!pdfCheck && !imgCheck) {
      setErrorMsg('Please drop a PDF document or an image file (PNG, JPG, WebP, BMP, TIFF).');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setIsPdf(pdfCheck);

    if (pdfCheck) {
      setPreviewUrl(null);
      try {
        const buf = await selected.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        setPdfPageCount(pdf.numPages);
        setPageRange(pdf.numPages > 5 ? '1-5' : `1-${pdf.numPages}`);
        setMode('ocr');
      } catch {
        setErrorMsg('Could not inspect that PDF file.');
        setPdfPageCount(0);
      }
    } else {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
      setPdfPageCount(1);
      setPageRange('');
      setMode('ocr');
    }
  };

  useEffect(() => {
    if (initialFile) {
      loadFile(initialFile);
      onClearInitialFile?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  const stopExtraction = async () => {
    cancelRef.current = true;
    if (workerRef.current) {
      try {
        await workerRef.current.terminate();
      } catch {
        // ignore termination race
      }
      workerRef.current = null;
    }
    setRunning(false);
    setProgressLabel('Cancelled');
  };

  const runExtraction = async () => {
    if (!file) return;
    setErrorMsg(null);
    setPages([]);
    setCombinedText('');
    setActivePageTab('all');
    cancelRef.current = false;
    setRunning(true);
    setProgressPct(2);

    try {
      // Fast path: extract embedded digital text layer from PDF (instant, offline, zero OCR download)
      if (isPdf && mode === 'pdfText') {
        setProgressLabel('Reading embedded PDF text layer…');
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        const indices = parsePageRanges(pageRange, pdf.numPages);
        const extracted: PageResult[] = [];

        for (let i = 0; i < indices.length; i++) {
          if (cancelRef.current) break;
          const pNum = indices[i] + 1;
          setProgressLabel(`Extracting page ${pNum} (${i + 1}/${indices.length})…`);
          setProgressPct(Math.round(((i + 1) / Math.max(1, indices.length)) * 100));
          const page = await pdf.getPage(pNum);
          const textContent = await page.getTextContent();
          const lineText = textContent.items
            .map((it) => ('str' in it ? it.str : ''))
            .join(' ')
            .replace(/\s{2,}/g, ' ')
            .trim();
          extracted.push({
            pageLabel: `Page ${pNum}`,
            text: lineText || '(No embedded text found on this page — try Scan OCR mode instead.)',
          });
        }

        setPages(extracted);
        setCombinedText(
          extracted.length > 1
            ? extracted.map((p) => `--- ${p.pageLabel} ---\n${p.text}`).join('\n\n')
            : extracted[0]?.text || ''
        );
        setRunning(false);
        flash(`Extracted text from ${extracted.length} PDF page${extracted.length === 1 ? '' : 's'}.`);
        return;
      }

      // Full optical OCR path via Tesseract.js (supports English, Khmer, or both!)
      setProgressLabel(`Loading ${ocrLang === 'khm' ? 'Khmer' : ocrLang === 'eng+khm' ? 'English + Khmer' : 'English'} OCR engine…`);
      setProgressPct(8);

      const worker = await createWorker(ocrLang, 1, {
        logger: (m) => {
          if (cancelRef.current) return;
          if (m.status === 'recognizing text') {
            setProgressPct((prev) => Math.max(prev, Math.round(m.progress * 100)));
          } else if (m.status) {
            setProgressLabel(m.status.charAt(0).toUpperCase() + m.status.slice(1) + '…');
          }
        },
      });
      workerRef.current = worker;

      const results: PageResult[] = [];

      if (isPdf) {
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        const indices = parsePageRanges(pageRange, pdf.numPages);
        if (indices.length === 0) {
          throw new Error('No valid pages selected in page range.');
        }

        for (let i = 0; i < indices.length; i++) {
          if (cancelRef.current) break;
          const pNum = indices[i] + 1;
          setProgressLabel(`Scanning page ${pNum} (${i + 1}/${indices.length})…`);
          setProgressPct(Math.round((i / indices.length) * 100));

          const page = await pdf.getPage(pNum);
          const viewport = page.getViewport({ scale: renderScale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          }

          const { data } = await worker.recognize(canvas);
          if (cancelRef.current) break;
          results.push({
            pageLabel: `Page ${pNum}`,
            text: data.text.trim(),
            confidence: Math.round(data.confidence),
          });
          setProgressPct(Math.round(((i + 1) / indices.length) * 100));
        }
      } else {
        setProgressLabel('Recognizing text in picture…');
        const { data } = await worker.recognize(file);
        results.push({
          pageLabel: 'Image',
          text: data.text.trim(),
          confidence: Math.round(data.confidence),
        });
      }

      if (workerRef.current) {
        await workerRef.current.terminate();
        workerRef.current = null;
      }

      if (!cancelRef.current) {
        setPages(results);
        setCombinedText(
          results.length > 1
            ? results.map((p) => `--- ${p.pageLabel} ---\n${p.text}`).join('\n\n')
            : results[0]?.text || ''
        );
        setProgressPct(100);
        const charCount = results.reduce((sum, r) => sum + r.text.length, 0);
        flash(`OCR finished: ${charCount.toLocaleString()} characters extracted.`);
      }
    } catch (err) {
      if (!cancelRef.current) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'OCR failed. Make sure your internet connection is active once to download the language model.'
        );
      }
    } finally {
      setRunning(false);
    }
  };

  const activeText =
    activePageTab === 'all' ? combinedText : pages[activePageTab]?.text ?? '';

  const wordCount = activeText.trim() ? activeText.trim().split(/\s+/).length : 0;

  const handleCopy = async () => {
    if (!activeText.trim()) return;
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      flash('Copied extracted text to clipboard.');
    } catch {
      flash('Could not access clipboard.');
    }
  };

  const handleDownload = (ext: 'txt' | 'md') => {
    if (!activeText.trim() || !file) return;
    const stem = file.name.replace(/\.[^.]+$/, '') || 'ocr_output';
    const content = ext === 'md' ? `# Extracted Text: ${file.name}\n\n${activeText}` : activeText;
    const mime = ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    downloadBlob(new Blob([content], { type: mime }), `${stem}_ocr.${ext}`);
    flash(`Downloaded ${stem}_ocr.${ext}`);
  };

  const handleSaveNote = () => {
    if (!onSaveToNotes || !activeText.trim() || !file) return;
    onSaveToNotes({
      title: `OCR: ${file.name}`,
      category: 'Reference',
      folder: 'OCR Scans',
      content: activeText,
      tags: ['ocr', isPdf ? 'pdf' : 'image', ocrLang === 'khm' ? 'khmer' : ocrLang === 'eng+khm' ? 'bilingual' : 'english'],
      pinned: false,
    });
    flash('Saved extracted text to Knowledge Notes!');
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="px-4 py-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 text-xs text-rose-200 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-300 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-5 items-start">
        {/* Controls Column */}
        <div className="vault-card space-y-4 text-xs">
          <div className="relative z-10 flex items-center justify-between">
            <span className="font-semibold text-zinc-100 flex items-center gap-2">
              <ScanText className="w-4 h-4 text-emerald-400" />
              OCR Settings
            </span>
            {file && (
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPages([]);
                  setCombinedText('');
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
                className="text-rose-400 hover:underline flex items-center gap-1 cursor-pointer text-[11px]"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              loadFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`relative z-10 p-5 rounded-xl border-2 border-dashed text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-emerald-400 bg-emerald-500/10'
                : 'border-zinc-700 hover:border-emerald-400/70 bg-zinc-950/70'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => {
                loadFile(e.target.files?.[0]);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="hidden"
            />
            <Upload className="w-6 h-6 mx-auto mb-1.5 text-emerald-400" />
            <div className="font-semibold text-zinc-100">
              {file ? file.name : 'Drop PDF or Picture for OCR'}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              {file
                ? `${formatBytes(file.size)} · ${isPdf ? `${pdfPageCount} PDF page${pdfPageCount === 1 ? '' : 's'}` : 'Image file'}`
                : 'PNG, JPG, WebP, BMP, TIFF, or PDF'}
            </div>
          </div>

          {/* PDF Extraction Mode */}
          {isPdf && (
            <div className="relative z-10 space-y-2 pt-2 border-t border-zinc-800">
              <div className="text-[11px] text-zinc-400">PDF Extraction Method</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('ocr')}
                  className={`py-1.5 px-2 rounded-lg border font-medium cursor-pointer ${
                    mode === 'ocr' ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  Scan OCR (Images)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('pdfText')}
                  className={`py-1.5 px-2 rounded-lg border font-medium cursor-pointer ${
                    mode === 'pdfText' ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  Fast Text Layer
                </button>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Page Range (e.g. 1-3, 5)
                </label>
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder={`1-${Math.max(1, pdfPageCount)}`}
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-mono"
                />
              </div>
            </div>
          )}

          {/* Language Picker */}
          {(!isPdf || mode === 'ocr') && (
            <div className="relative z-10 space-y-2 pt-2 border-t border-zinc-800">
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-emerald-400" />
                <span>Recognition Language</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'eng', label: 'English' },
                  { id: 'khm', label: 'ខ្មែរ (Khmer)' },
                  { id: 'eng+khm', label: 'EN + ខ្មែរ' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOcrLang(opt.id as OcrLang)}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      ocrLang === opt.id
                        ? 'btn-accent border-transparent'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {isPdf && (
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                    <span>Scan Sharpness</span>
                    <span className="font-mono">{renderScale}×</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1.5, 2, 2.5].map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => setRenderScale(sc)}
                        className={`py-1 rounded border text-[11px] font-mono cursor-pointer ${
                          renderScale === sc
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        {sc === 1.5 ? 'Fast 1.5×' : sc === 2 ? 'HD 2×' : 'Crisp 2.5×'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                Runs privately in your browser. The first run downloads the selected language file once and caches it locally.
              </p>
            </div>
          )}

          {/* Action button */}
          <div className="relative z-10 flex gap-2">
            <button
              type="button"
              disabled={!file || running}
              onClick={runExtraction}
              className="flex-1 py-2.5 font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ScanText className="w-3.5 h-3.5" />}
              {running ? 'Extracting…' : 'Extract Text'}
            </button>
            {running && (
              <button
                type="button"
                onClick={stopExtraction}
                className="px-3 py-2 rounded-lg bg-zinc-900 border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                title="Stop OCR"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {running && (
            <div className="relative z-10 space-y-1.5">
              <div className="flex justify-between text-[11px] text-zinc-300">
                <span className="truncate">{progressLabel}</span>
                <span className="font-mono text-emerald-400 shrink-0 ml-2">{progressPct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-200"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
            </div>
          )}

          {/* Image preview if image loaded */}
          {previewUrl && (
            <div className="relative z-10 rounded-lg border border-zinc-800 overflow-hidden bg-zinc-950">
              <img src={previewUrl} alt={file?.name || 'Source'} className="w-full max-h-56 object-contain" />
            </div>
          )}
        </div>

        {/* Output Editor Column */}
        <div className="vault-card space-y-4">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                Extracted Text
              </h3>
              <div className="text-[11px] text-zinc-400 mt-0.5 font-mono tabular-nums">
                {activeText.length.toLocaleString()} chars · {wordCount.toLocaleString()} words
                {pages.length === 1 && pages[0].confidence !== undefined && ` · ${pages[0].confidence}% confidence`}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={!activeText.trim()}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-zinc-200 cursor-pointer disabled:opacity-40"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                disabled={!activeText.trim()}
                onClick={() => handleDownload('txt')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-zinc-200 cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                .txt
              </button>
              <button
                type="button"
                disabled={!activeText.trim()}
                onClick={() => handleDownload('md')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-zinc-200 cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5 text-purple-400" />
                .md
              </button>
              {onSaveToNotes && (
                <button
                  type="button"
                  disabled={!activeText.trim()}
                  onClick={handleSaveNote}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  Save to Notes
                </button>
              )}
            </div>
          </div>

          {/* Multi-page tabs */}
          {pages.length > 1 && (
            <div className="relative z-10 tab-strip overflow-x-auto no-scrollbar max-w-full">
              <button
                type="button"
                data-active={activePageTab === 'all'}
                onClick={() => setActivePageTab('all')}
                className="tab-btn"
              >
                <span>All ({pages.length})</span>
              </button>
              {pages.map((p, idx) => (
                <button
                  key={p.pageLabel}
                  type="button"
                  data-active={activePageTab === idx}
                  onClick={() => setActivePageTab(idx)}
                  className="tab-btn"
                >
                  <span>
                    {p.pageLabel}
                    {p.confidence !== undefined ? ` · ${p.confidence}%` : ''}
                  </span>
                </button>
              ))}
            </div>
          )}

          <textarea
            value={activeText}
            onChange={(e) => {
              const val = e.target.value;
              if (activePageTab === 'all') {
                setCombinedText(val);
              } else {
                setPages((prev) =>
                  prev.map((p, idx) => (idx === activePageTab ? { ...p, text: val } : p))
                );
              }
            }}
            placeholder={
              file
                ? 'Click "Extract Text" to scan your document in English, Khmer, or both.'
                : 'Upload a scanned PDF, receipt, screenshot, or document photo to extract editable text.'
            }
            className="relative z-10 w-full min-h-[420px] p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 leading-relaxed focus:outline-none focus:border-emerald-400 resize-y"
          />
        </div>
      </div>
    </div>
  );
};
