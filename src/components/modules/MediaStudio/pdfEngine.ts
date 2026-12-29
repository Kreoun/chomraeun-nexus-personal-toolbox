import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  downloadBlob(new Blob([buffer], { type: 'application/pdf' }), filename);
}

export interface PdfMetadataInfo {
  pageCount: number;
  widthPt: number;
  heightPt: number;
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
}

export async function inspectPdf(file: File): Promise<PdfMetadataInfo> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const first = doc.getPageCount() > 0 ? doc.getPage(0) : null;
  const size = first ? first.getSize() : { width: 0, height: 0 };
  return {
    pageCount: doc.getPageCount(),
    widthPt: Math.round(size.width),
    heightPt: Math.round(size.height),
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: doc.getKeywords() || '',
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || '',
  };
}

export async function updatePdfMetadata(
  file: File,
  meta: { title: string; author: string; subject: string; keywords: string }
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  doc.setTitle(meta.title);
  doc.setAuthor(meta.author);
  doc.setSubject(meta.subject);
  doc.setKeywords(
    meta.keywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  doc.setModificationDate(new Date());
  return doc.save();
}

export async function mergePdfFiles(files: File[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const buf = await file.arrayBuffer();
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    const indices = doc.getPageIndices();
    const copied = await merged.copyPages(doc, indices);
    copied.forEach((p) => merged.addPage(p));
  }
  return merged.save();
}

export interface PagePlanItem {
  id: string;
  originalIndex: number; // 0-based
  rotation: number; // 0, 90, 180, 270
  thumbnail: string;
}

export async function renderPdfThumbnails(file: File, maxPages = 60, scale = 0.35): Promise<PagePlanItem[]> {
  const buf = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
  const pdf = await loadingTask.promise;
  const count = Math.min(pdf.numPages, maxPages);
  const items: PagePlanItem[] = [];

  for (let i = 1; i <= count; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }
    items.push({
      id: `p-${i}-${Date.now()}`,
      originalIndex: i - 1,
      rotation: 0,
      thumbnail: canvas.toDataURL('image/jpeg', 0.72),
    });
  }
  return items;
}

export function parsePageRanges(input: string, totalPages: number): number[] {
  const cleaned = input.trim();
  if (!cleaned) return Array.from({ length: totalPages }, (_, i) => i);
  const result: number[] = [];
  const seen = new Set<number>();

  for (const part of cleaned.split(',')) {
    const token = part.trim();
    if (!token) continue;
    const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Math.max(1, parseInt(rangeMatch[1], 10));
      const end = Math.min(totalPages, parseInt(rangeMatch[2], 10));
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (!seen.has(p - 1)) {
          seen.add(p - 1);
          result.push(p - 1);
        }
      }
    } else if (/^\d+$/.test(token)) {
      const p = parseInt(token, 10);
      if (p >= 1 && p <= totalPages && !seen.has(p - 1)) {
        seen.add(p - 1);
        result.push(p - 1);
      }
    }
  }
  return result;
}

