import { applyBrandWatermark, type WatermarkOptions } from './watermark';

export interface CompressedImageResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  savingsPercent: number;
  width: number;
  height: number;
  watermarked: boolean;
}

export interface CompressionOptions {
  maxDimension?: number;
  quality?: number;
  mimeType?: 'image/webp' | 'image/jpeg';
  watermark?: WatermarkOptions;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível ler a imagem selecionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses architectural photos in-browser before uploading to Vercel Blob.
 * Resizes proportionally to maxDimension, optionally applies the transparent brand watermark,
 * and encodes as crisp high-efficiency WebP.
 */
export async function compressImageFile(
  file: File,
  options: CompressionOptions = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 1920;
  const quality = options.quality ?? 0.85;
  const preferredMime = options.mimeType ?? 'image/webp';

  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return {
      file,
      originalSize: file.size,
      compressedSize: file.size,
      savingsPercent: 0,
      width: 0,
      height: 0,
      watermarked: false,
    };
  }

  const img = await loadImageElement(file);
  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contexto gráfico indisponível para compressão.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const watermarked = await applyBrandWatermark(
    ctx,
    targetWidth,
    targetHeight,
    options.watermark
  );

  let blob = await canvasToBlob(canvas, preferredMime, quality);
  let finalMime = preferredMime;

  // Fallback to JPEG if browser lacks WebP canvas export
  if (!blob || (preferredMime === 'image/webp' && blob.type !== 'image/webp')) {
    finalMime = 'image/jpeg';
    blob = await canvasToBlob(canvas, finalMime, quality);
  }

  if (!blob) {
    return {
      file,
      originalSize: file.size,
      compressedSize: file.size,
      savingsPercent: 0,
      width: targetWidth,
      height: targetHeight,
      watermarked: false,
    };
  }

  // Keep original only when no watermark was rendered and the source is already compact
  if (!watermarked && blob.size >= file.size && file.size < 250 * 1024) {
    return {
      file,
      originalSize: file.size,
      compressedSize: file.size,
      savingsPercent: 0,
      width: targetWidth,
      height: targetHeight,
      watermarked: false,
    };
  }

  const ext = finalMime === 'image/webp' ? '.webp' : '.jpg';
  const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
  const compressedFile = new File([blob], `${baseName}${ext}`, {
    type: finalMime,
    lastModified: Date.now(),
  });

  const savingsPercent = Math.max(
    0,
    Math.round(((file.size - compressedFile.size) / file.size) * 100)
  );

  return {
    file: compressedFile,
    originalSize: file.size,
    compressedSize: compressedFile.size,
    savingsPercent,
    width: targetWidth,
    height: targetHeight,
    watermarked,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
