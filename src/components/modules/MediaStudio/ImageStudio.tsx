import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Download,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Sliders,
  Layers,
  Trash2,
  Check,
  Loader2,
  Archive,
  RefreshCw,
  Minimize2,
} from 'lucide-react';
import { downloadAsZip, downloadBlob, formatBytes } from './pdfEngine';
import { IconMaker } from './IconMaker';

type ImageToolTab = 'batch' | 'editor' | 'icon';
type ImageFormat = 'webp' | 'jpeg' | 'png';
type CropAspect = 'free' | '1:1' | '4:3' | '16:9' | '3:4' | 'a4';

interface BatchItem {
  id: string;
  file: File;
  origUrl: string;
  origWidth: number;
  origHeight: number;
  outBlob?: Blob;
  outWidth?: number;
  outHeight?: number;
}

const FILTER_PRESETS: {
  id: string;
  label: string;
  brightness: number;
  contrast: number;
  saturation: number;
  grayscale: boolean;
  sepia: boolean;
  blur: number;
}[] = [
  { id: 'original', label: 'Original', brightness: 100, contrast: 100, saturation: 100, grayscale: false, sepia: false, blur: 0 },
  { id: 'crisp', label: 'Crisp HD', brightness: 104, contrast: 116, saturation: 112, grayscale: false, sepia: false, blur: 0 },
  { id: 'vivid', label: 'Vivid', brightness: 105, contrast: 110, saturation: 145, grayscale: false, sepia: false, blur: 0 },
  { id: 'bw', label: 'B & W', brightness: 104, contrast: 122, saturation: 0, grayscale: true, sepia: false, blur: 0 },
  { id: 'sepia', label: 'Sepia', brightness: 102, contrast: 106, saturation: 90, grayscale: false, sepia: true, blur: 0 },
  { id: 'warm', label: 'Warm', brightness: 106, contrast: 104, saturation: 118, grayscale: false, sepia: false, blur: 0 },
  { id: 'soft', label: 'Soft', brightness: 106, contrast: 92, saturation: 92, grayscale: false, sepia: false, blur: 0.6 },
];

interface ImageStudioProps {
  onUseAsAppLogo?: (dataUrl: string) => void;
  onUseAsProfilePhoto?: (dataUrl: string) => void;
}

