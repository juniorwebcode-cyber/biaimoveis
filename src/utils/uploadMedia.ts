import { upload } from '@vercel/blob/client';
import { compressImageFile, type CompressionOptions } from './imageCompression';
import type { WatermarkOptions } from './watermark';

export interface UploadProgressInfo {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadedMediaResult {
  url: string;
  originalSize: number;
  uploadedSize: number;
  savingsPercent: number;
  watermarked: boolean;
  storage: 'vercel-blob' | 'local-preview';
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
}

export async function uploadMediaFile(params: {
  file: File;
  folder: 'imoveis' | 'empreendimentos' | 'plantas' | 'videos' | 'config' | 'blog';
  adminToken: string;
  blobConfigured: boolean;
  compression?: CompressionOptions;
  watermark?: WatermarkOptions;
  onProgress?: (info: UploadProgressInfo) => void;
}): Promise<UploadedMediaResult> {
  const { file, folder, adminToken, blobConfigured, compression, watermark, onProgress } = params;

  let fileToUpload = file;
  let originalSize = file.size;
  let savingsPercent = 0;
  let watermarked = false;

  if (file.type.startsWith('image/')) {
    const compressed = await compressImageFile(file, {
      ...compression,
      watermark: watermark ?? compression?.watermark,
    });
    fileToUpload = compressed.file;
    originalSize = compressed.originalSize;
    savingsPercent = compressed.savingsPercent;
    watermarked = compressed.watermarked;
  }

  const safeName = sanitizeFileName(fileToUpload.name);
  const pathname = `bia-luft/${folder}/${Date.now()}-${safeName}`;

  if (blobConfigured) {
    const blob = await upload(pathname, fileToUpload, {
      access: 'public',
      handleUploadUrl: '/api/blob/upload',
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      onUploadProgress: (progress) => {
        onProgress?.({
          loaded: progress.loaded,
          total: progress.total,
          percentage: Math.round(progress.percentage),
        });
      },
    });

    return {
      url: blob.url,
      originalSize,
      uploadedSize: fileToUpload.size,
      savingsPercent,
      watermarked,
      storage: 'vercel-blob',
    };
  }

  // Local Express preview fallback with XHR progress tracking when BLOB_READ_WRITE_TOKEN is unset
  const url = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/local-upload');
    xhr.setRequestHeader('Authorization', `Bearer ${adminToken}`);
    xhr.setRequestHeader('Content-Type', fileToUpload.type || 'application/octet-stream');
    xhr.setRequestHeader('X-File-Name', safeName);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.({
          loaded: event.loaded,
          total: event.total,
          percentage: Math.round((event.loaded / event.total) * 100),
        });
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText) as { url?: string; error?: string };
        if (xhr.status >= 200 && xhr.status < 300 && parsed.url) {
          resolve(parsed.url);
        } else {
          reject(new Error(parsed.error || 'Erro ao enviar arquivo no ambiente de preview.'));
        }
      } catch {
        reject(new Error('Resposta inválida do servidor de upload.'));
      }
    };

    xhr.onerror = () => reject(new Error('Falha de rede durante o envio do arquivo.'));
    xhr.send(fileToUpload);
  });

  return {
    url,
    originalSize,
    uploadedSize: fileToUpload.size,
    savingsPercent,
    watermarked,
    storage: 'local-preview',
  };
}
