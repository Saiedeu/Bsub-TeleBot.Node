// ================================================
// SubSource API Client
// ================================================

const API_URL = process.env.SUBSOURCE_API_URL || 'https://api.subsource.net/api/v1';
const API_KEY = process.env.SUBSOURCE_API_KEY;

/**
 * Fetch the latest Bengali subtitles from SubSource
 * @param {number} limit
 * @returns {Promise<Array>}
 */
export async function fetchLatestSubtitles(limit = 20) {
  const params = new URLSearchParams({
    language: 'Bengali',
    sort: 'newest',
    limit: String(limit),
    page: '1',
  });

  const url = `${API_URL}/subtitles?${params}`;

  const res = await fetch(url, {
    headers: {
      'X-API-Key': API_KEY,
      'Accept': 'application/json',
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    console.error(`[SubSource] subtitles fetch failed: HTTP ${res.status}`);
    return [];
  }

  const data = await res.json();

  if (!data?.success) {
    console.error('[SubSource] invalid response:', data);
    return [];
  }

  // Handle both possible response shapes
  return data?.data?.subtitles ?? data?.subtitles ?? [];
}

/**
 * Fetch movie/show details by ID
 * @param {number} movieId
 * @returns {Promise<Object|null>}
 */
export async function fetchMovieDetail(movieId) {
  const url = `${API_URL}/movies/${movieId}`;

  try {
    const res = await fetch(url, {
      headers: {
        'X-API-Key': API_KEY,
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) return null;

    const data = await res.json();
    return data?.data ?? data?.movie ?? null;
  } catch {
    return null;
  }
}

/**
 * Build the subtitle download URL
 * @param {number} subtitleId
 * @returns {string}
 */
export function buildDownloadUrl(subtitleId) {
  const base = process.env.DOWNLOAD_BASE_URL;
  if (base) return `${base}${subtitleId}`;
  return `${API_URL}/subtitles/${subtitleId}/download`;
}
