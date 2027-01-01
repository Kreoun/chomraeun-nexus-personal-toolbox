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
  AlertCircle,
  Square,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ArrowLeftRight,
  Pencil,
  X,
  Columns2,
} from 'lucide-react';
import { downloadAsZip, downloadBlob, formatBytes } from './pdfEngine';
import { IconMaker } from './IconMaker';
import { ImageCompareSlider } from './ImageCompareSlider';
import {
  BatchNamingConfig,
  BatchOutputFormat,
  BatchResizeConfig,
  BatchResizeMode,
  BatchTransformConfig,
  RESIZE_PRESETS,
  buildOutputFilename,
  computeResizePlan,
  detectAvifEncodeSupport,
  ensureUniqueNames,
  processSingleBatchImage,
  resolveMimeAndExt,
} from './batchImageEngine';

type ImageToolTab = 'batch' | 'editor' | 'icon';
type ImageFormat = 'webp' | 'jpeg' | 'png';
type CropAspect = 'free' | '1:1' | '4:3' | '16:9' | '3:4' | 'a4';

interface BatchItem {
  id: string;
  file: File;
  origUrl: string;
  origWidth: number;
  origHeight: number;
  selected: boolean;
  status: 'idle' | 'processing' | 'done' | 'error';
  error?: string;
  outBlob?: Blob;
  outWidth?: number;
  outHeight?: number;
  outExt?: string;
  outName?: string;
  usedQuality?: number;
  settingsSig?: string;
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
  initialBatchFiles?: File[];
  onClearInitialFiles?: () => void;
}

