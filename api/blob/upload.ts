import type { IncomingMessage, ServerResponse } from 'node:http';
import type { HandleUploadBody } from '@vercel/blob/client';
import { handleVercelBlobUpload } from '../../lib/blobHandler.js';

interface VercelReq extends IncomingMessage {
  body?: HandleUploadBody;
}

async function readJsonBody(req: VercelReq): Promise<HandleUploadBody> {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw) as HandleUploadBody;
}

export default async function handler(req: VercelReq, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const jsonResponse = await handleVercelBlobUpload(
      body,
      { headers: req.headers, url: req.url },
      req.headers.authorization
    );
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(jsonResponse));
  } catch (error: unknown) {
    const err = error as { statusCode?: number; code?: string; message?: string };
    res.statusCode = err.statusCode || 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: err.message || 'Falha no upload para Vercel Blob.',
        code: err.code || 'UPLOAD_ERROR',
      })
    );
  }
}
