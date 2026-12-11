import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  claimInitialAdminPassword,
  getAdminAuthStatus,
  issueAdminToken,
  verifyAdminPassword,
  verifyAdminToken,
} from '../lib/adminAuth.js';

interface VercelReq extends IncomingMessage {
  body?: Record<string, unknown>;
  query?: Record<string, string | string[]>;
}

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

function sendJson(res: VercelRes, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: VercelReq): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  const url = req.url || '';
  const path = url.split('?')[0];
  const actionParam = Array.isArray(req.query?.action) ? req.query?.action[0] : req.query?.action;
  const action = actionParam || path.split('/').pop() || '';

  if (req.method === 'GET' && action === 'status') {
    return sendJson(res, 200, getAdminAuthStatus());
  }

  if (req.method === 'GET' && action === 'session') {
    const authHeader = req.headers.authorization;
    if (!(await verifyAdminToken(authHeader))) {
      return sendJson(res, 401, { authenticated: false });
    }
    return sendJson(res, 200, { authenticated: true });
  }

  if (req.method === 'POST' && action === 'claim') {
    try {
      const body = await readJsonBody(req);
      const password = typeof body.password === 'string' ? body.password : '';
      const result = claimInitialAdminPassword(password);
      if (!result.ok) {
        return sendJson(res, 400, { error: result.error });
      }
      return sendJson(res, 200, { ok: true, ...issueAdminToken() });
    } catch {
      return sendJson(res, 400, { error: 'Requisição inválida.' });
    }
  }

  if (req.method === 'POST' && action === 'login') {
    try {
      const body = await readJsonBody(req);
      const password = typeof body.password === 'string' ? body.password : '';
      const status = getAdminAuthStatus();
      if (status.requiresInitialClaim) {
        return sendJson(res, 409, {
          error: 'Configure ADMIN_SENHA na Vercel ou defina a senha inicial.',
          requiresInitialClaim: true,
        });
      }
      if (!verifyAdminPassword(password)) {
        return sendJson(res, 401, { error: 'Senha administrativa incorreta.' });
      }
      return sendJson(res, 200, { ok: true, ...issueAdminToken() });
    } catch {
      return sendJson(res, 400, { error: 'Requisição inválida.' });
    }
  }

  return sendJson(res, 404, { error: 'Rota não encontrada.' });
}
