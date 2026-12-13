/**
 * TIYAS LAB — Lightweight Secure Backend API (Zero external dependencies)
 * ------------------------------------------------------------------------
 * Configure your owner-chosen administrator password via environment variable:
 *   PowerShell: $env:ADMIN_PASSWORD="your-strong-password"; npm run server
 *   Bash:       ADMIN_PASSWORD="your-strong-password" npm run server
 *
 * Security features:
 * - Password hashed with Node.js `crypto.scryptSync` + per-run random salt
 * - Timing-safe password verification
 * - Cryptographically random session tokens with 2-hour expiration
 * - Per-IP rate limiting on login & contact endpoints
 * - Server-generated ISO/date/time timestamps
 * - Persists contact submissions to `server/data/submissions.json`
 */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'submissions.json');
const PORT = Number(process.env.PORT || 3001);

const ADMIN_PASSWORD_RAW = process.env.ADMIN_PASSWORD || '';
const PASSWORD_SALT = crypto.randomBytes(16).toString('hex');
const PASSWORD_HASH = ADMIN_PASSWORD_RAW
  ? crypto.scryptSync(ADMIN_PASSWORD_RAW, PASSWORD_SALT, 64)
  : null;

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const sessions = new Map(); // token -> expiresAt
const rateBuckets = new Map(); // ip -> { count, resetAt }

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');

function readSubmissions() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeSubmissions(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function isRateLimited(ip, maxRequests, windowMs) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > maxRequests;
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 64 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthenticatedToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const expiresAt = sessions.get(token);
  if (!expiresAt || Date.now() > expiresAt) {
    sessions.delete(token);
    return null;
  }
  return token;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const ip = req.socket.remoteAddress || 'unknown';

  // Health check
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, adminConfigured: Boolean(PASSWORD_HASH) });
  }

  // Public visitor entry log (recorded immediately when visitor submits mandatory name gate)
  if (req.method === 'POST' && url.pathname === '/api/visit') {
    if (isRateLimited(`visit:${ip}`, 30, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
    }
    try {
      const body = await parseBody(req);
      const fullName = String(body.fullName || '').trim();
      if (fullName.length < 2) {
        return sendJson(res, 400, { error: 'Visitor name is required.' });
      }
      const now = new Date();
      const record = {
        id: crypto.randomUUID(),
        entryType: 'visit',
        fullName: fullName.slice(0, 120),
        email: '—',
        countryCode: '—',
        phone: '—',
        designation: 'Lab Explorer',
        message: 'Visited TIYAS LAB (no message sent)',
        createdAt: now.toISOString(),
        date: now.toISOString().slice(0, 10),
        time: now.toTimeString().slice(0, 8),
        deviceCategory: String(body.deviceCategory || 'Unknown').slice(0, 32),
        browser: String(body.browser || 'Unknown').slice(0, 64),
        operatingSystem: String(body.operatingSystem || 'Unknown').slice(0, 64),
        deviceModel: String(body.deviceModel || 'Not disclosed by browser').slice(0, 64),
        submissionSource: 'name-gate-visit',
        whatsappDeliveryNote: 'No message submitted.',
      };

      const items = readSubmissions();
      items.unshift(record);
      writeSubmissions(items);
      return sendJson(res, 201, { ok: true, id: record.id });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Bad request' });
    }
  }

  // Public contact form submission
  if (req.method === 'POST' && url.pathname === '/api/contact') {
    if (isRateLimited(`contact:${ip}`, 10, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many submissions. Please try again later.' });
    }
    try {
      const body = await parseBody(req);
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim();
      const countryCode = String(body.countryCode || '+91').trim();
      const phone = String(body.phone || '').trim();
      const designation = String(body.designation || '').trim();
      const message = String(body.message || '').trim();

      if (
        fullName.length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        phone.replace(/\D/g, '').length < 7 ||
        designation.length < 2 ||
        message.length < 5 ||
        message.length > 1000
      ) {
        return sendJson(res, 400, { error: 'Validation failed for required fields.' });
      }

      const now = new Date();
      const record = {
        id: crypto.randomUUID(),
        entryType: 'message',
        fullName: fullName.slice(0, 120),
        email: email.slice(0, 180),
        countryCode: countryCode.slice(0, 10),
        phone: phone.slice(0, 24),
        designation: designation.slice(0, 120),
        message: message.slice(0, 1000),
        createdAt: now.toISOString(),
        date: now.toISOString().slice(0, 10),
        time: now.toTimeString().slice(0, 8),
        deviceCategory: String(body.deviceCategory || 'Unknown').slice(0, 32),
        browser: String(body.browser || 'Unknown').slice(0, 64),
        operatingSystem: String(body.operatingSystem || 'Unknown').slice(0, 64),
        deviceModel: String(body.deviceModel || 'Not disclosed by browser').slice(0, 64),
        submissionSource: 'form+whatsapp-click-to-chat',
        whatsappDeliveryNote: 'Prepared for manual Send in WhatsApp; not auto-delivered.',
      };

      const items = readSubmissions();
      items.unshift(record);
      writeSubmissions(items);
      return sendJson(res, 201, { ok: true, id: record.id });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Bad request' });
    }
  }

  // Admin login
  if (req.method === 'POST' && url.pathname === '/api/admin/login') {
    if (isRateLimited(`login:${ip}`, 6, 15 * 60 * 1000)) {
      return sendJson(res, 429, { error: 'Too many login attempts. Please wait 15 minutes.' });
    }
    if (!PASSWORD_HASH) {
      return sendJson(res, 503, {
        error: 'ADMIN_PASSWORD environment variable is not set on the server.',
      });
    }
    try {
      const body = await parseBody(req);
      const attempt = String(body.password || '');
      const attemptHash = crypto.scryptSync(attempt, PASSWORD_SALT, 64);
      const match = crypto.timingSafeEqual(PASSWORD_HASH, attemptHash);
      if (!match) {
        return sendJson(res, 401, { error: 'Invalid administrator password.' });
      }
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, Date.now() + SESSION_TTL_MS);
      return sendJson(res, 200, { token, expiresInMs: SESSION_TTL_MS });
    } catch {
      return sendJson(res, 400, { error: 'Invalid login payload.' });
    }
  }

  // Admin logout
  if (req.method === 'POST' && url.pathname === '/api/admin/logout') {
    const token = getAuthenticatedToken(req);
    if (token) sessions.delete(token);
    return sendJson(res, 200, { ok: true });
  }

  // Protected: list submissions
  if (req.method === 'GET' && url.pathname === '/api/admin/submissions') {
    if (!getAuthenticatedToken(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    return sendJson(res, 200, { submissions: readSubmissions() });
  }

  // Protected: delete submission
  if (req.method === 'DELETE' && url.pathname.startsWith('/api/admin/submissions/')) {
    if (!getAuthenticatedToken(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const id = decodeURIComponent(url.pathname.replace('/api/admin/submissions/', ''));
    const items = readSubmissions();
    const next = items.filter((item) => item.id !== id);
    writeSubmissions(next);
    return sendJson(res, 200, { ok: true, deleted: items.length !== next.length });
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`[TIYAS LAB API] Running at http://localhost:${PORT}`);
  if (!PASSWORD_HASH) {
    console.log(
      '[TIYAS LAB API] Warning: ADMIN_PASSWORD env var is not set. Admin login will remain disabled until configured.'
    );
  }
});
