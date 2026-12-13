import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  crypto.createHash('sha256').update(ADMIN_PASSWORD || 'unconfigured').digest('hex');

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
let tableEnsured = false;

export function isCloudDbConfigured() {
  return Boolean(DATABASE_URL);
}

export function isAdminConfigured() {
  return Boolean(ADMIN_PASSWORD);
}

function getSql() {
  if (!DATABASE_URL) {
    throw new Error('Neon Postgres is not configured (set DATABASE_URL in Vercel Environment Variables).');
  }
  return neon(DATABASE_URL);
}

async function ensureTable(sql) {
  if (tableEnsured) return;
  await sql`
    create table if not exists tiyas_lab_visitors (
      id text primary key,
      entry_type text not null default 'visit',
      full_name text not null,
      email text not null default '—',
      country_code text not null default '—',
      phone text not null default '—',
      designation text not null default 'Lab Explorer',
      message text not null default 'Visited TIYAS LAB (no message sent)',
      created_at timestamptz not null default now(),
      visit_date text not null,
      visit_time text not null,
      device_category text not null default 'Unknown',
      browser text not null default 'Unknown',
      operating_system text not null default 'Unknown',
      device_model text not null default 'Not disclosed by browser',
      submission_source text not null default 'name-gate-visit',
      whatsapp_delivery_note text not null default 'No message submitted.'
    )
  `;
  tableEnsured = true;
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
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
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
  const sql = getSql();
  await ensureTable(sql);
  const id = crypto.randomUUID();
  const rows = await sql`
    insert into tiyas_lab_visitors (
      id, entry_type, full_name, email, country_code, phone, designation, message,
      created_at, visit_date, visit_time, device_category, browser, operating_system,
      device_model, submission_source, whatsapp_delivery_note
    ) values (
      ${id}, ${record.entryType}, ${record.fullName}, ${record.email}, ${record.countryCode},
      ${record.phone}, ${record.designation}, ${record.message}, ${record.createdAt},
      ${record.date}, ${record.time}, ${record.deviceCategory}, ${record.browser},
      ${record.operatingSystem}, ${record.deviceModel}, ${record.submissionSource},
      ${record.whatsappDeliveryNote}
    )
    returning *
  `;
  return mapRow(rows[0]);
}

export async function listVisitorRecords() {
  const sql = getSql();
  await ensureTable(sql);
  const rows = await sql`
    select * from tiyas_lab_visitors
    order by created_at desc
  `;
  return rows.map(mapRow);
}

export async function deleteVisitorRecord(id) {
  const sql = getSql();
  await ensureTable(sql);
  await sql`
    delete from tiyas_lab_visitors
    where id = ${id}
  `;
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
  const payload = Buffer.from(
    JSON.stringify({ exp, n: crypto.randomBytes(12).toString('hex') })
  ).toString('base64url');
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
