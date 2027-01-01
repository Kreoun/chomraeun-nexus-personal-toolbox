export type BatchOutputFormat = 'webp' | 'jpeg' | 'png' | 'avif' | 'keep';

export type BatchResizeMode =
  | 'original'
  | 'percent'
  | 'maxWidth'
  | 'maxHeight'
  | 'fitBox'
  | 'coverCrop'
  | 'containPad';

export interface BatchResizeConfig {
  mode: BatchResizeMode;
  percent: number; // 10 - 300
  width: number;
  height: number;
  noUpscale: boolean;
  bgColor: string;
}

export interface BatchTransformConfig {
  rotation: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
}

export interface BatchNamingConfig {
  prefix: string;
  suffix: string;
  sequential: boolean;
}

export interface ResizePlan {
  canvasW: number;
  canvasH: number;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
}

let cachedAvifSupport: boolean | null = null;

/** Probes whether the current browser can actually encode image/avif via canvas.toBlob. */
export async function detectAvifEncodeSupport(): Promise<boolean> {
  if (cachedAvifSupport !== null) return cachedAvifSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/avif', 0.5)
    );
    cachedAvifSupport = Boolean(blob && blob.type === 'image/avif' && blob.size > 0);
  } catch {
    cachedAvifSupport = false;
  }
  return cachedAvifSupport;
}

export function resolveMimeAndExt(
  format: BatchOutputFormat,
  originalFile: File
): { mime: string; ext: string; supportsAlpha: boolean; supportsQuality: boolean } {
  let effective = format;
  if (effective === 'keep') {
    const t = originalFile.type.toLowerCase();
    if (t === 'image/jpeg' || t === 'image/jpg') effective = 'jpeg';
    else if (t === 'image/webp') effective = 'webp';
    else if (t === 'image/avif') effective = 'avif';
    else effective = 'png';
  }

  switch (effective) {
    case 'jpeg':
      return { mime: 'image/jpeg', ext: 'jpg', supportsAlpha: false, supportsQuality: true };
    case 'webp':
      return { mime: 'image/webp', ext: 'webp', supportsAlpha: true, supportsQuality: true };
    case 'avif':
      return { mime: 'image/avif', ext: 'avif', supportsAlpha: true, supportsQuality: true };
    case 'png':
    default:
      return { mime: 'image/png', ext: 'png', supportsAlpha: true, supportsQuality: false };
  }
}

