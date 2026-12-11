import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  claimInitialAdminPassword,
  getAdminAuthStatus,
  issueAdminToken,
  verifyAdminPassword,
  verifyAdminToken,
} from './lib/adminAuth.js';
import { ALLOWED_UPLOAD_CONTENT_TYPES, handleVercelBlobUpload } from './lib/blobHandler.js';

const PORT = 3000;
const LOCAL_UPLOAD_DIR = path.resolve('/tmp', 'bialuft-uploads');

function ensureLocalUploadDir() {
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
    fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  }
}

function getBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL.startsWith('http')) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Admin auth routes
  app.get('/api/admin/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  app.post('/api/admin/claim', express.json({ limit: '16kb' }), (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = claimInitialAdminPassword(password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const session = issueAdminToken();
    res.json({ ok: true, ...session });
  });

  app.post('/api/admin/login', express.json({ limit: '16kb' }), (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const status = getAdminAuthStatus();
    if (status.requiresInitialClaim) {
      res.status(409).json({
        error: 'Defina primeiro a senha inicial do painel administrativo.',
        requiresInitialClaim: true,
      });
      return;
    }
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Senha administrativa incorreta.' });
      return;
    }
    const session = issueAdminToken();
    res.json({ ok: true, ...session });
  });

  app.get('/api/admin/session', async (req, res) => {
    if (!(await verifyAdminToken(req.headers.authorization))) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  // Vercel Blob client token endpoint
  app.post('/api/blob/upload', express.json({ limit: '1mb' }), async (req, res) => {
    try {
      const response = await handleVercelBlobUpload(
        req.body,
        { headers: req.headers, url: req.originalUrl },
        req.headers.authorization
      );
      res.status(200).json(response);
    } catch (error: unknown) {
      const err = error as { statusCode?: number; code?: string; message?: string };
      res.status(err.statusCode || 400).json({
        error: err.message || 'Falha no upload para Vercel Blob.',
        code: err.code || 'UPLOAD_ERROR',
      });
    }
  });

  // Local preview upload fallback when BLOB_READ_WRITE_TOKEN is unset in local Express runtime
  app.post(
    '/api/local-upload',
    express.raw({ type: '*/*', limit: '250mb' }),
    async (req, res) => {
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        res.status(400).json({ error: 'Use /api/blob/upload quando Vercel Blob estiver ativo.' });
        return;
      }
      if (!(await verifyAdminToken(req.headers.authorization))) {
        res.status(401).json({ error: 'Não autorizado.' });
        return;
      }
      const contentType = String(req.headers['content-type'] || '').split(';')[0].trim();
      if (!ALLOWED_UPLOAD_CONTENT_TYPES.includes(contentType)) {
        res.status(415).json({ error: 'Tipo de arquivo não permitido.' });
        return;
      }
      const rawName = String(req.headers['x-file-name'] || 'arquivo').replace(/[^a-zA-Z0-9._-]/g, '_');
      const ext = path.extname(rawName).slice(0, 10) || '.bin';
      const base = path.basename(rawName, ext).slice(0, 48) || 'media';
      const uniqueName = `${base}-${crypto.randomBytes(6).toString('hex')}${ext}`;

      ensureLocalUploadDir();
      const targetPath = path.resolve(LOCAL_UPLOAD_DIR, uniqueName);
      if (!targetPath.startsWith(LOCAL_UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Caminho inválido.' });
        return;
      }

      const bodyBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || '');
      if (bodyBuffer.length === 0) {
        res.status(400).json({ error: 'Arquivo vazio.' });
        return;
      }

      fs.writeFileSync(targetPath, bodyBuffer);
      res.json({
        url: `/api/local-files/${encodeURIComponent(uniqueName)}`,
        pathname: uniqueName,
        contentType,
        size: bodyBuffer.length,
        storage: 'local-preview',
      });
    }
  );

  app.get('/api/local-files/:filename', (req, res) => {
    const safeName = path.basename(String(req.params.filename || ''));
    if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      res.status(400).send('Invalid file');
      return;
    }
    const targetPath = path.resolve(LOCAL_UPLOAD_DIR, safeName);
    if (!targetPath.startsWith(LOCAL_UPLOAD_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(targetPath);
  });

  // Dynamic SEO endpoints
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const routes = [
      '/',
      '/comprar',
      '/alugar',
      '/imoveis',
      '/empreendimentos',
      '/sobre',
      '/atendimento',
      '/contato',
      '/privacidade',
    ];
    const now = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${baseUrl}${route}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${route === '/' ? 'daily' : 'weekly'}</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bia Luft Imóveis server listening on http://localhost:${PORT}`);
  });
}

startServer();
