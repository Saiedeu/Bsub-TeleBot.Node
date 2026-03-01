// ================================================
// /api/reset  — Reset the lastSeenId in KV
//
// POST https://your-app.vercel.app/api/reset
// Header: Authorization: Bearer <CRON_SECRET>
// Body (optional): { "id": 12345 }
//
// Useful if you want the bot to re-post recent subs,
// or to start fresh after a gap.
// ================================================

import { saveLastSeenId, getLastSeenId } from '../lib/state.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' });
  }

  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers['authorization'] !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const before = await getLastSeenId();

  // Allow setting a specific ID, otherwise reset to 0
  const body = typeof req.body === 'object' ? req.body : {};
  const newId = body.id !== undefined ? Number(body.id) : 0;

  await saveLastSeenId(newId);

  return res.status(200).json({
    success: true,
    before,
    after: newId,
    message: newId === 0
      ? 'Reset to 0. Next cron run will process the latest subtitles fresh.'
      : `Set to ${newId}.`,
  });
}
