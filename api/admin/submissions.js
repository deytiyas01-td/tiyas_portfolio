import { isValidSession, listVisitorRecords, sendJson } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!isValidSession(req)) return sendJson(res, 401, { error: 'Unauthorized' });
  try {
    const submissions = await listVisitorRecords();
    return sendJson(res, 200, { submissions });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Database error' });
  }
}
