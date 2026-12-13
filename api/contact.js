import { insertVisitorRecord, sendJson } from './_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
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
    const record = await insertVisitorRecord({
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
    });

    return sendJson(res, 201, { ok: true, id: record.id });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Database error' });
  }
}
