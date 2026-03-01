// ================================================
// State Management via Vercel KV (Redis)
//
// Vercel has no writable filesystem, so we use
// @vercel/kv to persist the last-seen subtitle ID
// across cron invocations.
// ================================================

import { kv } from '@vercel/kv';

const KEY = 'subsource:lastSeenId';

/**
 * Get the last subtitle ID that was posted to Telegram
 * @returns {Promise<number>}
 */
export async function getLastSeenId() {
  try {
    const val = await kv.get(KEY);
    return val ? Number(val) : 0;
  } catch (err) {
    // KV not configured yet — return 0 (first run)
    console.warn('[State] KV unavailable, defaulting to 0:', err.message);
    return 0;
  }
}

/**
 * Persist the latest posted subtitle ID
 * @param {number} id
 */
export async function saveLastSeenId(id) {
  try {
    await kv.set(KEY, id);
  } catch (err) {
    console.warn('[State] KV write failed:', err.message);
  }
}