export function computeResizePlan(
  rawW: number,
  rawH: number,
  config: BatchResizeConfig,
  rotation: 0 | 90 | 180 | 270 = 0
): ResizePlan {
  const safeRawW = Math.max(1, rawW);
  const safeRawH = Math.max(1, rawH);
  const isRotated90 = rotation === 90 || rotation === 270;
  // Oriented source dimensions (after rotation)
  const srcW = isRotated90 ? safeRawH : safeRawW;
  const srcH = isRotated90 ? safeRawW : safeRawH;

  const targetWReq = Math.max(1, Math.round(config.width || srcW));
  const targetHReq = Math.max(1, Math.round(config.height || srcH));

  let canvasW = srcW;
  let canvasH = srcH;
  let cropX = 0;
  let cropY = 0;
  let cropW = srcW;
  let cropH = srcH;
  let drawX = 0;
  let drawY = 0;
  let drawW = srcW;
  let drawH = srcH;

  switch (config.mode) {
    case 'original': {
      canvasW = srcW;
      canvasH = srcH;
      drawW = srcW;
      drawH = srcH;
      break;
    }
    case 'percent': {
      const pct = Math.max(10, Math.min(300, config.percent || 100));
      const scale = config.noUpscale ? Math.min(1, pct / 100) : pct / 100;
      canvasW = Math.max(1, Math.round(srcW * scale));
      canvasH = Math.max(1, Math.round(srcH * scale));
      drawW = canvasW;
      drawH = canvasH;
      break;
    }
    case 'maxWidth': {
      const scale = config.noUpscale ? Math.min(1, targetWReq / srcW) : targetWReq / srcW;
      canvasW = Math.max(1, Math.round(srcW * scale));
      canvasH = Math.max(1, Math.round(srcH * scale));
      drawW = canvasW;
      drawH = canvasH;
      break;
    }
    case 'maxHeight': {
      const scale = config.noUpscale ? Math.min(1, targetHReq / srcH) : targetHReq / srcH;
      canvasW = Math.max(1, Math.round(srcW * scale));
      canvasH = Math.max(1, Math.round(srcH * scale));
      drawW = canvasW;
      drawH = canvasH;
      break;
    }
    case 'fitBox': {
      const rawScale = Math.min(targetWReq / srcW, targetHReq / srcH);
      const scale = config.noUpscale ? Math.min(1, rawScale) : rawScale;
      canvasW = Math.max(1, Math.round(srcW * scale));
      canvasH = Math.max(1, Math.round(srcH * scale));
      drawW = canvasW;
      drawH = canvasH;
      break;
    }
    case 'coverCrop': {
      const targetRatio = targetWReq / targetHReq;
      const srcRatio = srcW / srcH;
      if (srcRatio > targetRatio) {
        cropW = srcH * targetRatio;
        cropX = (srcW - cropW) / 2;
      } else {
        cropH = srcW / targetRatio;
        cropY = (srcH - cropH) / 2;
      }
      canvasW = targetWReq;
      canvasH = targetHReq;
      drawW = targetWReq;
      drawH = targetHReq;
      break;
    }
    case 'containPad': {
      const rawScale = Math.min(targetWReq / srcW, targetHReq / srcH);
      const scale = config.noUpscale ? Math.min(1, rawScale) : rawScale;
      canvasW = targetWReq;
      canvasH = targetHReq;
      drawW = Math.max(1, Math.round(srcW * scale));
      drawH = Math.max(1, Math.round(srcH * scale));
      drawX = Math.round((canvasW - drawW) / 2);
      drawY = Math.round((canvasH - drawH) / 2);
      break;
    }
  }

  return { canvasW, canvasH, cropX, cropY, cropW, cropH, drawX, drawY, drawW, drawH };
}

/**
 * Progressive 2x step-down renderer for crisper downscaling of high-resolution photos.
 */
function renderSourceToCanvas(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  cropX: number,
  cropY: number,
  cropW: number,
  cropH: number,
  drawW: number,
  drawH: number
): HTMLCanvasElement {
  let currCanvas = document.createElement('canvas');
  currCanvas.width = Math.max(1, Math.round(cropW));
  currCanvas.height = Math.max(1, Math.round(cropH));
  const currCtx = currCanvas.getContext('2d');
  if (currCtx) {
    currCtx.imageSmoothingEnabled = true;
    currCtx.imageSmoothingQuality = 'high';
    currCtx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, currCanvas.width, currCanvas.height);
  }

  // Step down by half until within 2x of the final target size
  while (currCanvas.width * 0.5 > drawW && currCanvas.height * 0.5 > drawH) {
    const nextW = Math.max(Math.round(drawW), Math.floor(currCanvas.width * 0.5));
    const nextH = Math.max(Math.round(drawH), Math.floor(currCanvas.height * 0.5));
    const next = document.createElement('canvas');
    next.width = nextW;
    next.height = nextH;
    const nextCtx = next.getContext('2d');
    if (!nextCtx) break;
    nextCtx.imageSmoothingEnabled = true;
    nextCtx.imageSmoothingQuality = 'high';
    nextCtx.drawImage(currCanvas, 0, 0, currCanvas.width, currCanvas.height, 0, 0, nextW, nextH);
    currCanvas = next;
  }

  // Suppress unused param warning while keeping signature explicit
  void srcW;
  void srcH;
  return currCanvas;
}

