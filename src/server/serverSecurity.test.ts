import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import { verifyFirebaseJwtWithCerts } from './firebaseTokenVerifier.ts';
import { SlidingWindowRateLimiter } from './rateLimiter.ts';

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function createSignedJwt(params: {
  privateKey: crypto.KeyObject;
  kid: string;
  payload: Record<string, unknown>;
}): string {
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: params.kid }));
  const payload = toBase64Url(JSON.stringify(params.payload));
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${payload}`);
  signer.end();
  const sig = signer.sign(params.privateKey);
  return `${header}.${payload}.${toBase64Url(sig)}`;
}

test('verifyFirebaseJwtWithCerts validates signature, audience, issuer, and expiry', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  const publicPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const projectId = 'gen-lang-client-0254188482';
  const kid = 'test-key-1';
  const now = 1_800_000_000;

  const validToken = createSignedJwt({
    privateKey,
    kid,
    payload: {
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: 'student-uid-123',
      iat: now - 60,
      exp: now + 3600,
    },
  });

  const claims = verifyFirebaseJwtWithCerts({
    token: validToken,
    certs: { [kid]: publicPem },
    projectId,
    nowSeconds: now,
  });
  assert.equal(claims.uid, 'student-uid-123');

  const expiredToken = createSignedJwt({
    privateKey,
    kid,
    payload: {
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: 'student-uid-123',
      iat: now - 7200,
      exp: now - 10,
    },
  });

  assert.throws(
    () =>
      verifyFirebaseJwtWithCerts({
        token: expiredToken,
        certs: { [kid]: publicPem },
        projectId,
        nowSeconds: now,
      }),
    /expired/i,
  );

  const wrongAudienceToken = createSignedJwt({
    privateKey,
    kid,
    payload: {
      aud: 'other-project',
      iss: `https://securetoken.google.com/${projectId}`,
      sub: 'student-uid-123',
      iat: now - 10,
      exp: now + 300,
    },
  });

  assert.throws(
    () =>
      verifyFirebaseJwtWithCerts({
        token: wrongAudienceToken,
        certs: { [kid]: publicPem },
        projectId,
        nowSeconds: now,
      }),
    /audience mismatch/i,
  );

  const tampered = `${validToken.slice(0, -4)}AAAA`;
  assert.throws(
    () =>
      verifyFirebaseJwtWithCerts({
        token: tampered,
        certs: { [kid]: publicPem },
        projectId,
        nowSeconds: now,
      }),
    /signature/i,
  );
});

test('SlidingWindowRateLimiter enforces request caps and resets after window', () => {
  const limiter = new SlidingWindowRateLimiter({ maxRequests: 2, windowMs: 10_000 });
  const t0 = 100_000;

  assert.equal(limiter.check('uid:1', t0).allowed, true);
  assert.equal(limiter.check('uid:1', t0 + 1000).allowed, true);

  const blocked = limiter.check('uid:1', t0 + 2000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 8);

  assert.equal(limiter.check('uid:2', t0 + 2000).allowed, true);
  assert.equal(limiter.check('uid:1', t0 + 10_500).allowed, true);
});
