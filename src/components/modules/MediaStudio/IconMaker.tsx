import React, { useState, useRef } from 'react';
import {
  Upload,
  Download,
  Archive,
  Sparkles,
  Check,
  Loader2,
  Minimize2,
  Image as ImageIcon,
  User,
} from 'lucide-react';
import JSZip from 'jszip';
import { downloadBlob, formatBytes } from './pdfEngine';

interface IconMakerProps {
  onUseAsAppLogo?: (dataUrl: string) => void;
  onUseAsProfilePhoto?: (dataUrl: string) => void;
}

type IconShape = 'square' | 'rounded' | 'circle';

const ICON_SIZES = [16, 32, 48, 64, 96, 128, 180, 192, 256, 512];
const ICO_EMBED_SIZES = [16, 32, 48, 64, 256];
const TARGET_KB_PRESETS = [50, 100, 200, 500, 1024];

interface GeneratedIcon {
  size: number;
  blob: Blob;
  url: string;
}

/** Build a genuine multi-resolution binary .ico containing PNG frames (16–256px) */
async function buildMultiSizeIco(icons: GeneratedIcon[]): Promise<Blob> {
  const frames: { size: number; bytes: Uint8Array }[] = [];
  for (const s of ICO_EMBED_SIZES) {
    const match = icons.find((i) => i.size === s);
    if (match) {
      frames.push({ size: s, bytes: new Uint8Array(await match.blob.arrayBuffer()) });
    }
  }
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + frames.length * dirEntrySize;
  const totalSize = offset + frames.reduce((acc, f) => acc + f.bytes.byteLength, 0);

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const out = new Uint8Array(buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: 1 = ICO
  view.setUint16(4, frames.length, true); // count

  frames.forEach((frame, idx) => {
    const pos = headerSize + idx * dirEntrySize;
    view.setUint8(pos + 0, frame.size >= 256 ? 0 : frame.size);
    view.setUint8(pos + 1, frame.size >= 256 ? 0 : frame.size);
    view.setUint8(pos + 2, 0); // color count
    view.setUint8(pos + 3, 0); // reserved
    view.setUint16(pos + 4, 1, true); // color planes
    view.setUint16(pos + 6, 32, true); // bits per pixel
    view.setUint32(pos + 8, frame.bytes.byteLength, true);
    view.setUint32(pos + 12, offset, true);
    out.set(frame.bytes, offset);
    offset += frame.bytes.byteLength;
  });

  return new Blob([buffer], { type: 'image/x-icon' });
}

/** High-quality square-cropped icon draw with optional shape mask, padding, and background fill */
function drawIconCanvas(
  img: HTMLImageElement,
  size: number,
  shape: IconShape,
  paddingPct: number,
  bgColor: string | null
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  // Clip mask
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  } else if (shape === 'rounded') {
    const r = size * 0.22;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(size, 0, size, size, r);
    ctx.arcTo(size, size, 0, size, r);
    ctx.arcTo(0, size, 0, 0, r);
    ctx.arcTo(0, 0, size, 0, r);
    ctx.closePath();
    ctx.clip();
  }

  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);
  }

  // Center square crop from original
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const pad = (paddingPct / 100) * size;
  const drawSize = Math.max(1, size - pad * 2);
  ctx.drawImage(img, sx, sy, side, side, pad, pad, drawSize, drawSize);
  ctx.restore();
  return canvas;
}

