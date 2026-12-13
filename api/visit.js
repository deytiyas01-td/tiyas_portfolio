import { insertVisitorRecord, sendJson } from './_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const fullName = String(body.fullName || '').trim();
    if (fullName.length < 2) {
      return sendJson(res, 400, { error: 'Visitor name is required.' });
    }

    const now = new Date();
    const record = await insertVisitorRecord({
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
    });

    return sendJson(res, 201, { ok: true, id: record.id });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Database error' });
  }
}