export const ImageStudio: React.FC<ImageStudioProps> = ({
  onUseAsAppLogo,
  onUseAsProfilePhoto,
}) => {
  const [tab, setTab] = useState<ImageToolTab>('batch');
  const [notice, setNotice] = useState<string | null>(null);

  // Batch State
  const batchInputRef = useRef<HTMLInputElement>(null);
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [batchFormat, setBatchFormat] = useState<ImageFormat>('webp');
  const [batchQuality, setBatchQuality] = useState<number>(84);
  const [resizeMode, setResizeMode] = useState<'original' | '50%' | '1920' | '1280' | '1080sq' | '800' | 'custom'>('original');
  const [customW, setCustomW] = useState<number>(1280);
  const [customH, setCustomH] = useState<number>(720);
  const [keepAspect, setKeepAspect] = useState<boolean>(true);
  const [processingBatch, setProcessingBatch] = useState(false);

  // Editor State
  const editorInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [editorFile, setEditorFile] = useState<File | null>(null);
  const [editorBitmap, setEditorBitmap] = useState<HTMLImageElement | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropAspect, setCropAspect] = useState<CropAspect>('free');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blur, setBlur] = useState(0);
  const [grayscale, setGrayscale] = useState(false);
  const [sepia, setSepia] = useState(false);
  const [wmText, setWmText] = useState('');
  const [wmOpacity, setWmOpacity] = useState(0.55);
  const [wmSize, setWmSize] = useState(28);
  const [wmColor, setWmColor] = useState('#ffffff');
  const [wmPos, setWmPos] = useState<'br' | 'center' | 'tl'>('br');
  const [editorFormat, setEditorFormat] = useState<ImageFormat>('png');
  const [editorQuality, setEditorQuality] = useState(92);
  const [editorMeta, setEditorMeta] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  // Add batch files
  const handleAddBatchFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      flash('Please select PNG, JPG, WebP, or GIF image files.');
      return;
    }
    const added: BatchItem[] = [];
    for (const file of valid) {
      const url = URL.createObjectURL(file);
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 0, h: 0 });
        img.src = url;
      });
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        origUrl: url,
        origWidth: dims.w,
        origHeight: dims.h,
      });
    }
    setBatchItems((prev) => [...prev, ...added]);
    flash(`Added ${added.length} image${added.length > 1 ? 's' : ''}.`);
  };

  const processBatch = async () => {
    if (batchItems.length === 0) return;
    setProcessingBatch(true);
    const extMime = `image/${batchFormat}`;
    const q = batchFormat === 'png' ? undefined : batchQuality / 100;

    const updated: BatchItem[] = [];
    for (const item of batchItems) {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = item.origUrl;
      });

      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;
      let targetW = srcW;
      let targetH = srcH;
      let cropX = 0;
      let cropY = 0;
      let cropW = srcW;
      let cropH = srcH;

      if (resizeMode === '50%') {
        targetW = Math.max(1, Math.round(srcW * 0.5));
        targetH = Math.max(1, Math.round(srcH * 0.5));
      } else if (resizeMode === '1920' && srcW > 1920) {
        targetW = 1920;
        targetH = Math.round((srcH / srcW) * 1920);
      } else if (resizeMode === '1280' && srcW > 1280) {
        targetW = 1280;
        targetH = Math.round((srcH / srcW) * 1280);
      } else if (resizeMode === '800' && srcW > 800) {
        targetW = 800;
        targetH = Math.round((srcH / srcW) * 800);
      } else if (resizeMode === '1080sq') {
        const side = Math.min(srcW, srcH);
        cropX = (srcW - side) / 2;
        cropY = (srcH - side) / 2;
        cropW = side;
        cropH = side;
        targetW = 1080;
        targetH = 1080;
      } else if (resizeMode === 'custom') {
        if (keepAspect) {
          const scale = Math.min(customW / srcW, customH / srcH);
          targetW = Math.max(1, Math.round(srcW * scale));
          targetH = Math.max(1, Math.round(srcH * scale));
        } else {
          targetW = Math.max(1, customW);
          targetH = Math.max(1, customH);
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (batchFormat === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);
      }

      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b || new Blob()), extMime, q)
      );
      updated.push({ ...item, outBlob: blob, outWidth: targetW, outHeight: targetH });
    }

    setBatchItems(updated);
    setProcessingBatch(false);
    flash(`Processed ${updated.length} image${updated.length > 1 ? 's' : ''} as ${batchFormat.toUpperCase()}.`);
  };

  const downloadBatchZip = async () => {
    const ready = batchItems.filter((i) => i.outBlob);
    if (ready.length === 0) return;
    const ext = batchFormat === 'jpeg' ? 'jpg' : batchFormat;
    await downloadAsZip(
      ready.map((item) => ({
        name: `${item.file.name.replace(/\.[^.]+$/, '')}.${ext}`,
        blob: item.outBlob!,
      })),
      `images_processed_${batchFormat}.zip`
    );
  };

  // Load image into editor
  const handleLoadEditorFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      flash('Please select a valid image file.');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setEditorFile(file);
      setEditorBitmap(img);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setCropAspect('free');
      setBrightness(100);
      setContrast(100);
      setSaturation(100);
      setBlur(0);
      setGrayscale(false);
      setSepia(false);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // Draw editor preview canvas
  const renderEditorCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = editorBitmap;
    if (!canvas || !img) return;

    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;
    let cropX = 0;
    let cropY = 0;
    let cropW = srcW;
    let cropH = srcH;

    const ratioMap: Record<CropAspect, number | null> = {
      free: null,
      '1:1': 1,
      '4:3': 4 / 3,
      '16:9': 16 / 9,
      '3:4': 3 / 4,
      a4: 210 / 297,
    };
    const ratio = ratioMap[cropAspect];
    if (ratio) {
      if (srcW / srcH > ratio) {
        cropW = srcH * ratio;
        cropX = (srcW - cropW) / 2;
      } else {
        cropH = srcW / ratio;
        cropY = (srcH - cropH) / 2;
      }
    }

    const rotated90 = rotation % 180 !== 0;
    const outW = Math.max(1, Math.round(rotated90 ? cropH : cropW));
    const outH = Math.max(1, Math.round(rotated90 ? cropW : cropH));
    canvas.width = outW;
    canvas.height = outH;
    setEditorMeta({ w: outW, h: outH });

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, outW, outH);
    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px) ${
      grayscale ? 'grayscale(100%)' : ''
    } ${sepia ? 'sepia(100%)' : ''}`.trim();
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, cropX, cropY, cropW, cropH, -cropW / 2, -cropH / 2, cropW, cropH);
    ctx.restore();

    if (wmText.trim()) {
      ctx.save();
      ctx.globalAlpha = wmOpacity;
      ctx.fillStyle = wmColor;
      const fontPx = Math.max(12, Math.round((wmSize / 800) * Math.min(outW, outH)));
      ctx.font = `bold ${fontPx}px 'Plus Jakarta Sans', 'Kantumruy Pro', sans-serif`;
      if (wmPos === 'center') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(wmText, outW / 2, outH / 2);
      } else if (wmPos === 'tl') {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(wmText, Math.round(fontPx * 0.8), Math.round(fontPx * 0.7));
      } else {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(wmText, outW - Math.round(fontPx * 0.8), outH - Math.round(fontPx * 0.7));
      }
      ctx.restore();
    }
  }, [editorBitmap, rotation, flipH, flipV, cropAspect, brightness, contrast, saturation, blur, grayscale, sepia, wmText, wmOpacity, wmSize, wmColor, wmPos]);

  useEffect(() => {
    renderEditorCanvas();
  }, [renderEditorCanvas]);

  const handleDownloadEdited = () => {
    const canvas = canvasRef.current;
    if (!canvas || !editorFile) return;
    const ext = editorFormat === 'jpeg' ? 'jpg' : editorFormat;
    const mime = `image/${editorFormat}`;
    const q = editorFormat === 'png' ? undefined : editorQuality / 100;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        downloadBlob(blob, `${editorFile.name.replace(/\.[^.]+$/, '')}_edited.${ext}`);
        flash(`Saved edited ${ext.toUpperCase()} (${formatBytes(blob.size)}).`);
      },
      mime,
      q
    );
  };

  const resetEditor = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setCropAspect('free');
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setBlur(0);
    setGrayscale(false);
    setSepia(false);
    setWmText('');
  };

  const readyCount = batchItems.filter((i) => i.outBlob).length;

  return (
    <div className="space-y-5">
      <div className="tab-strip self-start">
        <button type="button" data-active={tab === 'batch'} onClick={() => setTab('batch')} className="tab-btn">
          <Layers className="w-3.5 h-3.5" />
          <span>Batch Convert, Compress & Resize</span>
        </button>
        <button type="button" data-active={tab === 'editor'} onClick={() => setTab('editor')} className="tab-btn">
          <Sliders className="w-3.5 h-3.5" />
          <span>Photo Editor (Crop, Color, Watermark)</span>
        </button>
        <button type="button" data-active={tab === 'icon'} onClick={() => setTab('icon')} className="tab-btn">
          <Minimize2 className="w-3.5 h-3.5" />
          <span>Shrink & Icon Maker</span>
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* BATCH TAB */}
      {tab === 'batch' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Upload zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleAddBatchFiles(e.dataTransfer.files);
              }}
              className="lg:col-span-2 p-8 rounded-2xl border-2 border-dashed border-zinc-700 hover:border-emerald-400/70 bg-zinc-950/60 flex flex-col items-center justify-center text-center gap-3 transition-colors"
            >
              <Upload className="w-8 h-8 text-emerald-400 opacity-80" />
              <div>
                <div className="text-sm font-semibold text-zinc-100">Drop pictures here or browse</div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  PNG, JPG, WebP, GIF · 100% private in-browser processing
                </div>
              </div>
              <input
                ref={batchInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  handleAddBatchFiles(e.target.files);
                  if (batchInputRef.current) batchInputRef.current.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => batchInputRef.current?.click()}
                className="px-4 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer"
              >
                Choose Pictures
              </button>
            </div>

            {/* Settings card */}
            <div className="vault-card space-y-3 text-xs">
              <div className="relative z-10 font-semibold text-zinc-100">Output Settings</div>
              <div className="relative z-10 grid grid-cols-3 gap-1.5">
                {(['webp', 'jpeg', 'png'] as ImageFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setBatchFormat(fmt)}
                    className={`py-1.5 rounded-lg border font-semibold uppercase cursor-pointer ${
                      batchFormat === fmt ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                    }`}
                  >
                    {fmt === 'jpeg' ? 'JPG' : fmt}
                  </button>
                ))}
              </div>
              {batchFormat !== 'png' && (
                <div className="relative z-10">
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                    <span>Quality</span>
                    <span className="font-mono">{batchQuality}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={batchQuality}
                    onChange={(e) => setBatchQuality(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              )}
              <div className="relative z-10">
                <label className="block text-[11px] text-zinc-400 mb-1">Resize Preset</label>
                <select
                  value={resizeMode}
                  onChange={(e) => setResizeMode(e.target.value as typeof resizeMode)}
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                >
                  <option value="original">Keep Original Size</option>
                  <option value="50%">Scale to 50%</option>
                  <option value="1920">Fit 1920px HD Width</option>
                  <option value="1280">Fit 1280px Web Width</option>
                  <option value="1080sq">Square Crop 1080×1080</option>
                  <option value="800">Fit 800px Thumbnail</option>
                  <option value="custom">Custom Width × Height</option>
                </select>
              </div>
              {resizeMode === 'custom' && (
                <div className="relative z-10 space-y-1.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={16}
                      value={customW}
                      onChange={(e) => setCustomW(Number(e.target.value) || 100)}
                      className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono"
                      placeholder="Width"
                    />
                    <input
                      type="number"
                      min={16}
                      value={customH}
                      onChange={(e) => setCustomH(Number(e.target.value) || 100)}
                      className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono"
                      placeholder="Height"
                    />
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer">
                    <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} className="accent-emerald-400" />
                    Keep aspect ratio
                  </label>
                </div>
              )}
              <button
                type="button"
                disabled={batchItems.length === 0 || processingBatch}
                onClick={processBatch}
                className="relative z-10 w-full py-2 font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
              >
                {processingBatch && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Process {batchItems.length} Picture{batchItems.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>

          {batchItems.length > 0 && (
            <div className="rounded-2xl theme-surface border border-zinc-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-100">
                  Queue ({batchItems.length}) · {readyCount} processed
                </span>
                <div className="flex items-center gap-2">
                  {readyCount > 0 && (
                    <button
                      type="button"
                      onClick={downloadBatchZip}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold btn-accent rounded-lg cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Download All ZIP
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      batchItems.forEach((i) => URL.revokeObjectURL(i.origUrl));
                      setBatchItems([]);
                    }}
                    className="px-2.5 py-1.5 text-xs text-rose-400 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="divide-y divide-zinc-800/80">
                {batchItems.map((item) => {
                  const ext = batchFormat === 'jpeg' ? 'jpg' : batchFormat;
                  const savedPct =
                    item.outBlob && item.file.size > 0
                      ? Math.round((1 - item.outBlob.size / item.file.size) * 100)
                      : null;
                  return (
                    <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={item.origUrl} alt={item.file.name} className="w-11 h-11 rounded-lg object-cover border border-zinc-800 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-zinc-100 truncate">{item.file.name}</div>
                          <div className="text-[11px] font-mono text-zinc-400 mt-0.5">
                            {item.origWidth}×{item.origHeight} · {formatBytes(item.file.size)}
                            {item.outBlob && (
                              <>
                                {' → '}
                                <span className="text-emerald-400 font-semibold">
                                  {item.outWidth}×{item.outHeight} · {formatBytes(item.outBlob.size)}
                                  {savedPct !== null && ` (${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})`}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.outBlob && (
                          <button
                            type="button"
                            onClick={() => downloadBlob(item.outBlob!, `${item.file.name.replace(/\.[^.]+$/, '')}.${ext}`)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-zinc-200 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-400" />
                            Save
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(item.origUrl);
                            setBatchItems((prev) => prev.filter((x) => x.id !== item.id));
                          }}
                          className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* EDITOR TAB */}
      {tab === 'editor' && (
        <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-5 items-start">
          {/* Controls */}
          <div className="vault-card space-y-4 text-xs">
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-semibold text-zinc-100">Image Controls</span>
              {editorBitmap && (
                <button type="button" onClick={resetEditor} className="text-zinc-400 hover:text-emerald-400 flex items-center gap-1 cursor-pointer">
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            <input
              ref={editorInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                handleLoadEditorFile(e.target.files?.[0]);
                if (editorInputRef.current) editorInputRef.current.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => editorInputRef.current?.click()}
              className="relative z-10 w-full py-2 font-semibold btn-accent rounded-lg cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              {editorBitmap ? 'Change Picture' : 'Upload Picture to Edit'}
            </button>

            {editorBitmap && (
              <div className="relative z-10 space-y-4 pt-2 border-t border-zinc-800">
                {/* Rotate & Flip */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button type="button" onClick={() => setRotation((r) => (r + 270) % 360)} className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 flex justify-center cursor-pointer" title="Rotate Left">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 flex justify-center cursor-pointer" title="Rotate Right">
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setFlipH((f) => !f)} className={`p-2 rounded-lg border flex justify-center cursor-pointer ${flipH ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800'}`} title="Flip Horizontal">
                    <FlipHorizontal className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setFlipV((f) => !f)} className={`p-2 rounded-lg border flex justify-center cursor-pointer ${flipV ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800'}`} title="Flip Vertical">
                    <FlipVertical className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Aspect Crop */}
                <div>
                  <div className="text-[11px] text-zinc-400 mb-1.5">Center Crop Ratio</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['free', '1:1', '4:3', '16:9', '3:4', 'a4'] as CropAspect[]).map((asp) => (
                      <button
                        key={asp}
                        type="button"
                        onClick={() => setCropAspect(asp)}
                        className={`py-1 rounded-md border uppercase text-[11px] font-medium cursor-pointer ${
                          cropAspect === asp ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                        }`}
                      >
                        {asp}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Presets */}
                <div>
                  <div className="text-[11px] text-zinc-400 mb-1.5">One-Click Filter Presets</div>
                  <div className="flex flex-wrap gap-1.5">
                    {FILTER_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setBrightness(p.brightness);
                          setContrast(p.contrast);
                          setSaturation(p.saturation);
                          setGrayscale(p.grayscale);
                          setSepia(p.sepia);
                          setBlur(p.blur);
                        }}
                        className="px-2 py-1 rounded-md bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-zinc-200 cursor-pointer text-[11px]"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders */}
                <div className="space-y-2">
                  {[
                    ['Brightness', brightness, setBrightness, 30, 180, '%'],
                    ['Contrast', contrast, setContrast, 30, 200, '%'],
                    ['Saturation', saturation, setSaturation, 0, 220, '%'],
                    ['Blur', blur, setBlur, 0, 12, 'px'],
                  ].map(([lbl, val, setter, min, max, unit]) => (
                    <div key={String(lbl)}>
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>{lbl as string}</span>
                        <span className="font-mono">{val as number}{unit as string}</span>
                      </div>
                      <input
                        type="range"
                        min={min as number}
                        max={max as number}
                        step={lbl === 'Blur' ? 0.5 : 1}
                        value={val as number}
                        onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                        className="w-full accent-emerald-400"
                      />
                    </div>
                  ))}
                </div>

                {/* Watermark */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <div className="text-[11px] text-zinc-400">Text Watermark Overlay</div>
                  <input
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    placeholder="e.g. © Chin Chomraeun"
                    className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                  />
                  {wmText && (
                    <div className="grid grid-cols-3 gap-1.5">
                      <select value={wmPos} onChange={(e) => setWmPos(e.target.value as 'br' | 'center' | 'tl')} className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100">
                        <option value="br">Bottom R</option>
                        <option value="center">Center</option>
                        <option value="tl">Top L</option>
                      </select>
                      <input type="number" min={12} max={96} value={wmSize} onChange={(e) => setWmSize(Number(e.target.value) || 28)} className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono" />
                      <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="w-full h-7 rounded bg-transparent border border-zinc-800 cursor-pointer" />
                    </div>
                  )}
                  {wmText && (
                    <input type="range" min={0.1} max={1} step={0.05} value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} className="w-full accent-emerald-400" />
                  )}
                </div>

                {/* Export */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['png', 'webp', 'jpeg'] as ImageFormat[]).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setEditorFormat(fmt)}
                        className={`py-1 rounded-md border uppercase font-semibold cursor-pointer ${
                          editorFormat === fmt ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                        }`}
                      >
                        {fmt === 'jpeg' ? 'JPG' : fmt}
                      </button>
                    ))}
                  </div>
                  {editorFormat !== 'png' && (
                    <input type="range" min={20} max={100} value={editorQuality} onChange={(e) => setEditorQuality(Number(e.target.value))} className="w-full accent-emerald-400" />
                  )}
                  <button
                    type="button"
                    onClick={handleDownloadEdited}
                    className="w-full py-2 font-semibold btn-accent rounded-lg cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Edited ({editorMeta.w}×{editorMeta.h})
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Preview Canvas */}
          <div className="rounded-2xl bg-zinc-950/70 border border-zinc-800 p-6 min-h-[420px] flex items-center justify-center">
            {editorBitmap ? (
              <canvas ref={canvasRef} className="max-w-full max-h-[68vh] rounded-lg shadow-2xl border border-zinc-800" />
            ) : (
              <div className="text-center text-zinc-500 text-xs space-y-2">
                <Sliders className="w-8 h-8 mx-auto opacity-50" />
                <div className="text-sm font-medium text-zinc-300">Upload a picture to start editing</div>
                <p>Crop, rotate, flip, adjust color, apply presets, and add watermarks at full resolution.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'icon' && (
        <IconMaker
          onUseAsAppLogo={onUseAsAppLogo}
          onUseAsProfilePhoto={onUseAsProfilePhoto}
        />
      )}
    </div>
  );
};