/** Smart binary-search compression to fit any big picture under a target KB limit */
async function shrinkImageToTargetKB(
  img: HTMLImageElement,
  targetKB: number,
  format: 'webp' | 'jpeg'
): Promise<{ blob: Blob; width: number; height: number; quality: number }> {
  const targetBytes = targetKB * 1024;
  const mime = `image/${format}`;
  let scale = 1;
  let bestBlob: Blob | null = null;
  let bestW = img.naturalWidth;
  let bestH = img.naturalHeight;
  let bestQ = 0.85;

  for (let pass = 0; pass < 6; pass++) {
    const w = Math.max(32, Math.round(img.naturalWidth * scale));
    const h = Math.max(32, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (format === 'jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
    }

    let lo = 0.12;
    let hi = 0.94;
    let passBlob: Blob | null = null;
    let passQ = lo;

    for (let step = 0; step < 6; step++) {
      const mid = (lo + hi) / 2;
      const b = await new Promise<Blob>((resolve) =>
        canvas.toBlob((res) => resolve(res || new Blob()), mime, mid)
      );
      if (b.size <= targetBytes) {
        passBlob = b;
        passQ = mid;
        lo = mid;
      } else {
        hi = mid;
      }
      if (!bestBlob || b.size < bestBlob.size) {
        bestBlob = b;
        bestW = w;
        bestH = h;
        bestQ = mid;
      }
    }

    if (passBlob) {
      return { blob: passBlob, width: w, height: h, quality: Math.round(passQ * 100) };
    }
    scale *= 0.72;
  }

  return {
    blob: bestBlob || new Blob(),
    width: bestW,
    height: bestH,
    quality: Math.round(bestQ * 100),
  };
}

export const IconMaker: React.FC<IconMakerProps> = ({
  onUseAsAppLogo,
  onUseAsProfilePhoto,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Target-KB Shrinker State
  const [targetKB, setTargetKB] = useState<number>(200);
  const [shrinkFormat, setShrinkFormat] = useState<'webp' | 'jpeg'>('webp');
  const [shrinking, setShrinking] = useState(false);
  const [shrinkResult, setShrinkResult] = useState<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
    quality: number;
  } | null>(null);

  // Icon Generator State
  const [shape, setShape] = useState<IconShape>('rounded');
  const [paddingPct, setPaddingPct] = useState<number>(0);
  const [useBg, setUseBg] = useState<boolean>(false);
  const [bgColor, setBgColor] = useState<string>('#0f172a');
  const [generatingIcons, setGeneratingIcons] = useState(false);
  const [icons, setIcons] = useState<GeneratedIcon[]>([]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const loadImage = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      flash('Please select a valid picture (PNG, JPG, WebP, GIF, or SVG).');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (shrinkResult?.url) URL.revokeObjectURL(shrinkResult.url);
      icons.forEach((ic) => URL.revokeObjectURL(ic.url));
      setSourceFile(file);
      setSourceImg(img);
      setShrinkResult(null);
      setIcons([]);
      URL.revokeObjectURL(url);
      flash(`Loaded ${file.name} (${img.naturalWidth}×${img.naturalHeight} · ${formatBytes(file.size)}).`);
    };
    img.src = url;
  };

  const handleShrink = async () => {
    if (!sourceImg) return;
    setShrinking(true);
    try {
      const res = await shrinkImageToTargetKB(sourceImg, targetKB, shrinkFormat);
      if (shrinkResult?.url) URL.revokeObjectURL(shrinkResult.url);
      setShrinkResult({ ...res, url: URL.createObjectURL(res.blob) });
      flash(`Shrunk to ${formatBytes(res.blob.size)} (${res.width}×${res.height} @ ${res.quality}% quality).`);
    } finally {
      setShrinking(false);
    }
  };

  const handleGenerateIcons = async () => {
    if (!sourceImg) return;
    setGeneratingIcons(true);
    icons.forEach((ic) => URL.revokeObjectURL(ic.url));
    const list: GeneratedIcon[] = [];
    for (const size of ICON_SIZES) {
      const canvas = drawIconCanvas(sourceImg, size, shape, paddingPct, useBg ? bgColor : null);
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b || new Blob()), 'image/png')
      );
      list.push({ size, blob, url: URL.createObjectURL(blob) });
    }
    setIcons(list);
    setGeneratingIcons(false);
    flash(`Generated ${list.length} crisp icon sizes + Windows/Web .ico ready.`);
  };

  const handleDownloadIco = async () => {
    if (icons.length === 0) return;
    const ico = await buildMultiSizeIco(icons);
    downloadBlob(ico, 'favicon.ico');
    flash(`Downloaded multi-size favicon.ico (${formatBytes(ico.size)}).`);
  };

  const handleDownloadIconZip = async () => {
    if (icons.length === 0) return;
    const zip = new JSZip();
    for (const ic of icons) {
      zip.file(`icon-${ic.size}x${ic.size}.png`, ic.blob);
    }
    const ico = await buildMultiSizeIco(icons);
    zip.file('favicon.ico', ico);
    const manifest = {
      name: 'My App',
      short_name: 'App',
      icons: [
        { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
    };
    zip.file('site.webmanifest', JSON.stringify(manifest, null, 2));
    const snippet = [
      '<link rel="icon" href="/favicon.ico" sizes="any">',
      '<link rel="icon" type="image/png" sizes="32x32" href="/icon-32x32.png">',
      '<link rel="apple-touch-icon" sizes="180x180" href="/icon-180x180.png">',
      '<link rel="manifest" href="/site.webmanifest">',
    ].join('\n');
    zip.file('HTML_SNIPPET.txt', snippet);
    const out = await zip.generateAsync({ type: 'blob' });
    downloadBlob(out, `${(sourceFile?.name || 'app').replace(/\.[^.]+$/, '')}_icon_pack.zip`);
    flash('Downloaded full Icon Pack ZIP (10 PNGs + favicon.ico + manifest).');
  };

  const applyToVault = (target: 'logo' | 'profile') => {
    if (!sourceImg) return;
    const size = target === 'logo' ? 256 : 384;
    const canvas = drawIconCanvas(sourceImg, size, shape, paddingPct, useBg ? bgColor : null);
    const dataUrl = canvas.toDataURL('image/png');
    if (target === 'logo' && onUseAsAppLogo) {
      onUseAsAppLogo(dataUrl);
      flash('Applied as your App Logo in the sidebar!');
    } else if (target === 'profile' && onUseAsProfilePhoto) {
      onUseAsProfilePhoto(dataUrl);
      flash('Applied as your Profile Photo!');
    }
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          loadImage(e.dataTransfer.files?.[0]);
        }}
        className="p-6 rounded-2xl border-2 border-dashed border-zinc-700 hover:border-emerald-400/70 bg-zinc-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden">
            {sourceImg ? (
              <img src={sourceImg.src} alt="Source" className="w-full h-full object-cover" />
            ) : (
              <Upload className="w-5 h-5 text-emerald-400" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-zinc-100 truncate">
              {sourceFile ? sourceFile.name : 'Upload any big picture to shrink or turn into icons'}
            </div>
            <div className="text-xs text-zinc-400 mt-0.5 font-mono">
              {sourceImg && sourceFile
                ? `${sourceImg.naturalWidth}×${sourceImg.naturalHeight} px · ${formatBytes(sourceFile.size)}`
                : 'PNG, JPG, WebP, GIF, SVG · Supports 4K+ photos'}
            </div>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            loadImage(e.target.files?.[0]);
            if (inputRef.current) inputRef.current.value = '';
          }}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="px-4 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer shrink-0 whitespace-nowrap"
        >
          {sourceFile ? 'Change Picture' : 'Choose Big Picture'}
        </button>
      </div>

      {sourceImg && sourceFile && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* LEFT: Smart Target-KB Shrinker */}
          <section className="vault-card space-y-4 text-xs">
            <div className="relative z-10 flex items-center gap-2">
              <div className="w-9 h-9 icon-emblem shrink-0">
                <Minimize2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Smart Shrink to Target Size</h3>
                <p className="text-[11px] text-zinc-400">
                  Automatically finds the sharpest quality & size under your exact KB limit.
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-3">
              <div>
                <div className="text-[11px] text-zinc-400 mb-1.5">Maximum File Size</div>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_KB_PRESETS.map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => setTargetKB(kb)}
                      className={`px-2.5 py-1.5 rounded-lg border font-mono cursor-pointer ${
                        targetKB === kb
                          ? 'btn-accent border-transparent font-semibold'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      {kb >= 1024 ? '1 MB' : `${kb} KB`}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={10}
                    max={10240}
                    value={targetKB}
                    onChange={(e) => setTargetKB(Math.max(10, Number(e.target.value) || 100))}
                    className="w-24 px-2.5 py-1 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-mono"
                    title="Custom KB limit"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['webp', 'jpeg'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setShrinkFormat(fmt)}
                    className={`py-1.5 rounded-lg border font-semibold uppercase cursor-pointer ${
                      shrinkFormat === fmt
                        ? 'btn-accent border-transparent'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                    }`}
                  >
                    {fmt === 'jpeg' ? 'JPG (Universal)' : 'WebP (Smallest)'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={shrinking}
                onClick={handleShrink}
                className="w-full py-2.5 font-semibold btn-accent rounded-lg cursor-pointer flex items-center justify-center gap-1.5"
              >
                {shrinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Minimize2 className="w-4 h-4" />}
                Shrink Under {targetKB >= 1024 ? `${(targetKB / 1024).toFixed(1)} MB` : `${targetKB} KB`}
              </button>
            </div>

            {shrinkResult && (
              <div className="relative z-10 p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={shrinkResult.url}
                    alt="Shrunk preview"
                    className="w-14 h-14 rounded-lg object-cover border border-zinc-800 shrink-0"
                  />
                  <div className="min-w-0 font-mono text-[11px]">
                    <div className="text-zinc-400">
                      {formatBytes(sourceFile.size)} →{' '}
                      <span className="text-emerald-400 font-bold">{formatBytes(shrinkResult.blob.size)}</span>
                    </div>
                    <div className="text-zinc-400 mt-0.5">
                      {shrinkResult.width}×{shrinkResult.height} · Q{shrinkResult.quality}% ·{' '}
                      <span className="text-emerald-400">
                        -{Math.max(0, Math.round((1 - shrinkResult.blob.size / sourceFile.size) * 100))}% smaller
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(
                      shrinkResult.blob,
                      `${sourceFile.name.replace(/\.[^.]+$/, '')}_${targetKB}kb.${shrinkFormat === 'jpeg' ? 'jpg' : 'webp'}`
                    )
                  }
                  className="px-3 py-2 rounded-lg btn-accent font-semibold cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>
            )}
          </section>

          {/* RIGHT: Icon & Favicon Pack Generator */}
          <section className="vault-card space-y-4 text-xs">
            <div className="relative z-10 flex items-center gap-2">
              <div className="w-9 h-9 icon-emblem shrink-0" style={{ '--card-accent': '#a855f7' } as React.CSSProperties}>
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Icon, Avatar & Favicon Pack Maker</h3>
                <p className="text-[11px] text-zinc-400">
                  Auto square-crop into 10 PNG sizes + real multi-size <span className="font-mono">favicon.ico</span>.
                </p>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-1.5">
              {([
                ['square', 'Square'],
                ['rounded', 'Rounded Icon'],
                ['circle', 'Circle Avatar'],
              ] as [IconShape, string][]).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setShape(id)}
                  className={`py-1.5 rounded-lg border font-medium cursor-pointer ${
                    shape === id ? 'btn-accent border-transparent font-semibold' : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Inner Padding</span>
                  <span className="font-mono">{paddingPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={paddingPct}
                  onChange={(e) => setPaddingPct(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
              <div className="flex items-end gap-2">
                <label className="flex items-center gap-1.5 text-[11px] text-zinc-300 cursor-pointer pb-1.5">
                  <input type="checkbox" checked={useBg} onChange={(e) => setUseBg(e.target.checked)} className="accent-emerald-400" />
                  Background
                </label>
                {useBg && (
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-7 rounded bg-transparent border border-zinc-800 cursor-pointer"
                  />
                )}
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={generatingIcons}
                onClick={handleGenerateIcons}
                className="flex-1 py-2.5 font-semibold btn-accent rounded-lg cursor-pointer flex items-center justify-center gap-1.5"
              >
                {generatingIcons ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Generate 10 Icons + .ico
              </button>
              {onUseAsAppLogo && (
                <button
                  type="button"
                  onClick={() => applyToVault('logo')}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 hover:border-emerald-400 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5"
                  title="Apply immediately as this site's sidebar logo"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                  Use as Logo
                </button>
              )}
              {onUseAsProfilePhoto && (
                <button
                  type="button"
                  onClick={() => applyToVault('profile')}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 hover:border-sky-400 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5"
                  title="Apply immediately as your profile photo"
                >
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  Use as Avatar
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Generated Icon Gallery */}
      {icons.length > 0 && (
        <section className="vault-card space-y-4">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                Generated Icon Set ({icons.length} PNG Sizes + Multi-Size .ico)
              </h3>
              <p className="text-xs text-zinc-400">
                Click any icon to save it individually, or grab the full Windows/Web/PWA bundle.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadIco}
                className="px-3.5 py-2 text-xs font-medium bg-zinc-950 border border-zinc-800 hover:border-emerald-400 rounded-lg text-zinc-200 cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                Download favicon.ico
              </button>
              <button
                type="button"
                onClick={handleDownloadIconZip}
                className="px-3.5 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer flex items-center gap-1.5"
              >
                <Archive className="w-3.5 h-3.5" />
                Download Icon Pack ZIP
              </button>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
            {icons.map((ic) => (
              <button
                key={ic.size}
                type="button"
                onClick={() => downloadBlob(ic.blob, `icon-${ic.size}x${ic.size}.png`)}
                className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-emerald-400 flex flex-col items-center gap-2 cursor-pointer transition-colors group"
                title={`Download ${ic.size}×${ic.size} PNG (${formatBytes(ic.blob.size)})`}
              >
                <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-[repeating-conic-gradient(#27272a_0%_25%,#18181b_0%_50%)] bg-[length:10px_10px]">
                  <img
                    src={ic.url}
                    alt={`${ic.size}px icon`}
                    className="max-w-10 max-h-10 object-contain"
                    style={{ width: Math.min(40, ic.size), height: Math.min(40, ic.size) }}
                  />
                </div>
                <div className="text-center leading-tight">
                  <div className="text-[11px] font-mono font-semibold text-zinc-200 group-hover:text-emerald-400">
                    {ic.size}px
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500">{formatBytes(ic.blob.size)}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
