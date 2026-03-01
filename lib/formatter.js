// ================================================
// Subtitle Notification Message Formatter
// ================================================

import { buildDownloadUrl } from './subsource.js';

/**
 * Convert a UTC date string to a Bengali "time ago" string
 * @param {string} dateStr
 * @returns {string}
 */
function timeAgo(dateStr) {
  if (!dateStr) return '';

  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);

  if (diff < 60)         return 'এইমাত্র';
  if (diff < 3600)       return `${Math.round(diff / 60)} মিনিট আগে`;
  if (diff < 86400)      return `${Math.round(diff / 3600)} ঘণ্টা আগে`;
  return `${Math.round(diff / 86400)} দিন আগে`;
}

/**
 * Build the full Telegram HTML message for a subtitle
 * @param {Object} subtitle  - Subtitle object from SubSource API
 * @param {Object|null} movie - Movie/show object (may be null)
 * @returns {string} HTML-formatted Telegram message
 */
export function formatMessage(subtitle, movie) {
  // ── Content details ──────────────────────────────
  const title       = movie?.title        ?? subtitle?.movieTitle ?? 'অজানা';
  const year        = movie?.year         ?? subtitle?.year        ?? '';
  const mediaType   = movie?.type         ?? 'movie'; // 'movie' | 'tv'

  const subId       = subtitle?.id        ?? 0;
  const uploader    = subtitle?.uploader  ?? 'অজানা';
  const releaseInfo = subtitle?.releaseInfo ?? '';
  const releaseType = subtitle?.releaseType ?? '';
  const downloads   = subtitle?.downloads  ?? 0;
  const createdAt   = subtitle?.createdAt  ?? '';
  const season      = subtitle?.season     ?? '';
  const episode     = subtitle?.episode    ?? '';

  // ── Derived values ───────────────────────────────
  const typeIcon    = mediaType === 'tv' ? '📺' : '🎬';
  const when        = timeAgo(createdAt);
  const downloadUrl = buildDownloadUrl(subId);

  // ── Build message ────────────────────────────────
  const lines = [];

  lines.push('🇧🇩 <b>নতুন বাংলা সাবটাইটেল!</b>');
  lines.push('▬'.repeat(20));
  lines.push('');

  // Title + year
  lines.push(`${typeIcon} <b>নাম:</b> ${title}${year ? ` (${year})` : ''}`);

  // Season / episode (TV shows)
  if (season) {
    const epPart = episode ? ` | <b>এপিসোড:</b> ${episode}` : '';
    lines.push(`🎞 <b>সিজন:</b> ${season}${epPart}`);
  }

  if (releaseInfo) lines.push(`🏷 <b>রিলিজ:</b> ${releaseInfo}`);
  if (releaseType) lines.push(`💿 <b>মাধ্যম:</b> ${releaseType}`);

  lines.push(`👤 <b>আপলোডার:</b> ${uploader}`);
  lines.push(`⬇️ <b>ডাউনলোড:</b> ${downloads} বার`);

  if (when) lines.push(`🕐 <b>সময়:</b> ${when}`);

  lines.push('');
  lines.push(`📥 <a href="${downloadUrl}">সাবটাইটেল ডাউনলোড করুন</a>`);
  lines.push('');
  lines.push('<i>SubSource.net</i>');

  return lines.join('\n');
}
