import crypto from 'node:crypto';

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  crypto.createHash('sha256').update(ADMIN_PASSWORD || 'unconfigured').digest('hex');

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const TABLE = 'tiyas_lab_visitors';

export function isCloudDbConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

export function isAdminConfigured() {
  return Boolean(ADMIN_PASSWORD);
}

function supabaseHeaders(extra = {}) {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function mapRow(row) {
  return {
    id: row.id,
    entryType: row.entry_type,
    fullName: row.full_name,
    email: row.email,
    countryCode: row.country_code,
    phone: row.phone,
    designation: row.designation,
    message: row.message,
    createdAt: row.created_at,
    date: row.visit_date,
    time: row.visit_time,
    deviceCategory: row.device_category,
    browser: row.browser,
    operatingSystem: row.operating_system,
    deviceModel: row.device_model,
    submissionSource: row.submission_source,
    whatsappDeliveryNote: row.whatsapp_delivery_note,
  };
}

export async function insertVisitorRecord(record) {
  if (!isCloudDbConfigured()) {
    throw new Error('Permanent cloud database is not configured (set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).');
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
    method: 'POST',
    headers: supabaseHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify({
      entry_type: record.entryType,
      full_name: record.fullName,
      email: record.email,
      country_code: record.countryCode,
      phone: record.phone,
      designation: record.designation,
      message: record.message,
      created_at: record.createdAt,
      visit_date: record.date,
      visit_time: record.time,
      device_category: record.deviceCategory,
      browser: record.browser,
      operating_system: record.operatingSystem,
      device_model: record.deviceModel,
      submission_source: record.submissionSource,
      whatsapp_delivery_note: record.whatsappDeliveryNote,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Database insert failed (${res.status}): ${text}`);
  }
  const rows = await res.json();
  return mapRow(rows[0]);
}

export async function listVisitorRecords() {
  if (!isCloudDbConfigured()) {
    throw new Error('Permanent cloud database is not configured (set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).');
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?select=*&order=created_at.desc`, {
    method: 'GET',
    headers: supabaseHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Database fetch failed (${res.status})`);
  }
  const rows = await res.json();
  return rows.map(mapRow);
}

export async function deleteVisitorRecord(id) {
  if (!isCloudDbConfigured()) {
    throw new Error('Permanent cloud database is not configured.');
  }
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: supabaseHeaders(),
    }
  );
  if (!res.ok) {
    throw new Error(`Database delete failed (${res.status})`);
  }
  return true;
}

export function verifyAdminPassword(attempt) {
  if (!ADMIN_PASSWORD) return false;
  const a = crypto.createHash('sha256').update(String(attempt || '')).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken() {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ exp, n: crypto.randomBytes(12).toString('hex') })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresInMs: SESSION_TTL_MS };
}

export function isValidSession(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return false;
  const raw = auth.slice(7).trim();
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(data.exp && Date.now() < data.exp);
  } catch {
    return false;
  }
}

export function sendJson(res, status, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).send(JSON.stringify(payload));
}
