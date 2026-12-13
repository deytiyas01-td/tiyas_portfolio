import { deleteVisitorRecord, isValidSession, sendJson } from '../../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!isValidSession(req)) return sendJson(res, 401, { error: 'Unauthorized' });
  try {
    const id = String(req.query.id || '').trim();
    if (!id) return sendJson(res, 400, { error: 'Missing record ID.' });
    await deleteVisitorRecord(id);
    return sendJson(res, 200, { ok: true, deleted: true });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Database error' });
  }
}
