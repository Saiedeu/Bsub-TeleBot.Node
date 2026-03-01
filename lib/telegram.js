// ================================================
// Telegram Bot API Client
// ================================================

const BASE = `https://api.telegram.org/bot${process.env.BOT_TOKEN}`;
const CHAT_ID = process.env.CHAT_ID;

/**
 * Send an HTML message to the configured chat
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function sendMessage(text) {
  try {
    const res = await fetch(`${BASE}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    const result = await res.json();

    if (!result.ok) {
      console.error('[Telegram] sendMessage error:', result.description);
      return false;
    }

    return true;
  } catch (err) {
    console.error('[Telegram] sendMessage exception:', err.message);
    return false;
  }
}

/**
 * Send a test ping to verify bot is working
 * @returns {Promise<Object>} Telegram API response
 */
export async function getMe() {
  const res = await fetch(`${BASE}/getMe`);
  return res.json();
}
