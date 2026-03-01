// ================================================
// /api/status  — Health check & bot status page
//
// Browse to https://your-app.vercel.app/api/status
// to verify the bot is configured correctly.
// ================================================

import { getMe } from '../lib/telegram.js';
import { getLastSeenId } from '../lib/state.js';

export default async function handler(req, res) {
  const checks = {};

  // ── 1. Environment variables ───────────────────
  checks.env = {
    BOT_TOKEN:          !!process.env.BOT_TOKEN,
    CHAT_ID:            !!process.env.CHAT_ID,
    SUBSOURCE_API_KEY:  !!process.env.SUBSOURCE_API_KEY,
    KV_REST_API_URL:    !!process.env.KV_REST_API_URL,
    KV_REST_API_TOKEN:  !!process.env.KV_REST_API_TOKEN,
    CRON_SECRET:        !!process.env.CRON_SECRET,
  };

  const missingEnv = Object.entries(checks.env)
    .filter(([, v]) => !v)
    .map(([k]) => k);

  // ── 2. Telegram bot identity ───────────────────
  try {
    const me = await getMe();
    checks.telegram = me.ok
      ? { ok: true, botName: me.result.first_name, username: `@${me.result.username}` }
      : { ok: false, error: me.description };
  } catch (err) {
    checks.telegram = { ok: false, error: err.message };
  }

  // ── 3. KV state ────────────────────────────────
  try {
    const lastId = await getLastSeenId();
    checks.kv = { ok: true, lastSeenSubtitleId: lastId };
  } catch (err) {
    checks.kv = { ok: false, error: err.message };
  }

  // ── Response ───────────────────────────────────
  const allOk = missingEnv.length === 0 && checks.telegram?.ok && checks.kv?.ok;

  return res.status(allOk ? 200 : 500).json({
    status:    allOk ? '✅ Bot is healthy' : '⚠️ Configuration issues found',
    timestamp: new Date().toISOString(),
    missingEnv: missingEnv.length ? missingEnv : undefined,
    checks,
  });
}
