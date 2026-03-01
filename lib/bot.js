// ================================================
// Core Bot Logic
// ================================================

import { fetchLatestSubtitles, fetchMovieDetail } from './subsource.js';
import { sendMessage } from './telegram.js';
import { formatMessage } from './formatter.js';
import { getLastSeenId, saveLastSeenId } from './state.js';

/**
 * Sleep for N milliseconds (rate-limit helper)
 * @param {number} ms
 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Main bot run — fetches new subtitles and posts them to Telegram.
 * Safe to call from any Vercel function (cron or manual).
 *
 * @returns {Promise<{ posted: number, skipped: number, total: number }>}
 */
export async function runBot() {
  console.log('[Bot] Starting run…');

  // ── 1. Load last state ──────────────────────────
  const lastSeenId = await getLastSeenId();
  console.log(`[Bot] Last seen subtitle ID: ${lastSeenId}`);

  // ── 2. Fetch latest subtitles ───────────────────
  const subtitles = await fetchLatestSubtitles(20);

  if (!subtitles.length) {
    console.log('[Bot] No subtitles returned from API.');
    return { posted: 0, skipped: 0, total: 0 };
  }

  console.log(`[Bot] Fetched ${subtitles.length} subtitles.`);

  // ── 3. Filter to only new ones ──────────────────
  const newSubs = subtitles
    .filter((s) => s?.id && Number(s.id) > lastSeenId)
    .sort((a, b) => Number(a.id) - Number(b.id)); // oldest-first so chat order is correct

  if (!newSubs.length) {
    console.log('[Bot] No new subtitles since last run.');
    return { posted: 0, skipped: 0, total: subtitles.length };
  }

  console.log(`[Bot] ${newSubs.length} new subtitle(s) to post.`);

  // ── 4. Post each one ────────────────────────────
  let maxPostedId = lastSeenId;
  let posted = 0;
  let skipped = 0;

  for (const subtitle of newSubs) {
    const subId = Number(subtitle.id);

    // Optionally enrich with movie details
    let movie = null;
    if (subtitle.movieId) {
      movie = await fetchMovieDetail(Number(subtitle.movieId));
    }

    const message = formatMessage(subtitle, movie);
    const success = await sendMessage(message);

    if (success) {
      console.log(`[Bot] ✅ Posted #${subId} — ${subtitle.movieTitle ?? 'Unknown'}`);
      maxPostedId = Math.max(maxPostedId, subId);
      posted++;
    } else {
      console.error(`[Bot] ❌ Failed to post #${subId}`);
      skipped++;
    }

    // Respect Telegram rate limit: max ~30 messages/sec, we stay safe at 1/sec
    if (newSubs.indexOf(subtitle) < newSubs.length - 1) {
      await sleep(1100);
    }
  }

  // ── 5. Persist new state ────────────────────────
  if (maxPostedId > lastSeenId) {
    await saveLastSeenId(maxPostedId);
    console.log(`[Bot] State saved. New lastSeenId: ${maxPostedId}`);
  }

  console.log(`[Bot] Done. Posted: ${posted}, Failed: ${skipped}`);
  return { posted, skipped, total: subtitles.length };
}
