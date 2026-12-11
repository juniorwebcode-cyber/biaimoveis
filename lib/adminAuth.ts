import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FIREBASE_PROJECT_ID = 'gen-lang-client-0267734261';
const FIRESTORE_DATABASE_ID = 'ai-studio-33625568-1335-4997-9404-a81b2aac954a';
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const DEFAULT_ADMIN_EMAIL = 'juniorwebcode@gmail.com';

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');
const CLAIM_FILE_PATH = path.resolve('/tmp', 'bialuft-admin-claim.json');

interface ClaimRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

let cachedCerts: { keys: Record<string, string>; expiresAt: number } | null = null;

function getAllowedAdminEmails(): Set<string> {
  const raw = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set(raw);
}

function getAllowedAdminUids(): Set<string> {
  const raw = (process.env.ADMIN_UIDS || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);
  return new Set(raw);
}

async function isUidAuthorizedInFirestore(uid: string, idToken: string): Promise<boolean> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) return false;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIRESTORE_DATABASE_ID}/documents/admins/${encodeURIComponent(
      uid
    )}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.keys;
  }
  const res = await fetch(FIREBASE_CERTS_URL);
  if (!res.ok) {
    throw new Error('Falha ao obter certificados públicos do Firebase.');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  const keys = (await res.json()) as Record<string, string>;
  cachedCerts = { keys, expiresAt: now + maxAgeMs };
  return keys;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<{
  valid: boolean;
  uid?: string;
  email?: string;
  emailVerified?: boolean;
}> {
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return { valid: false };
    const [encodedHeader, encodedPayload, encodedSig] = parts;
    if (!encodedHeader || !encodedPayload || !encodedSig) return { valid: false };

    const header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== 'RS256' || !header.kid) {
      return { valid: false };
    }

    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      email?: string;
      email_verified?: boolean;
      exp?: number;
      iat?: number;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300
    ) {
      return { valid: false };
    }

    const certs = await fetchGooglePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return { valid: false };

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();
    const sigBuf = Buffer.from(encodedSig, 'base64url');
    const isSigValid = verifier.verify(cert, sigBuf);
    if (!isSigValid) return { valid: false };

    const email = (payload.email || '').toLowerCase();
    const allowedEmails = getAllowedAdminEmails();
    const allowedUids = getAllowedAdminUids();

    const isAllowedAdminEmail = Boolean(email && allowedEmails.has(email) && payload.email_verified);
    const isAllowedEnvUid = allowedUids.has(payload.sub);
    const isAuthorized =
      isAllowedAdminEmail ||
      isAllowedEnvUid ||
      (await isUidAuthorizedInFirestore(payload.sub, idToken));

    if (!isAuthorized) {
      return { valid: false };
    }

    return {
      valid: true,
      uid: payload.sub,
      email,
      emailVerified: Boolean(payload.email_verified),
    };
  } catch {
    return { valid: false };
  }
}

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || process.env.ADMIN_SENHA || EPHEMERAL_FALLBACK_KEY;
}

function readClaimRecord(): ClaimRecord | null {
  try {
    if (!fs.existsSync(CLAIM_FILE_PATH)) return null;
    const raw = fs.readFileSync(CLAIM_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as ClaimRecord;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getAdminAuthStatus() {
  const envPassword = (process.env.ADMIN_SENHA || '').trim();
  const claimed = readClaimRecord() !== null;
  const blobConfigured = Boolean((process.env.BLOB_READ_WRITE_TOKEN || '').trim());
  return {
    envConfigured: envPassword.length > 0,
    claimed,
    requiresInitialClaim: envPassword.length === 0 && !claimed,
    blobConfigured,
    firebaseProjectId: FIREBASE_PROJECT_ID,
  };
}

export function claimInitialAdminPassword(password: string): { ok: boolean; error?: string } {
  const envPassword = (process.env.ADMIN_SENHA || '').trim();
  if (envPassword.length > 0) {
    return { ok: false, error: 'A senha administrativa já está configurada via variável de ambiente.' };
  }
  if (readClaimRecord() !== null) {
    return { ok: false, error: 'A senha administrativa inicial já foi definida.' };
  }
  if (typeof password !== 'string' || password.trim().length < 6 || password.length > 128) {
    return { ok: false, error: 'A senha deve ter entre 6 e 128 caracteres.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const record: ClaimRecord = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };
  fs.writeFileSync(CLAIM_FILE_PATH, JSON.stringify(record), { mode: 0o600 });
  return { ok: true };
}

export function verifyAdminPassword(password: string): boolean {
  if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return false;
  }

  const envPassword = (process.env.ADMIN_SENHA || '').trim();
  if (envPassword.length > 0) {
    const inputDigest = crypto.createHash('sha256').update(password).digest();
    const expectedDigest = crypto.createHash('sha256').update(envPassword).digest();
    return crypto.timingSafeEqual(inputDigest, expectedDigest);
  }

  const claim = readClaimRecord();
  if (!claim) {
    return false;
  }

  const derived = crypto.scryptSync(password, claim.salt, 64);
  const stored = Buffer.from(claim.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export function issueAdminToken(): { token: string; expiresIn: number } {
  const expiresIn = 60 * 60 * 12; // 12 hours
  const payload = {
    role: 'admin',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresIn,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return { token: `${encoded}.${sig}`, expiresIn };
}

export async function verifyAdminToken(authHeader?: string | null): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');

  // 1. Stateless Firebase ID Token (works across all Vercel serverless cold starts with zero extra secrets)
  if (parts.length === 3) {
    const verified = await verifyFirebaseIdToken(token);
    return verified.valid;
  }

  // 2. Fallback HMAC session token
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (payload.role !== 'admin') return false;
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
