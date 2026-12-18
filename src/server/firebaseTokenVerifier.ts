import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CertCache | null = null;

function loadFirebaseProjectId(): string {
  const envProjectId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (envProjectId) return envProjectId;

  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  const parsed = JSON.parse(raw) as { projectId?: string };
  if (!parsed.projectId) {
    throw new Error('Firebase projectId is missing in firebase-applet-config.json.');
  }
  return parsed.projectId;
}

function decodeBase64Url(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return Buffer.from(padded, 'base64');
}

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) return 3600;
  const match = cacheControl.match(/max-age=(\d+)/i);
  if (!match?.[1]) return 3600;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 60 ? parsed : 3600;
}

async function fetchGoogleCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && now < certCache.expiresAtMs) {
    return certCache.certs;
  }

  const response = await fetch(GOOGLE_CERTS_URL);
  if (!response.ok) {
    throw new Error(`Unable to fetch Firebase public certificates (${response.status}).`);
  }

  const certs = (await response.json()) as Record<string, string>;
  const maxAge = parseMaxAgeSeconds(response.headers.get('cache-control'));
  certCache = {
    certs,
    expiresAtMs: now + maxAge * 1000,
  };
  return certs;
}

export interface VerifiedFirebaseClaims {
  uid: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  auth_time?: number;
}

export function verifyFirebaseJwtWithCerts(params: {
  token: string;
  certs: Record<string, string>;
  projectId: string;
  nowSeconds?: number;
}): VerifiedFirebaseClaims {
  const parts = params.token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;

  try {
    header = JSON.parse(decodeBase64Url(headerB64).toString('utf-8')) as {
      alg?: string;
      kid?: string;
    };
    payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf-8')) as Record<
      string,
      unknown
    >;
  } catch {
    throw new Error('Unable to decode Firebase ID token.');
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Firebase ID token algorithm or missing key ID.');
  }

  const certPem = params.certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown Firebase signing key ID.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signatureValid = verifier.verify(certPem, decodeBase64Url(signatureB64));
  if (!signatureValid) {
    throw new Error('Invalid Firebase ID token signature.');
  }

  const now = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  const exp = typeof payload.exp === 'number' ? payload.exp : 0;
  const iat = typeof payload.iat === 'number' ? payload.iat : 0;
  const aud = typeof payload.aud === 'string' ? payload.aud : '';
  const iss = typeof payload.iss === 'string' ? payload.iss : '';
  const sub = typeof payload.sub === 'string' ? payload.sub : '';

  if (exp <= now) {
    throw new Error('Your sign-in session has expired. Please sign in again.');
  }
  if (iat > now + 300) {
    throw new Error('Firebase ID token issued-at timestamp is invalid.');
  }
  if (aud !== params.projectId) {
    throw new Error('Firebase ID token audience mismatch.');
  }
  if (iss !== `https://securetoken.google.com/${params.projectId}`) {
    throw new Error('Firebase ID token issuer mismatch.');
  }
  if (!sub || sub.length > 128) {
    throw new Error('Firebase ID token subject is missing.');
  }

  return {
    uid: sub,
    aud,
    iss,
    exp,
    iat,
    auth_time: typeof payload.auth_time === 'number' ? payload.auth_time : undefined,
  };
}

export async function verifyFirebaseIdToken(
  token: string,
): Promise<VerifiedFirebaseClaims> {
  const projectId = loadFirebaseProjectId();
  const certs = await fetchGoogleCerts();
  try {
    return verifyFirebaseJwtWithCerts({ token, certs, projectId });
  } catch (err) {
    // Refresh certs once if key rotated
    if (
      err instanceof Error &&
      err.message.includes('Unknown Firebase signing key ID')
    ) {
      certCache = null;
      const freshCerts = await fetchGoogleCerts();
      return verifyFirebaseJwtWithCerts({ token, certs: freshCerts, projectId });
    }
    throw err;
  }
}
