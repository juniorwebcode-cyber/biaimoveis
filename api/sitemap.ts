import type { IncomingMessage, ServerResponse } from 'node:http';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || 'bialuftimoveis.com.br';
  const baseUrl = (process.env.APP_URL && process.env.APP_URL.startsWith('http')
    ? process.env.APP_URL
    : `${proto}://${host}`).replace(/\/$/, '');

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

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.end(xml);
}