export async function organizePdfPages(
  file: File,
  plan: { originalIndex: number; rotation: number }[]
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const src = await PDFDocument.load(buf, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(
    src,
    plan.map((p) => p.originalIndex)
  );
  copied.forEach((page, i) => {
    const extra = plan[i].rotation || 0;
    if (extra !== 0) {
      const existing = page.getRotation().angle;
      page.setRotation(degrees((existing + extra) % 360));
    }
    out.addPage(page);
  });
  return out.save();
}

export interface RenderedImageResult {
  name: string;
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

export async function convertPdfToImages(
  file: File,
  options: {
    format: 'png' | 'jpeg' | 'webp';
    scale: number;
    quality: number;
    rangeInput: string;
  },
  onProgress?: (current: number, total: number) => void
): Promise<RenderedImageResult[]> {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
  const indices = parsePageRanges(options.rangeInput, pdf.numPages);
  const baseName = file.name.replace(/\.pdf$/i, '') || 'page';
  const ext = options.format === 'jpeg' ? 'jpg' : options.format;
  const mime = `image/${options.format}`;
  const results: RenderedImageResult[] = [];

  for (let i = 0; i < indices.length; i++) {
    const pageNum = indices[i] + 1;
    onProgress?.(i + 1, indices.length);
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: options.scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (options.format === 'jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b || new Blob()), mime, options.quality)
    );
    results.push({
      name: `${baseName}_page_${String(pageNum).padStart(2, '0')}.${ext}`,
      blob,
      dataUrl: canvas.toDataURL(mime, options.format === 'png' ? undefined : 0.65),
      width: canvas.width,
      height: canvas.height,
    });
  }
  return results;
}

export async function downloadAsZip(
  items: { name: string; blob: Blob }[],
  zipFilename: string
): Promise<void> {
  const zip = new JSZip();
  items.forEach((item) => zip.file(item.name, item.blob));
  const content = await zip.generateAsync({ type: 'blob' });
  downloadBlob(content, zipFilename);
}

async function fileToImageBytes(
  file: File
): Promise<{ bytes: Uint8Array; kind: 'png' | 'jpg'; width: number; height: number }> {
  // Directly embed native JPEG/PNG for lossless quality; transcode WebP/GIF to PNG via canvas
  if (file.type === 'image/png' || file.type === 'image/jpeg') {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();
    return { bytes, kind: file.type === 'image/png' ? 'png' : 'jpg', width, height };
  }
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(bitmap, 0, 0);
  const { width, height } = bitmap;
  bitmap.close();
  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/png')
  );
  return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: 'png', width, height };
}

export async function imagesToPdf(
  files: File[],
  options: {
    pageSize: 'a4' | 'letter' | 'fit';
    orientation: 'auto' | 'portrait' | 'landscape';
    marginPt: number;
  }
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const presets = {
    a4: [595.28, 841.89],
    letter: [612, 792],
  };

  for (const file of files) {
    const imgInfo = await fileToImageBytes(file);
    const embedded =
      imgInfo.kind === 'png'
        ? await pdf.embedPng(imgInfo.bytes)
        : await pdf.embedJpg(imgInfo.bytes);

    let pageW: number;
    let pageH: number;
    if (options.pageSize === 'fit') {
      pageW = imgInfo.width + options.marginPt * 2;
      pageH = imgInfo.height + options.marginPt * 2;
    } else {
      const [baseW, baseH] = presets[options.pageSize];
      const isImgLandscape = imgInfo.width > imgInfo.height;
      const useLandscape =
        options.orientation === 'landscape' ||
        (options.orientation === 'auto' && isImgLandscape);
      pageW = useLandscape ? baseH : baseW;
      pageH = useLandscape ? baseW : baseH;
    }

    const page = pdf.addPage([pageW, pageH]);
    const maxW = Math.max(10, pageW - options.marginPt * 2);
    const maxH = Math.max(10, pageH - options.marginPt * 2);
    const scale = Math.min(maxW / imgInfo.width, maxH / imgInfo.height);
    const drawW = imgInfo.width * scale;
    const drawH = imgInfo.height * scale;
    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return pdf.save();
}

function hexToRgb01(hex: string) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

export async function watermarkPdf(
  file: File,
  options: {
    text: string;
    fontSize: number;
    opacity: number;
    angle: number;
    colorHex: string;
    position: 'diagonal' | 'top' | 'bottom';
    firstPageOnly: boolean;
  }
): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const color = hexToRgb01(options.colorHex || '#dc2626');
  const pages = doc.getPages();

  pages.forEach((page, idx) => {
    if (options.firstPageOnly && idx > 0) return;
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);

    if (options.position === 'top') {
      page.drawText(options.text, {
        x: Math.max(24, (width - textWidth) / 2),
        y: height - options.fontSize - 28,
        size: options.fontSize,
        font,
        color,
        opacity: options.opacity,
      });
    } else if (options.position === 'bottom') {
      page.drawText(options.text, {
        x: Math.max(24, (width - textWidth) / 2),
        y: 28,
        size: options.fontSize,
        font,
        color,
        opacity: options.opacity,
      });
    } else {
      page.drawText(options.text, {
        x: width / 2 - textWidth / 2.6,
        y: height / 2 - options.fontSize / 2,
        size: options.fontSize,
        font,
        color,
        opacity: options.opacity,
        rotate: degrees(options.angle),
      });
    }
  });

  return doc.save();
}