export const ImageStudio: React.FC<ImageStudioProps> = ({
  onUseAsAppLogo,
  onUseAsProfilePhoto,
  initialBatchFiles,
  onClearInitialFiles,
}) => {
  const [tab, setTab] = useState<ImageToolTab>('batch');
  const [notice, setNotice] = useState<string | null>(null);

  // Batch State
  const batchInputRef = useRef<HTMLInputElement>(null);
  const cancelBatchRef = useRef(false);
  const batchUrlsRef = useRef<Set<string>>(new Set());
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [isDraggingBatch, setIsDraggingBatch] = useState(false);
  const [avifSupported, setAvifSupported] = useState(false);
  const [batchFormat, setBatchFormat] = useState<BatchOutputFormat>('webp');
  const [batchQuality, setBatchQuality] = useState<number>(84);
  const [maxSizeKb, setMaxSizeKb] = useState<number | null>(null);
  const [resizeConfig, setResizeConfig] = useState<BatchResizeConfig>({
    mode: 'original',
    percent: 50,
    width: 1280,
    height: 720,
    noUpscale: true,
    bgColor: '#ffffff',
  });
  const [batchTransform, setBatchTransform] = useState<BatchTransformConfig>({
    rotation: 0,
    flipH: false,
    flipV: false,
  });
  const [batchNaming, setBatchNaming] = useState<BatchNamingConfig>({
    prefix: '',
    suffix: '',
    sequential: false,
  });
  const [showAdvancedBatch, setShowAdvancedBatch] = useState(false);
  const [processingBatch, setProcessingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number; currentName: string }>({
    done: 0,
    total: 0,
    currentName: '',
  });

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
  const [editorOrigUrl, setEditorOrigUrl] = useState<string | null>(null);
  const [editorAfterUrl, setEditorAfterUrl] = useState<string | null>(null);
  const [editorCompareMode, setEditorCompareMode] = useState(false);
  const [batchCompareItem, setBatchCompareItem] = useState<{
    name: string;
    beforeUrl: string;
    afterUrl: string;
    beforeMeta: string;
    afterMeta: string;
  } | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    detectAvifEncodeSupport().then(setAvifSupported);
    const urls = batchUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const currentBatchSig = JSON.stringify({
    batchFormat,
    batchQuality,
    maxSizeKb,
    resizeConfig,
    batchTransform,
    batchNaming,
  });

  // Add batch files
  const handleAddBatchFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      flash('Please select valid image files (PNG, JPG, WebP, GIF, AVIF, BMP, SVG).');
      return;
    }
    const added: BatchItem[] = [];
    for (const file of valid) {
      const url = URL.createObjectURL(file);
      batchUrlsRef.current.add(url);
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 0, h: 0 });
        img.src = url;
      });
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        origUrl: url,
        origWidth: dims.w,
        origHeight: dims.h,
        selected: true,
        status: dims.w > 0 ? 'idle' : 'error',
        error: dims.w > 0 ? undefined : 'Could not read image dimensions',
      });
    }
    setBatchItems((prev) => [...prev, ...added]);
    flash(`Added ${added.length} image${added.length > 1 ? 's' : ''} to queue.`);
  };

  const processBatch = async (onlyIds?: string[]) => {
    const targets = batchItems.filter((item) =>
      onlyIds ? onlyIds.includes(item.id) : item.selected
    );
    if (targets.length === 0) {
      flash('Select at least one picture to process.');
      return;
    }

    cancelBatchRef.current = false;
    setProcessingBatch(true);
    setBatchProgress({ done: 0, total: targets.length, currentName: targets[0].file.name });

    const targetIdSet = new Set(targets.map((t) => t.id));
    let completed = 0;
    let failed = 0;
    const totalQueueCount = batchItems.length;

    // Precompute output filenames with collision safety across the batch
    const predictedNames = ensureUniqueNames(
      batchItems.map((item, idx) => {
        const info = resolveMimeAndExt(batchFormat, item.file);
        return {
          id: item.id,
          name: buildOutputFilename(item.file.name, info.ext, batchNaming, idx, totalQueueCount),
        };
      })
    );
    const nameById = new Map(predictedNames.map((n) => [n.id, n.name]));

    for (const target of targets) {
      if (cancelBatchRef.current) break;
      setBatchProgress({ done: completed + failed, total: targets.length, currentName: target.file.name });
      setBatchItems((prev) =>
        prev.map((item) => (item.id === target.id ? { ...item, status: 'processing', error: undefined } : item))
      );

      try {
        const result = await processSingleBatchImage({
          file: target.file,
          objectUrl: target.origUrl,
          format: batchFormat,
          quality: batchQuality,
          resize: resizeConfig,
          transform: batchTransform,
          maxSizeKb,
        });

        const basePredicted = nameById.get(target.id) || target.file.name;
        const finalName = basePredicted.replace(/\.[^.]+$/, `.${result.ext}`);

        completed += 1;
        setBatchItems((prev) =>
          prev.map((item) =>
            item.id === target.id
              ? {
                  ...item,
                  status: 'done',
                  error: undefined,
                  outBlob: result.blob,
                  outWidth: result.width,
                  outHeight: result.height,
                  outExt: result.ext,
                  outName: finalName,
                  usedQuality: result.usedQuality,
                  settingsSig: currentBatchSig,
                }
              : item
          )
        );
      } catch (err) {
        failed += 1;
        const message = err instanceof Error ? err.message : 'Conversion failed';
        setBatchItems((prev) =>
          prev.map((item) =>
            item.id === target.id && targetIdSet.has(item.id)
              ? { ...item, status: 'error', error: message }
              : item
          )
        );
      }
      setBatchProgress({ done: completed + failed, total: targets.length, currentName: '' });
    }

    setProcessingBatch(false);
    if (cancelBatchRef.current) {
      flash(`Stopped batch after ${completed} converted${failed > 0 ? `, ${failed} failed` : ''}.`);
    } else if (failed > 0) {
      flash(`Finished: ${completed} converted, ${failed} failed.`);
    } else {
      flash(`Converted ${completed} picture${completed === 1 ? '' : 's'} successfully.`);
    }
  };

  const downloadBatchZip = async () => {
    const ready = batchItems.filter((i) => i.outBlob && i.status === 'done');
    if (ready.length === 0) return;
    const entries = ensureUniqueNames(
      ready.map((item, idx) => {
        const ext = item.outExt || resolveMimeAndExt(batchFormat, item.file).ext;
        return {
          name: item.outName || buildOutputFilename(item.file.name, ext, batchNaming, idx, ready.length),
          blob: item.outBlob!,
        };
      })
    );
    const label = batchFormat === 'keep' ? 'resized' : batchFormat;
    const zipName = `images_batch_${label}_${ready.length}.zip`;
    await downloadAsZip(entries, zipName);
    flash(`Downloaded ${zipName} (${ready.length} files).`);
  };

  const clearAllBatchItems = () => {
    batchItems.forEach((i) => {
      URL.revokeObjectURL(i.origUrl);
      batchUrlsRef.current.delete(i.origUrl);
    });
    setBatchItems([]);
  };

  const removeBatchItem = (id: string) => {
    const target = batchItems.find((x) => x.id === id);
    if (target) {
      URL.revokeObjectURL(target.origUrl);
      batchUrlsRef.current.delete(target.origUrl);
    }
    setBatchItems((prev) => prev.filter((x) => x.id !== id));
  };

  const toggleSelectAllBatch = () => {
    const allSelected = batchItems.length > 0 && batchItems.every((i) => i.selected);
    setBatchItems((prev) => prev.map((i) => ({ ...i, selected: !allSelected })));
  };

  const sendBatchItemToEditor = (file: File) => {
    handleLoadEditorFile(file);
    setTab('editor');
    flash(`Opened "${file.name}" in Photo Editor.`);
  };

  const openBatchCompare = (item: BatchItem) => {
    if (!item.outBlob) return;
    if (batchCompareItem) URL.revokeObjectURL(batchCompareItem.afterUrl);
    const afterUrl = URL.createObjectURL(item.outBlob);
    setBatchCompareItem({
      name: item.file.name,
      beforeUrl: item.origUrl,
      afterUrl,
      beforeMeta: `${item.origWidth}×${item.origHeight} · ${formatBytes(item.file.size)}`,
      afterMeta: `${item.outWidth || item.origWidth}×${item.outHeight || item.origHeight} · ${formatBytes(item.outBlob.size)}`,
    });
  };

  const closeBatchCompare = () => {
    if (batchCompareItem) URL.revokeObjectURL(batchCompareItem.afterUrl);
    setBatchCompareItem(null);
  };

  useEffect(() => {
    if (initialBatchFiles && initialBatchFiles.length > 0) {
      setTab('batch');
      const dt = new DataTransfer();
      initialBatchFiles.forEach((f) => dt.items.add(f));
      handleAddBatchFiles(dt.files);
      onClearInitialFiles?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBatchFiles]);

  // Load image into editor
  const handleLoadEditorFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      flash('Please select a valid image file.');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (editorOrigUrl) URL.revokeObjectURL(editorOrigUrl);
      setEditorOrigUrl(url);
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
      setEditorCompareMode(false);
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
    if (editorCompareMode && canvasRef.current && editorBitmap) {
      try {
        setEditorAfterUrl(canvasRef.current.toDataURL('image/png'));
      } catch {
        // ignore tainted canvas errors
      }
    }
  }, [renderEditorCanvas, editorCompareMode, editorBitmap]);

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

  const readyItems = batchItems.filter((i) => i.outBlob && i.status === 'done');
  const readyCount = readyItems.length;
  const selectedCount = batchItems.filter((i) => i.selected).length;
  const failedCount = batchItems.filter((i) => i.status === 'error').length;
  const totalOrigBytes = readyItems.reduce((sum, i) => sum + i.file.size, 0);
  const totalOutBytes = readyItems.reduce((sum, i) => sum + (i.outBlob?.size || 0), 0);
  const totalSavedPct = totalOrigBytes > 0 ? Math.round((1 - totalOutBytes / totalOrigBytes) * 100) : 0;
  const allSelected = batchItems.length > 0 && selectedCount === batchItems.length;
  const showBgColorPicker = batchFormat === 'jpeg' || resizeConfig.mode === 'containPad';
  const showQualityControls = batchFormat !== 'png';
  const showNoUpscale = resizeConfig.mode !== 'original' && resizeConfig.mode !== 'coverCrop';
  const activePresetId = RESIZE_PRESETS.find((p) => {
    const c = p.config;
    if (c.mode !== resizeConfig.mode) return false;
    if (c.mode === 'percent') return c.percent === resizeConfig.percent;
    if (c.mode === 'maxWidth') return c.width === resizeConfig.width;
    if (c.mode === 'coverCrop') return c.width === resizeConfig.width && c.height === resizeConfig.height;
    return true;
  })?.id;
  const sampleOutName = batchItems[0]
    ? buildOutputFilename(
        batchItems[0].file.name,
        resolveMimeAndExt(batchFormat, batchItems[0].file).ext,
        batchNaming,
        0,
        batchItems.length
      )
    : buildOutputFilename('photo.png', batchFormat === 'jpeg' ? 'jpg' : batchFormat === 'keep' ? 'png' : batchFormat, batchNaming, 0, 5);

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
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 items-start">
            {/* Upload zone + Queue */}
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingBatch(true);
                }}
                onDragLeave={() => setIsDraggingBatch(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingBatch(false);
                  handleAddBatchFiles(e.dataTransfer.files);
                }}
                className={`p-7 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-3 transition-colors ${
                  isDraggingBatch
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : 'border-zinc-700 hover:border-emerald-400/70 bg-zinc-950/60'
                }`}
              >
                <Upload className={`w-8 h-8 ${isDraggingBatch ? 'text-emerald-300' : 'text-emerald-400 opacity-80'}`} />
                <div>
                  <div className="text-sm font-semibold text-zinc-100">
                    {isDraggingBatch ? 'Drop pictures to add them to the batch' : 'Drop multiple pictures here or browse'}
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    PNG, JPG, WebP, AVIF, GIF, BMP, SVG · Progressive HD scaling · 100% private in-browser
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
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => batchInputRef.current?.click()}
                    className="px-4 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer"
                  >
                    {batchItems.length > 0 ? 'Add More Pictures' : 'Choose Pictures'}
                  </button>
                  {batchItems.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllBatchItems}
                      disabled={processingBatch}
                      className="px-3 py-2 text-xs rounded-lg bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 text-zinc-300 hover:text-rose-300 cursor-pointer disabled:opacity-40"
                    >
                      Clear Queue
                    </button>
                  )}
                </div>
              </div>

              {/* Savings Summary Strip */}
              {readyCount > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Converted</div>
                    <div className="text-sm font-bold text-zinc-100 mt-0.5 font-mono">
                      {readyCount} / {batchItems.length}
                      {failedCount > 0 && <span className="text-rose-400 text-[11px] ml-1.5">({failedCount} err)</span>}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Original Total</div>
                    <div className="text-sm font-bold text-zinc-200 mt-0.5 font-mono">{formatBytes(totalOrigBytes)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">New Total</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5 font-mono">{formatBytes(totalOutBytes)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Space Saved</div>
                    <div className={`text-sm font-bold mt-0.5 font-mono ${totalSavedPct >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {totalSavedPct >= 0 ? `-${totalSavedPct}%` : `+${Math.abs(totalSavedPct)}%`}{' '}
                      <span className="text-[11px] font-normal text-zinc-400">
                        ({formatBytes(Math.abs(totalOrigBytes - totalOutBytes))})
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Progress Bar */}
              {processingBatch && (
                <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-emerald-500/30 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 shrink-0" />
                      <span className="font-medium text-zinc-100 truncate">
                        Processing {batchProgress.done + 1} / {batchProgress.total}
                        {batchProgress.currentName ? ` · ${batchProgress.currentName}` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        cancelBatchRef.current = true;
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 border border-zinc-700 hover:border-rose-400 text-rose-300 text-[11px] cursor-pointer shrink-0"
                    >
                      <X className="w-3 h-3" /> Stop
                    </button>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-200"
                      style={{
                        width: `${batchProgress.total > 0 ? Math.round((batchProgress.done / batchProgress.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Queue Table */}
              {batchItems.length > 0 && (
                <div className="rounded-2xl theme-surface border border-zinc-800 overflow-hidden">
                  <div className="px-4 py-3 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 text-xs">
                      <button
                        type="button"
                        onClick={toggleSelectAllBatch}
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-zinc-100 cursor-pointer"
                        title="Select or deselect all"
                      >
                        {allSelected ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4 text-zinc-500" />
                        )}
                        <span className="font-semibold text-zinc-100">
                          {selectedCount}/{batchItems.length} selected
                        </span>
                      </button>
                      <span className="text-zinc-600">·</span>
                      <span className="text-zinc-400">{readyCount} ready</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {readyCount > 0 && (
                        <button
                          type="button"
                          onClick={downloadBatchZip}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold btn-accent rounded-lg cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          Download ZIP ({readyCount})
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="divide-y divide-zinc-800/80 max-h-[520px] overflow-y-auto">
                    {batchItems.map((item, idx) => {
                      const info = resolveMimeAndExt(batchFormat, item.file);
                      const predictedName = buildOutputFilename(item.file.name, info.ext, batchNaming, idx, batchItems.length);
                      const plan =
                        item.origWidth > 0
                          ? computeResizePlan(item.origWidth, item.origHeight, resizeConfig, batchTransform.rotation)
                          : null;
                      const isStale = item.status === 'done' && item.settingsSig !== currentBatchSig;
                      const savedPct =
                        item.outBlob && item.file.size > 0
                          ? Math.round((1 - item.outBlob.size / item.file.size) * 100)
                          : null;

                      return (
                        <div
                          key={item.id}
                          className={`px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs transition-colors ${
                            item.selected ? 'bg-transparent' : 'opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() =>
                                setBatchItems((prev) =>
                                  prev.map((x) => (x.id === item.id ? { ...x, selected: !x.selected } : x))
                                )
                              }
                              className="text-zinc-500 hover:text-emerald-400 cursor-pointer shrink-0"
                            >
                              {item.selected ? (
                                <CheckSquare className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                            <img
                              src={item.origUrl}
                              alt={item.file.name}
                              className="w-11 h-11 rounded-lg object-cover border border-zinc-800 shrink-0 bg-zinc-900"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-medium text-zinc-100 truncate">{item.file.name}</span>
                                {item.status === 'processing' && (
                                  <Loader2 className="w-3 h-3 animate-spin text-emerald-400 shrink-0" />
                                )}
                                {isStale && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-medium shrink-0">
                                    Settings changed
                                  </span>
                                )}
                                {item.status === 'error' && (
                                  <span
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-medium shrink-0"
                                    title={item.error}
                                  >
                                    <AlertCircle className="w-3 h-3" /> Failed
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono text-zinc-400 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                                <span>
                                  {item.origWidth}×{item.origHeight} · {formatBytes(item.file.size)}
                                </span>
                                {item.status === 'done' && item.outBlob ? (
                                  <>
                                    <span className="text-zinc-600">→</span>
                                    <span className="text-emerald-400 font-semibold">
                                      {item.outWidth}×{item.outHeight} · {formatBytes(item.outBlob.size)}
                                      {item.outExt ? ` ${item.outExt.toUpperCase()}` : ''}
                                      {savedPct !== null &&
                                        ` (${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})`}
                                    </span>
                                  </>
                                ) : plan ? (
                                  <>
                                    <span className="text-zinc-600">→</span>
                                    <span className="text-zinc-300">
                                      {plan.canvasW}×{plan.canvasH} · {info.ext.toUpperCase()}
                                    </span>
                                  </>
                                ) : null}
                              </div>
                              {(item.outName || predictedName !== item.file.name) && (
                                <div className="text-[10px] text-zinc-500 truncate mt-0.5">
                                  Output: {item.outName || predictedName}
                                </div>
                              )}
                              {item.status === 'error' && item.error && (
                                <div className="text-[10px] text-rose-400 mt-0.5">{item.error}</div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.outBlob && item.status === 'done' && (
                              <button
                                type="button"
                                onClick={() => openBatchCompare(item)}
                                className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-zinc-300 hover:text-emerald-300 cursor-pointer"
                                title="Compare before and after"
                              >
                                <Columns2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => sendBatchItemToEditor(item.file)}
                              className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-100 cursor-pointer"
                              title="Open in Photo Editor"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {item.status === 'error' && (
                              <button
                                type="button"
                                onClick={() => processBatch([item.id])}
                                disabled={processingBatch}
                                className="px-2 py-1 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-[11px] text-zinc-200 cursor-pointer disabled:opacity-40"
                              >
                                Retry
                              </button>
                            )}
                            {item.outBlob && item.status === 'done' && (
                              <button
                                type="button"
                                onClick={() => downloadBlob(item.outBlob!, item.outName || predictedName)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-zinc-200 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5 text-emerald-400" />
                                Save
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeBatchItem(item.id)}
                              disabled={processingBatch}
                              className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer disabled:opacity-40"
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

            {/* Output Settings Card */}
            <div className="vault-card space-y-4 text-xs xl:sticky xl:top-4">
              <div className="relative z-10 font-semibold text-zinc-100 flex items-center justify-between">
                <span>Batch Output Settings</span>
                <span className="text-[10px] font-mono uppercase text-zinc-400">
                  {batchFormat === 'keep' ? 'Keep Format' : batchFormat === 'jpeg' ? 'JPG' : batchFormat}
                </span>
              </div>

              {/* Format Conversion */}
              <div className="relative z-10 space-y-1.5">
                <div className="text-[11px] text-zinc-400">Convert Format</div>
                <div className="grid grid-cols-5 gap-1">
                  {(
                    [
                      { id: 'webp', label: 'WebP' },
                      { id: 'jpeg', label: 'JPG' },
                      { id: 'png', label: 'PNG' },
                      { id: 'avif', label: 'AVIF' },
                      { id: 'keep', label: 'Keep' },
                    ] as { id: BatchOutputFormat; label: string }[]
                  ).map((fmt) => {
                    const unavailable = fmt.id === 'avif' && !avifSupported;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setBatchFormat(fmt.id)}
                        title={unavailable ? 'AVIF encoding is not supported in this browser' : `Output as ${fmt.label}`}
                        className={`py-1.5 rounded-lg border font-semibold text-[11px] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          batchFormat === fmt.id ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    );
                  })}
                </div>
                {!avifSupported && (
                  <div className="text-[10px] text-zinc-500">AVIF requires browser encoder support; use WebP for best compression.</div>
                )}
              </div>

              {/* Quality & Target Size */}
              {showQualityControls && (
                <div className="relative z-10 space-y-2.5">
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Quality</span>
                      <span className="font-mono text-zinc-200">{batchQuality}%</span>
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
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Optional Max Size Cap</span>
                      <span className="font-mono text-zinc-300">{maxSizeKb ? `≤ ${maxSizeKb} KB` : 'Off'}</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {[null, 100, 250, 500, 1024].map((cap) => (
                        <button
                          key={String(cap)}
                          type="button"
                          onClick={() => setMaxSizeKb(cap)}
                          className={`py-1 rounded border text-[10px] font-medium cursor-pointer ${
                            maxSizeKb === cap
                              ? 'btn-accent border-transparent'
                              : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {cap === null ? 'Off' : cap === 1024 ? '1MB' : `${cap}K`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Resize Presets */}
              <div className="relative z-10 space-y-2 pt-2 border-t border-zinc-800">
                <div className="text-[11px] text-zinc-400">Quick Resize Presets</div>
                <div className="grid grid-cols-4 gap-1">
                  {RESIZE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setResizeConfig((prev) => ({ ...prev, ...preset.config }))}
                      className={`px-1 py-1.5 rounded-lg border text-center cursor-pointer transition-colors ${
                        activePresetId === preset.id
                          ? 'btn-accent border-transparent'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                      title={preset.short}
                    >
                      <div className="text-[10px] font-semibold leading-tight">{preset.label}</div>
                    </button>
                  ))}
                </div>

                <label className="block text-[11px] text-zinc-400 pt-1">Resize Mode</label>
                <select
                  value={resizeConfig.mode}
                  onChange={(e) =>
                    setResizeConfig((prev) => ({ ...prev, mode: e.target.value as BatchResizeMode }))
                  }
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                >
                  <option value="original">Keep Original Size</option>
                  <option value="percent">Scale by Percentage (%)</option>
                  <option value="maxWidth">Fit by Max Width</option>
                  <option value="maxHeight">Fit by Max Height</option>
                  <option value="fitBox">Fit Within Box (W × H)</option>
                  <option value="coverCrop">Exact Crop / Cover (W × H)</option>
                  <option value="containPad">Exact Pad / Contain (W × H)</option>
                </select>

                {resizeConfig.mode === 'percent' && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Scale</span>
                      <span className="font-mono text-zinc-200">{resizeConfig.percent}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={200}
                      step={5}
                      value={resizeConfig.percent}
                      onChange={(e) => setResizeConfig((prev) => ({ ...prev, percent: Number(e.target.value) }))}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                )}

                {resizeConfig.mode === 'maxWidth' && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-400 shrink-0">Max W (px)</span>
                    <input
                      type="number"
                      min={16}
                      max={10000}
                      value={resizeConfig.width}
                      onChange={(e) => setResizeConfig((prev) => ({ ...prev, width: Math.max(16, Number(e.target.value) || 1280) }))}
                      className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono"
                    />
                  </div>
                )}

                {resizeConfig.mode === 'maxHeight' && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-400 shrink-0">Max H (px)</span>
                    <input
                      type="number"
                      min={16}
                      max={10000}
                      value={resizeConfig.height}
                      onChange={(e) => setResizeConfig((prev) => ({ ...prev, height: Math.max(16, Number(e.target.value) || 720) }))}
                      className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono"
                    />
                  </div>
                )}

                {(resizeConfig.mode === 'fitBox' ||
                  resizeConfig.mode === 'coverCrop' ||
                  resizeConfig.mode === 'containPad') && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={16}
                      max={10000}
                      value={resizeConfig.width}
                      onChange={(e) => setResizeConfig((prev) => ({ ...prev, width: Math.max(16, Number(e.target.value) || 1080) }))}
                      className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono"
                      placeholder="Width"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setResizeConfig((prev) => ({ ...prev, width: prev.height, height: prev.width }))
                      }
                      className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-emerald-400 text-zinc-400 hover:text-zinc-100 cursor-pointer shrink-0"
                      title="Swap width and height"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={16}
                      max={10000}
                      value={resizeConfig.height}
                      onChange={(e) => setResizeConfig((prev) => ({ ...prev, height: Math.max(16, Number(e.target.value) || 1080) }))}
                      className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 font-mono"
                      placeholder="Height"
                    />
                  </div>
                )}

                {showNoUpscale && (
                  <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resizeConfig.noUpscale}
                      onChange={(e) => setResizeConfig((prev) => ({ ...prev, noUpscale: e.target.checked }))}
                      className="accent-emerald-400"
                    />
                    Don't enlarge smaller pictures
                  </label>
                )}

                {showBgColorPicker && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-zinc-400">Background fill</span>
                    <div className="flex items-center gap-1.5">
                      {['#ffffff', '#000000', '#f4f4f5'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setResizeConfig((prev) => ({ ...prev, bgColor: c }))}
                          className={`w-5 h-5 rounded border cursor-pointer ${
                            resizeConfig.bgColor === c ? 'border-emerald-400 scale-110' : 'border-zinc-600'
                          }`}
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                      <input
                        type="color"
                        value={resizeConfig.bgColor}
                        onChange={(e) => setResizeConfig((prev) => ({ ...prev, bgColor: e.target.value }))}
                        className="w-6 h-5 rounded bg-transparent border border-zinc-700 cursor-pointer"
                        title="Custom background color"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Collapsible Transform & Naming */}
              <div className="relative z-10 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAdvancedBatch((v) => !v)}
                  className="w-full flex items-center justify-between text-[11px] font-medium text-zinc-300 hover:text-emerald-400 cursor-pointer"
                >
                  <span>Rotate, Flip & File Naming</span>
                  {showAdvancedBatch ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showAdvancedBatch && (
                  <div className="space-y-3 pt-3">
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setBatchTransform((prev) => ({
                            ...prev,
                            rotation: ((prev.rotation + 270) % 360) as 0 | 90 | 180 | 270,
                          }))
                        }
                        className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-600 flex justify-center cursor-pointer"
                        title="Rotate 90° left"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBatchTransform((prev) => ({
                            ...prev,
                            rotation: ((prev.rotation + 90) % 360) as 0 | 90 | 180 | 270,
                          }))
                        }
                        className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-600 flex justify-center cursor-pointer"
                        title="Rotate 90° right"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBatchTransform((prev) => ({ ...prev, flipH: !prev.flipH }))}
                        className={`p-1.5 rounded border flex justify-center cursor-pointer ${
                          batchTransform.flipH ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800'
                        }`}
                        title="Flip horizontally"
                      >
                        <FlipHorizontal className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBatchTransform((prev) => ({ ...prev, flipV: !prev.flipV }))}
                        className={`p-1.5 rounded border flex justify-center cursor-pointer ${
                          batchTransform.flipV ? 'btn-accent border-transparent' : 'bg-zinc-950 border-zinc-800'
                        }`}
                        title="Flip vertically"
                      >
                        <FlipVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {batchTransform.rotation !== 0 && (
                      <div className="text-[10px] text-emerald-400">Rotation applied: {batchTransform.rotation}°</div>
                    )}

                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={batchNaming.prefix}
                        onChange={(e) => setBatchNaming((prev) => ({ ...prev, prefix: e.target.value }))}
                        placeholder="Prefix (e.g. web_)"
                        className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 text-[11px]"
                      />
                      <input
                        type="text"
                        value={batchNaming.suffix}
                        onChange={(e) => setBatchNaming((prev) => ({ ...prev, suffix: e.target.value }))}
                        placeholder="Suffix (e.g. _1280)"
                        className="px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-100 text-[11px]"
                      />
                    </div>
                    <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={batchNaming.sequential}
                        onChange={(e) => setBatchNaming((prev) => ({ ...prev, sequential: e.target.checked }))}
                        className="accent-emerald-400"
                      />
                      Add sequential numbers (_01, _02…)
                    </label>
                    <div className="text-[10px] text-zinc-500 font-mono truncate">
                      Example: {sampleOutName}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={selectedCount === 0 || processingBatch}
                onClick={() => processBatch()}
                className="relative z-10 w-full py-2.5 font-semibold btn-accent rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
              >
                {processingBatch && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {processingBatch
                  ? `Processing (${batchProgress.done}/${batchProgress.total})…`
                  : `Convert & Resize ${selectedCount} Picture${selectedCount === 1 ? '' : 's'}`}
              </button>
            </div>
          </div>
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

          {/* Preview Canvas / Compare View */}
          <div className="rounded-2xl bg-zinc-950/70 border border-zinc-800 p-4 sm:p-6 min-h-[420px] flex flex-col items-center justify-center gap-4">
            {editorBitmap ? (
              <>
                <div className="w-full flex items-center justify-between gap-2">
                  <div className="text-xs text-zinc-400 font-mono tabular-nums">
                    {editorMeta.w}×{editorMeta.h} px
                  </div>
                  <div className="tab-strip">
                    <button
                      type="button"
                      data-active={!editorCompareMode}
                      onClick={() => setEditorCompareMode(false)}
                      className="tab-btn"
                    >
                      <span>Edited View</span>
                    </button>
                    <button
                      type="button"
                      data-active={editorCompareMode}
                      onClick={() => {
                        renderEditorCanvas();
                        if (canvasRef.current) {
                          setEditorAfterUrl(canvasRef.current.toDataURL('image/png'));
                        }
                        setEditorCompareMode(true);
                      }}
                      className="tab-btn"
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Before / After</span>
                    </button>
                  </div>
                </div>

                <canvas
                  ref={canvasRef}
                  className={
                    editorCompareMode
                      ? 'hidden'
                      : 'max-w-full max-h-[68vh] rounded-lg shadow-2xl border border-zinc-800'
                  }
                />

                {editorCompareMode && editorOrigUrl && editorAfterUrl && (
                  <div className="w-full">
                    <ImageCompareSlider
                      beforeSrc={editorOrigUrl}
                      afterSrc={editorAfterUrl}
                      beforeLabel="Original"
                      afterLabel="Edited"
                      beforeMeta={`${editorBitmap.naturalWidth}×${editorBitmap.naturalHeight}`}
                      afterMeta={`${editorMeta.w}×${editorMeta.h}`}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-zinc-500 text-xs space-y-2">
                <Sliders className="w-8 h-8 mx-auto opacity-50" />
                <div className="text-sm font-medium text-zinc-300">Upload a picture to start editing</div>
                <p>Crop, rotate, flip, adjust color, apply presets, watermark, and compare before/after.</p>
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

      {/* Batch Before / After Compare Modal */}
      {batchCompareItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeBatchCompare}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-zinc-100 truncate">
                  Compare: {batchCompareItem.name}
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Drag the center line left or right to inspect sharpness and compression
                </p>
              </div>
              <button
                type="button"
                onClick={closeBatchCompare}
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-300 cursor-pointer"
                aria-label="Close comparison"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ImageCompareSlider
              beforeSrc={batchCompareItem.beforeUrl}
              afterSrc={batchCompareItem.afterUrl}
              beforeLabel="Original"
              afterLabel="Converted"
              beforeMeta={batchCompareItem.beforeMeta}
              afterMeta={batchCompareItem.afterMeta}
            />
          </div>
        </div>
      )}
    </div>
  );
};
