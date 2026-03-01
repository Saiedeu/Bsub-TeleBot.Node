// ================================================
// /api/trigger  — Manually trigger a bot run
//
// POST https://your-app.vercel.app/api/trigger
// Header: Authorization: Bearer <CRON_SECRET>
//
// Useful for testing without waiting for the cron.
// ================================================

import { runBot } from '../lib/bot.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' });
  }

  // Require the secret to prevent abuse
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers['authorization'] !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const result = await runBot();
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}