export async function processSingleBatchImage(params: {
  file: File;
  objectUrl: string;
  format: BatchOutputFormat;
  quality: number; // 10 - 100
  resize: BatchResizeConfig;
  transform: BatchTransformConfig;
  maxSizeKb?: number | null;
}): Promise<{ blob: Blob; width: number; height: number; ext: string; mime: string; usedQuality: number }> {
  const { file, objectUrl, format, quality, resize, transform, maxSizeKb } = params;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Unable to decode "${file.name}"`));
    el.src = objectUrl;
  });

  const rawW = img.naturalWidth;
  const rawH = img.naturalHeight;
  if (!rawW || !rawH) {
    throw new Error(`Invalid dimensions in "${file.name}"`);
  }

  // First apply rotation / flip into an oriented intermediate canvas if transformed
  const hasTransform = transform.rotation !== 0 || transform.flipH || transform.flipV;
  let orientedSource: HTMLImageElement | HTMLCanvasElement = img;
  let orientedW = rawW;
  let orientedH = rawH;

  if (hasTransform) {
    const isRot90 = transform.rotation === 90 || transform.rotation === 270;
    orientedW = isRot90 ? rawH : rawW;
    orientedH = isRot90 ? rawW : rawH;
    const tCanvas = document.createElement('canvas');
    tCanvas.width = orientedW;
    tCanvas.height = orientedH;
    const tCtx = tCanvas.getContext('2d');
    if (tCtx) {
      tCtx.translate(orientedW / 2, orientedH / 2);
      tCtx.rotate((transform.rotation * Math.PI) / 180);
      tCtx.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1);
      tCtx.drawImage(img, -rawW / 2, -rawH / 2, rawW, rawH);
    }
    orientedSource = tCanvas;
  }

  const plan = computeResizePlan(orientedW, orientedH, resize, 0);
  const info = resolveMimeAndExt(format, file);

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = plan.canvasW;
  outputCanvas.height = plan.canvasH;
  const outCtx = outputCanvas.getContext('2d');
  if (!outCtx) {
    throw new Error('Could not initialize canvas context.');
  }

  const needsBgFill = !info.supportsAlpha || resize.mode === 'containPad';
  if (needsBgFill) {
    outCtx.fillStyle = resize.bgColor || '#ffffff';
    outCtx.fillRect(0, 0, plan.canvasW, plan.canvasH);
  }

  const stepped = renderSourceToCanvas(
    orientedSource,
    orientedW,
    orientedH,
    plan.cropX,
    plan.cropY,
    plan.cropW,
    plan.cropH,
    plan.drawW,
    plan.drawH
  );
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(stepped, 0, 0, stepped.width, stepped.height, plan.drawX, plan.drawY, plan.drawW, plan.drawH);

  const toBlobAsync = (mime: string, q?: number) =>
    new Promise<Blob>((resolve, reject) => {
      outputCanvas.toBlob(
        (b) => (b && b.size > 0 ? resolve(b) : reject(new Error(`Failed to encode ${mime}`))),
        mime,
        q
      );
    });

  // Fallback gracefully if a browser fails to encode AVIF
  let activeMime = info.mime;
  let activeExt = info.ext;
  let supportsQuality = info.supportsQuality;
  let usedQuality = Math.max(10, Math.min(100, quality));

  const encodeWithLimit = async (mime: string, canAdjustQuality: boolean): Promise<Blob> => {
    const targetBytes = maxSizeKb && maxSizeKb > 0 ? maxSizeKb * 1024 : null;
    if (!targetBytes || !canAdjustQuality) {
      usedQuality = Math.max(10, Math.min(100, quality));
      return toBlobAsync(mime, canAdjustQuality ? usedQuality / 100 : undefined);
    }

    const first = await toBlobAsync(mime, quality / 100);
    if (first.size <= targetBytes) {
      usedQuality = quality;
      return first;
    }

    // Binary search quality between 15 and current quality to stay under targetBytes
    let lo = 15;
    let hi = Math.max(15, quality);
    let bestBlob = first;
    let bestQ = quality;
    for (let step = 0; step < 6; step++) {
      const mid = Math.round((lo + hi) / 2);
      const candidate = await toBlobAsync(mime, mid / 100);
      if (candidate.size <= targetBytes) {
        bestBlob = candidate;
        bestQ = mid;
        lo = mid + 1;
      } else {
        bestBlob = candidate.size < bestBlob.size ? candidate : bestBlob;
        hi = mid - 1;
      }
    }
    usedQuality = bestQ;
    return bestBlob;
  };

  let blob: Blob;
  try {
    blob = await encodeWithLimit(activeMime, supportsQuality);
    if (activeMime === 'image/avif' && blob.type !== 'image/avif') {
      activeMime = 'image/webp';
      activeExt = 'webp';
      supportsQuality = true;
      blob = await encodeWithLimit(activeMime, true);
    }
  } catch {
    if (activeMime === 'image/avif') {
      activeMime = 'image/webp';
      activeExt = 'webp';
      supportsQuality = true;
      blob = await encodeWithLimit(activeMime, true);
    } else {
      throw new Error(`Could not convert "${file.name}" to ${activeExt.toUpperCase()}.`);
    }
  }

  return {
    blob,
    width: plan.canvasW,
    height: plan.canvasH,
    ext: activeExt,
    mime: activeMime,
    usedQuality,
  };
}

export function buildOutputFilename(
  originalName: string,
  ext: string,
  naming: BatchNamingConfig,
  index: number,
  total: number
): string {
  const base = originalName.replace(/\.[^.]+$/, '').trim() || 'image';
  const padLen = Math.max(2, String(total).length);
  const seq = naming.sequential ? `_${String(index + 1).padStart(padLen, '0')}` : '';
  const prefix = naming.prefix.trim().replace(/[\\/:*?"<>|]/g, '');
  const suffix = naming.suffix.trim().replace(/[\\/:*?"<>|]/g, '');
  return `${prefix}${base}${suffix}${seq}.${ext}`;
}

export function ensureUniqueNames<T extends { name: string }>(entries: T[]): T[] {
  const used = new Map<string, number>();
  return entries.map((entry) => {
    const key = entry.name.toLowerCase();
    const count = used.get(key) ?? 0;
    used.set(key, count + 1);
    if (count === 0) return entry;
    const dot = entry.name.lastIndexOf('.');
    if (dot > 0) {
      const stem = entry.name.slice(0, dot);
      const ext = entry.name.slice(dot);
      return { ...entry, name: `${stem}_(${count + 1})${ext}` };
    }
    return { ...entry, name: `${entry.name}_(${count + 1})` };
  });
}

export const RESIZE_PRESETS: {
  id: string;
  label: string;
  short: string;
  config: Partial<BatchResizeConfig>;
}[] = [
  { id: 'orig', label: 'Original', short: 'No resize', config: { mode: 'original' } },
  { id: '50pct', label: '50%', short: 'Half size', config: { mode: 'percent', percent: 50, noUpscale: true } },
  { id: 'hd', label: '1920px', short: 'Full HD W', config: { mode: 'maxWidth', width: 1920, noUpscale: true } },
  { id: 'web', label: '1280px', short: 'Web W', config: { mode: 'maxWidth', width: 1280, noUpscale: true } },
  { id: 'thumb', label: '800px', short: 'Thumb W', config: { mode: 'maxWidth', width: 800, noUpscale: true } },
  { id: 'sq1080', label: '1080²', short: 'Square', config: { mode: 'coverCrop', width: 1080, height: 1080 } },
  { id: 'og', label: '1200×630', short: 'Social OG', config: { mode: 'coverCrop', width: 1200, height: 630 } },
  { id: 'story', label: '1080×1920', short: 'Story 9:16', config: { mode: 'coverCrop', width: 1080, height: 1920 } },
];
