// ================================================
// /api/cron  — Vercel Cron Job endpoint
//
// Triggered automatically every 5 minutes by the
// schedule defined in vercel.json.
//
// Vercel sends an Authorization header with the
// value of CRON_SECRET to prevent public invocations.
// ================================================

import { runBot } from '../lib/bot.js';

export const config = {
  runtime: 'nodejs',
};

export default async function handler(req, res) {
  // ── Security: only allow Vercel's cron runner ──
  // (or manual calls that supply the secret)
  const authHeader = req.headers['authorization'];
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Only accept GET (cron) or POST (manual trigger)
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await runBot();

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result,
    });
  } catch (err) {
    console.error('[Cron] Unhandled error:', err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
}
