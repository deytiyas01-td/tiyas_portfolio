import { createSessionToken, isAdminConfigured, sendJson, verifyAdminPassword } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!isAdminConfigured()) {
    return sendJson(res, 503, { error: 'ADMIN_PASSWORD environment variable is not configured.' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    if (!verifyAdminPassword(body.password)) {
      return sendJson(res, 401, { error: 'Invalid administrator password.' });
    }
    const { token, expiresInMs } = createSessionToken();
    return sendJson(res, 200, { token, expiresInMs });
  } catch {
    return sendJson(res, 400, { error: 'Invalid login payload.' });
  }
}
