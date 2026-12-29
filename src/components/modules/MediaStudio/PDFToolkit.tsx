import React, { useState, useRef } from 'react';
import {
  FileStack,
  Scissors,
  Image as ImageIcon,
  FilePlus,
  Stamp,
  Info,
  Upload,
  Download,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Trash2,
  Loader2,
  Check,
  AlertTriangle,
  Archive,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  convertPdfToImages,
  downloadAsZip,
  downloadBlob,
  downloadPdfBytes,
  formatBytes,
  imagesToPdf,
  inspectPdf,
  mergePdfFiles,
  organizePdfPages,
  PagePlanItem,
  PdfMetadataInfo,
  RenderedImageResult,
  renderPdfThumbnails,
  updatePdfMetadata,
  watermarkPdf,
} from './pdfEngine';

type PdfTab = 'merge' | 'organize' | 'pdf2img' | 'img2pdf' | 'watermark' | 'metadata';

export const PDFToolkit: React.FC = () => {
  const [tab, setTab] = useState<PdfTab>('merge');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  // Merge
  const mergeInputRef = useRef<HTMLInputElement>(null);
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);

  // Organize / Split / Rotate
  const orgInputRef = useRef<HTMLInputElement>(null);
  const [orgFile, setOrgFile] = useState<File | null>(null);
  const [orgPages, setOrgPages] = useState<PagePlanItem[]>([]);
  const [orgLoadingThumbs, setOrgLoadingThumbs] = useState(false);

  // PDF -> Images
  const p2iInputRef = useRef<HTMLInputElement>(null);
  const [p2iFile, setP2iFile] = useState<File | null>(null);
  const [p2iFormat, setP2iFormat] = useState<'png' | 'jpeg' | 'webp'>('png');
  const [p2iScale, setP2iScale] = useState<number>(2);
  const [p2iQuality, setP2iQuality] = useState<number>(0.92);
  const [p2iRange, setP2iRange] = useState<string>('');
  const [p2iProgress, setP2iProgress] = useState<string>('');
  const [p2iResults, setP2iResults] = useState<RenderedImageResult[]>([]);

  // Images -> PDF
  const i2pInputRef = useRef<HTMLInputElement>(null);
  const [i2pFiles, setI2pFiles] = useState<File[]>([]);
  const [i2pSize, setI2pSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [i2pOrient, setI2pOrient] = useState<'auto' | 'portrait' | 'landscape'>('auto');
  const [i2pMargin, setI2pMargin] = useState<number>(24);

  // Watermark
  const wmInputRef = useRef<HTMLInputElement>(null);
  const [wmFile, setWmFile] = useState<File | null>(null);
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmFontSize, setWmFontSize] = useState(42);
  const [wmOpacity, setWmOpacity] = useState(0.25);
  const [wmAngle, setWmAngle] = useState(40);
  const [wmColor, setWmColor] = useState('#dc2626');
  const [wmPos, setWmPos] = useState<'diagonal' | 'top' | 'bottom'>('diagonal');
  const [wmFirstOnly, setWmFirstOnly] = useState(false);

  // Metadata
  const metaInputRef = useRef<HTMLInputElement>(null);
  const [metaFile, setMetaFile] = useState<File | null>(null);
  const [metaInfo, setMetaInfo] = useState<PdfMetadataInfo | null>(null);

  const flash = (text: string, isError = false) => {
    setNotice({ text, isError });
    setTimeout(() => setNotice(null), 4000);
  };

  // --- MERGE ---
  const handleMerge = async () => {
    if (mergeFiles.length < 2) {
      flash('Add at least 2 PDF files to merge.', true);
      return;
    }
    setBusy(true);
    try {
      const bytes = await mergePdfFiles(mergeFiles);
      downloadPdfBytes(bytes, `merged_${mergeFiles.length}_pdfs.pdf`);
      flash(`Merged ${mergeFiles.length} PDFs (${formatBytes(bytes.byteLength)}).`);
    } catch {
      flash('Could not merge PDFs. Check that none are password-locked.', true);
    } finally {
      setBusy(false);
    }
  };

  // --- ORGANIZE ---
  const loadOrgPdf = async (file: File | undefined) => {
    if (!file) return;
    setOrgFile(file);
    setOrgLoadingThumbs(true);
    setOrgPages([]);
    try {
      const items = await renderPdfThumbnails(file, 60, 0.35);
      setOrgPages(items);
      flash(`Loaded ${items.length} page preview${items.length === 1 ? '' : 's'}.`);
    } catch {
      flash('Could not render PDF pages.', true);
    } finally {
      setOrgLoadingThumbs(false);
    }
  };

  const handleSaveOrganized = async () => {
    if (!orgFile || orgPages.length === 0) return;
    setBusy(true);
    try {
      const bytes = await organizePdfPages(orgFile, orgPages);
      downloadPdfBytes(bytes, `${orgFile.name.replace(/\.pdf$/i, '')}_edited.pdf`);
      flash(`Saved ${orgPages.length}-page PDF (${formatBytes(bytes.byteLength)}).`);
    } catch {
      flash('Failed to rebuild PDF.', true);
    } finally {
      setBusy(false);
    }
  };

  // --- PDF TO IMAGES ---
  const handlePdfToImages = async () => {
    if (!p2iFile) return;
    setBusy(true);
    setP2iResults([]);
    try {
      const res = await convertPdfToImages(
        p2iFile,
        { format: p2iFormat, scale: p2iScale, quality: p2iQuality, rangeInput: p2iRange },
        (cur, tot) => setP2iProgress(`Rendering ${cur} / ${tot}`)
      );
      setP2iResults(res);
      flash(`Converted ${res.length} page${res.length === 1 ? '' : 's'} to ${p2iFormat.toUpperCase()}.`);
    } catch {
      flash('Could not convert PDF pages to images.', true);
    } finally {
      setBusy(false);
      setP2iProgress('');
    }
  };

  // --- IMAGES TO PDF ---
  const handleImagesToPdf = async () => {
    if (i2pFiles.length === 0) return;
    setBusy(true);
    try {
      const bytes = await imagesToPdf(i2pFiles, {
        pageSize: i2pSize,
        orientation: i2pOrient,
        marginPt: i2pMargin,
      });
      downloadPdfBytes(bytes, `pictures_bundle_${i2pFiles.length}.pdf`);
      flash(`Created ${i2pFiles.length}-page PDF (${formatBytes(bytes.byteLength)}).`);
    } catch {
      flash('Could not build PDF from those pictures.', true);
    } finally {
      setBusy(false);
    }
  };

  // --- WATERMARK ---
  const handleWatermark = async () => {
    if (!wmFile || !wmText.trim()) return;
    setBusy(true);
    try {
      const bytes = await watermarkPdf(wmFile, {
        text: wmText.trim(),
        fontSize: wmFontSize,
        opacity: wmOpacity,
        angle: wmAngle,
        colorHex: wmColor,
        position: wmPos,
        firstPageOnly: wmFirstOnly,
      });
      downloadPdfBytes(bytes, `${wmFile.name.replace(/\.pdf$/i, '')}_watermarked.pdf`);
      flash(`Watermark applied (${formatBytes(bytes.byteLength)}).`);
    } catch {
      flash('Could not watermark PDF.', true);
    } finally {
      setBusy(false);
    }
  };

  // --- METADATA ---
  const loadMetaPdf = async (file: File | undefined) => {
    if (!file) return;
    setMetaFile(file);
    try {
      const info = await inspectPdf(file);
      setMetaInfo(info);
    } catch {
      flash('Could not inspect PDF metadata.', true);
    }
  };

  const handleSaveMeta = async () => {
    if (!metaFile || !metaInfo) return;
    setBusy(true);
    try {
      const bytes = await updatePdfMetadata(metaFile, {
        title: metaInfo.title,
        author: metaInfo.author,
        subject: metaInfo.subject,
        keywords: metaInfo.keywords,
      });
      downloadPdfBytes(bytes, `${metaFile.name.replace(/\.pdf$/i, '')}_meta.pdf`);
      flash('Updated PDF metadata and downloaded clean copy.');
    } catch {
      flash('Could not save PDF metadata.', true);
    } finally {
      setBusy(false);
    }
  };

  const move = <T,>(arr: T[], i: number, dir: -1 | 1): T[] => {
    const next = [...arr];
    const j = i + dir;
    if (j < 0 || j >= next.length) return next;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };

  const tabs: { id: PdfTab; label: string; icon: React.ElementType }[] = [
    { id: 'merge', label: 'Merge PDFs', icon: FileStack },
    { id: 'organize', label: 'Split / Rotate / Reorder', icon: Scissors },
    { id: 'pdf2img', label: 'PDF → Pictures', icon: ImageIcon },
    { id: 'img2pdf', label: 'Pictures → PDF', icon: FilePlus },
    { id: 'watermark', label: 'Watermark PDF', icon: Stamp },
    { id: 'metadata', label: 'Inspect & Metadata', icon: Info },
  ];

  return (
    <div className="space-y-5">
      <div className="tab-strip overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" data-active={tab === t.id} onClick={() => setTab(t.id)} className="tab-btn">
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs flex items-center gap-2 ${
            notice.isError
              ? 'border-rose-500/40 bg-rose-950/30 text-rose-200'
              : 'border-emerald-400/40 bg-zinc-900 text-zinc-100'
          }`}
        >
          {notice.isError ? <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" /> : <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* 1. MERGE PDFs */}
      {tab === 'merge' && (
        <div className="vault-card space-y-4">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Merge Multiple PDFs</h3>
              <p className="text-xs text-zinc-400">Combine PDFs in any order losslessly right in your browser.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={mergeInputRef}
                type="file"
                accept="application/pdf"
                multiple
                onChange={(e) => {
                  if (e.target.files) setMergeFiles((p) => [...p, ...Array.from(e.target.files!)]);
                  if (mergeInputRef.current) mergeInputRef.current.value = '';
                }}
                className="hidden"
              />
              <button type="button" onClick={() => mergeInputRef.current?.click()} className="px-3 py-2 text-xs font-medium bg-zinc-950 border border-zinc-800 hover:border-zinc-600 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Add PDFs
              </button>
              <button type="button" disabled={mergeFiles.length < 2 || busy} onClick={handleMerge} className="px-3.5 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-1.5">
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Merge & Download
              </button>
            </div>
          </div>

          {mergeFiles.length === 0 ? (
            <div className="relative z-10 py-10 text-center text-xs text-zinc-500 border border-dashed border-zinc-700 rounded-xl">
              Upload 2 or more PDF files to reorder and combine them.
            </div>
          ) : (
            <div className="relative z-10 border border-zinc-800 rounded-xl divide-y divide-zinc-800 bg-zinc-950/60 overflow-hidden">
              {mergeFiles.map((f, i) => (
                <div key={`${f.name}-${i}`} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span className="font-mono text-zinc-500 w-5">{i + 1}.</span>
                    <span className="text-zinc-100 font-medium truncate">{f.name}</span>
                    <span className="font-mono text-[11px] text-zinc-500 shrink-0">{formatBytes(f.size)}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => setMergeFiles((p) => move(p, i, -1))} className="p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer" title="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setMergeFiles((p) => move(p, i, 1))} className="p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer" title="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setMergeFiles((p) => p.filter((_, idx) => idx !== i))} className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer" title="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. ORGANIZE / SPLIT / ROTATE */}
      {tab === 'organize' && (
        <div className="vault-card space-y-4">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Split, Extract, Reorder & Rotate Pages</h3>
              <p className="text-xs text-zinc-400">Preview thumbnails, rotate 90°, reorder, delete unwanted pages, and save a clean PDF.</p>
            </div>
            <div className="flex items-center gap-2">
              <input ref={orgInputRef} type="file" accept="application/pdf" onChange={(e) => loadOrgPdf(e.target.files?.[0])} className="hidden" />
              <button type="button" onClick={() => orgInputRef.current?.click()} className="px-3 py-2 text-xs font-medium bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> {orgFile ? 'Change PDF' : 'Open PDF'}
              </button>
              <button type="button" disabled={orgPages.length === 0 || busy} onClick={handleSaveOrganized} className="px-3.5 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-1.5">
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save PDF ({orgPages.length}p)
              </button>
            </div>
          </div>

          {orgLoadingThumbs ? (
            <div className="relative z-10 py-12 text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              Rendering crisp page thumbnails…
            </div>
          ) : orgPages.length === 0 ? (
            <div className="relative z-10 py-10 text-center text-xs text-zinc-500 border border-dashed border-zinc-700 rounded-xl">
              Upload any PDF to inspect and edit its pages visually.
            </div>
          ) : (
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {orgPages.map((pg, idx) => (
                <div key={pg.id} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="aspect-[3/4] bg-white rounded-md overflow-hidden flex items-center justify-center">
                    <img
                      src={pg.thumbnail}
                      alt={`Page ${pg.originalIndex + 1}`}
                      className="max-w-full max-h-full object-contain transition-transform duration-200"
                      style={{ transform: `rotate(${pg.rotation}deg)` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-zinc-400">#{pg.originalIndex + 1}</span>
                    <div className="flex items-center gap-0.5">
                      <button type="button" onClick={() => setOrgPages((p) => move(p, idx, -1))} className="p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer" title="Move left"><ChevronLeft className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => setOrgPages((p) => move(p, idx, 1))} className="p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer" title="Move right"><ChevronRight className="w-3.5 h-3.5" /></button>
                      <button
                        type="button"
                        onClick={() =>
                          setOrgPages((p) => p.map((item, i) => (i === idx ? { ...item, rotation: (item.rotation + 90) % 360 } : item)))
                        }
                        className="p-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                        title="Rotate 90°"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => setOrgPages((p) => p.filter((_, i) => i !== idx))} className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer" title="Delete page"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. PDF -> PICTURES */}
      {tab === 'pdf2img' && (
        <div className="vault-card space-y-4">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-3 text-xs">
            <div className="lg:col-span-2 space-y-1.5">
              <label className="text-[11px] text-zinc-400 block">Source PDF</label>
              <div className="flex gap-2">
                <input ref={p2iInputRef} type="file" accept="application/pdf" onChange={(e) => setP2iFile(e.target.files?.[0] || null)} className="hidden" />
                <button type="button" onClick={() => p2iInputRef.current?.click()} className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-left text-zinc-200 truncate cursor-pointer">
                  {p2iFile ? `${p2iFile.name} (${formatBytes(p2iFile.size)})` : 'Choose PDF file…'}
                </button>
              </div>
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1.5">Format & DPI</label>
              <div className="grid grid-cols-2 gap-1.5">
                <select value={p2iFormat} onChange={(e) => setP2iFormat(e.target.value as 'png' | 'jpeg' | 'webp')} className="px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
                  <option value="png">PNG</option>
                  <option value="jpeg">JPG</option>
                  <option value="webp">WebP</option>
                </select>
                <select value={p2iScale} onChange={(e) => setP2iScale(Number(e.target.value))} className="px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
                  <option value={1}>1x Fast</option>
                  <option value={2}>2x HD</option>
                  <option value={3}>3x Print</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1.5">Pages (blank = all)</label>
              <input type="text" value={p2iRange} onChange={(e) => setP2iRange(e.target.value)} placeholder="e.g. 1-3, 5" className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-mono" />
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            {p2iFormat !== 'png' ? (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>Quality</span>
                <input type="range" min={0.4} max={1} step={0.05} value={p2iQuality} onChange={(e) => setP2iQuality(Number(e.target.value))} className="w-28 accent-emerald-400" />
                <span className="font-mono">{Math.round(p2iQuality * 100)}%</span>
              </div>
            ) : <span />}

            <div className="flex items-center gap-2">
              {p2iResults.length > 0 && (
                <button
                  type="button"
                  onClick={() => downloadAsZip(p2iResults, `${(p2iFile?.name || 'pdf').replace(/\.pdf$/i, '')}_images.zip`)}
                  className="px-3.5 py-2 text-xs font-medium bg-zinc-950 border border-zinc-800 hover:border-emerald-400 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5"
                >
                  <Archive className="w-3.5 h-3.5 text-emerald-400" />
                  Download ZIP ({p2iResults.length})
                </button>
              )}
              <button type="button" disabled={!p2iFile || busy} onClick={handlePdfToImages} className="px-4 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-1.5">
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {busy && p2iProgress ? p2iProgress : 'Convert to Pictures'}
              </button>
            </div>
          </div>

          {p2iResults.length > 0 && (
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
              {p2iResults.map((img) => (
                <div key={img.name} className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="aspect-[3/4] bg-white rounded overflow-hidden flex items-center justify-center">
                    <img src={img.dataUrl} alt={img.name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-mono text-zinc-400">{img.width}×{img.height}</span>
                    <button type="button" onClick={() => downloadBlob(img.blob, img.name)} className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0">
                      <Download className="w-3 h-3" /> Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. PICTURES -> PDF */}
      {tab === 'img2pdf' && (
        <div className="vault-card space-y-4">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-3 text-xs">
            <div className="grid grid-cols-3 gap-2 flex-1 max-w-md">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Page Size</label>
                <select value={i2pSize} onChange={(e) => setI2pSize(e.target.value as 'a4' | 'letter' | 'fit')} className="w-full px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                  <option value="fit">Fit Image</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Orientation</label>
                <select value={i2pOrient} onChange={(e) => setI2pOrient(e.target.value as 'auto' | 'portrait' | 'landscape')} className="w-full px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
                  <option value="auto">Auto</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Margin (pt)</label>
                <input type="number" min={0} max={96} value={i2pMargin} onChange={(e) => setI2pMargin(Number(e.target.value) || 0)} className="w-full px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-mono" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={i2pInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files) setI2pFiles((p) => [...p, ...Array.from(e.target.files!)]);
                  if (i2pInputRef.current) i2pInputRef.current.value = '';
                }}
                className="hidden"
              />
              <button type="button" onClick={() => i2pInputRef.current?.click()} className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Add Pictures
              </button>
              <button type="button" disabled={i2pFiles.length === 0 || busy} onClick={handleImagesToPdf} className="px-4 py-2 font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-1.5">
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Build PDF ({i2pFiles.length})
              </button>
            </div>
          </div>

          {i2pFiles.length === 0 ? (
            <div className="relative z-10 py-10 text-center text-xs text-zinc-500 border border-dashed border-zinc-700 rounded-xl">
              Add PNG, JPG, WebP, or GIF pictures to combine into a print-ready PDF.
            </div>
          ) : (
            <div className="relative z-10 border border-zinc-800 rounded-xl divide-y divide-zinc-800 bg-zinc-950/60">
              {i2pFiles.map((f, i) => (
                <div key={`${f.name}-${i}`} className="px-4 py-2 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span className="font-mono text-zinc-500 w-5">{i + 1}.</span>
                    <span className="text-zinc-100 truncate">{f.name}</span>
                    <span className="font-mono text-[11px] text-zinc-500 shrink-0">{formatBytes(f.size)}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => setI2pFiles((p) => move(p, i, -1))} className="p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setI2pFiles((p) => move(p, i, 1))} className="p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setI2pFiles((p) => p.filter((_, idx) => idx !== i))} className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. WATERMARK */}
      {tab === 'watermark' && (
        <div className="vault-card space-y-4 text-xs">
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Source PDF</label>
                <input ref={wmInputRef} type="file" accept="application/pdf" onChange={(e) => setWmFile(e.target.files?.[0] || null)} className="hidden" />
                <button type="button" onClick={() => wmInputRef.current?.click()} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-left text-zinc-200 truncate cursor-pointer">
                  {wmFile ? `${wmFile.name} (${formatBytes(wmFile.size)})` : 'Choose PDF to stamp…'}
                </button>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Stamp Text</label>
                <input type="text" value={wmText} onChange={(e) => setWmText(e.target.value)} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-semibold" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['CONFIDENTIAL', 'APPROVED', 'DRAFT', 'INTERNAL USE', 'COPY'].map((preset) => (
                  <button key={preset} type="button" onClick={() => setWmText(preset)} className="px-2 py-1 rounded bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-[11px] text-zinc-300 cursor-pointer">
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Position</label>
                  <select value={wmPos} onChange={(e) => setWmPos(e.target.value as 'diagonal' | 'top' | 'bottom')} className="w-full px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
                    <option value="diagonal">Diagonal</option>
                    <option value="top">Top Header</option>
                    <option value="bottom">Bottom Footer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Size</label>
                  <input type="number" min={10} max={120} value={wmFontSize} onChange={(e) => setWmFontSize(Number(e.target.value) || 36)} className="w-full px-2 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-mono" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Color</label>
                  <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="w-full h-9 rounded bg-transparent border border-zinc-800 cursor-pointer" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400"><span>Opacity</span><span className="font-mono">{Math.round(wmOpacity * 100)}%</span></div>
                  <input type="range" min={0.05} max={0.9} step={0.05} value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} className="w-full accent-emerald-400" />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400"><span>Angle</span><span className="font-mono">{wmAngle}°</span></div>
                  <input type="range" min={-60} max={60} step={5} value={wmAngle} onChange={(e) => setWmAngle(Number(e.target.value))} className="w-full accent-emerald-400" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                <input type="checkbox" checked={wmFirstOnly} onChange={(e) => setWmFirstOnly(e.target.checked)} className="accent-emerald-400" />
                Apply to first page only
              </label>
            </div>
          </div>
          <div className="relative z-10 flex justify-end">
            <button type="button" disabled={!wmFile || !wmText.trim() || busy} onClick={handleWatermark} className="px-4 py-2 font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-1.5">
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Apply Watermark & Download
            </button>
          </div>
        </div>
      )}

      {/* 6. METADATA INSPECTOR */}
      {tab === 'metadata' && (
        <div className="vault-card space-y-4 text-xs">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">PDF Inspector & Metadata Editor</h3>
              <p className="text-xs text-zinc-400">Inspect dimensions & page count, then edit title, author, subject, or keywords.</p>
            </div>
            <input ref={metaInputRef} type="file" accept="application/pdf" onChange={(e) => loadMetaPdf(e.target.files?.[0])} className="hidden" />
            <button type="button" onClick={() => metaInputRef.current?.click()} className="px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> {metaFile ? 'Change PDF' : 'Open PDF'}
            </button>
          </div>

          {metaInfo && metaFile && (
            <div className="relative z-10 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  ['Pages', String(metaInfo.pageCount)],
                  ['File Size', formatBytes(metaFile.size)],
                  ['Width × Height', `${metaInfo.widthPt} × ${metaInfo.heightPt} pt`],
                  ['Approx. mm', `${Math.round(metaInfo.widthPt * 0.3528)} × ${Math.round(metaInfo.heightPt * 0.3528)} mm`],
                ].map(([k, v]) => (
                  <div key={k} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="text-[11px] text-zinc-500">{k}</div>
                    <div className="text-sm font-mono font-semibold text-zinc-100 mt-0.5">{v}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Title</label>
                  <input type="text" value={metaInfo.title} onChange={(e) => setMetaInfo({ ...metaInfo, title: e.target.value })} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Author</label>
                  <input type="text" value={metaInfo.author} onChange={(e) => setMetaInfo({ ...metaInfo, author: e.target.value })} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Subject</label>
                  <input type="text" value={metaInfo.subject} onChange={(e) => setMetaInfo({ ...metaInfo, subject: e.target.value })} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Keywords (comma separated)</label>
                  <input type="text" value={metaInfo.keywords} onChange={(e) => setMetaInfo({ ...metaInfo, keywords: e.target.value })} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="button" disabled={busy} onClick={handleSaveMeta} className="px-4 py-2 font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-1.5">
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Metadata & Download
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
