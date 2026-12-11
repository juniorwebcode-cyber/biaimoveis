import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { verifyAdminToken } from './adminAuth.js';

export const ALLOWED_UPLOAD_CONTENT_TYPES = [
  'image/webp',
  'image/jpeg',
  'image/png',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'application/pdf',
];

export async function handleVercelBlobUpload(
  body: HandleUploadBody,
  request: Request | { headers: Record<string, string | string[] | undefined>; url?: string },
  authHeader?: string
) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw Object.assign(
      new Error('BLOB_READ_WRITE_TOKEN não configurado no ambiente.'),
      { statusCode: 503, code: 'BLOB_NOT_CONFIGURED' }
    );
  }

  // Require admin session token when client requests a new upload token
  if (body && body.type === 'blob.generate-client-token') {
    if (!(await verifyAdminToken(authHeader))) {
      throw Object.assign(new Error('Não autorizado. Faça login administrativo.'), {
        statusCode: 401,
        code: 'UNAUTHORIZED',
      });
    }
  }

  const jsonResponse = await handleUpload({
    body,
    request: request as Request,
    onBeforeGenerateToken: async (pathname) => {
      const normalized = pathname.replace(/[^a-zA-Z0-9._\-\/]/g, '');
      if (!normalized || normalized.includes('..')) {
        throw new Error('Caminho de arquivo inválido.');
      }
      return {
        allowedContentTypes: ALLOWED_UPLOAD_CONTENT_TYPES,
        maximumSizeInBytes: 500 * 1024 * 1024, // Up to 500MB for high-res architectural videos
        addRandomSuffix: true,
        tokenPayload: JSON.stringify({
          scope: 'bia-luft-admin',
          uploadedAt: Date.now(),
        }),
      };
    },
    onUploadCompleted: async ({ blob }) => {
      console.log('Vercel Blob upload completed:', blob.pathname);
    },
  });

  return jsonResponse;
}
