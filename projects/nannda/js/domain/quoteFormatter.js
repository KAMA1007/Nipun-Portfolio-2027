/** Pure quote builder. buildQuote() -> {fullText, message, url, truncated}. The URL stays within maxUrl. */
export const MAX_URL = 1800;
// Control, lone-surrogate and bidi-override characters. ZWJ (U+200D) stays: Sinhala needs it.
const UNSAFE = /[\p{Cc}\p{Cs}\u200E\u200F\u202A-\u202E\u2066-\u2069]+/gu;
export const clean = (s) => String(s ?? '').replace(UNSAFE, ' ').replace(/ {2,}/g, ' ').trim();
export const formatLkr = (n) => Number.isFinite(n) ? `LKR ${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : 'LKR (to be confirmed)';
export const colomboTime = (d) => new Intl.DateTimeFormat('en-GB',
  { timeZone: 'Asia/Colombo', dateStyle: 'medium', timeStyle: 'short' }).format(d);

export function buildQuote({ itemName, lines = [], totalLkr, notes, phone = '', now = new Date(), maxUrl = MAX_URL }) {
  const digits = String(phone).replace(/\D/g, '');
  const base = `https://wa.me/${digits}?text=`;
  const toUrl = (t) => base + encodeURIComponent(t);
  const core = ["NANNDA quote request", `Date: ${colomboTime(now)} (Sri Lanka)`, `Item: ${clean(itemName)}`,
    ...lines.map(([label, value]) => `${clean(label)}: ${clean(value)}`),
    `Estimate: ${formatLkr(totalLkr)}`].join('\n');
  const note = clean(notes);
  const fullText = note ? `${core}\nNotes: ${note}` : core;
  let message = fullText;
  const truncated = toUrl(fullText).length > maxUrl;
  if (truncated) {
    const tail = '\n(Shortened. Full quote to follow.)';
    let chars = Array.from(core); // by code point, so no surrogate is split
    message = core + tail;
    while (chars.length && toUrl(message).length > maxUrl) {
      chars = chars.slice(0, -10);
      message = chars.join('') + tail;
    }
  }
  return { fullText, message, url: toUrl(message), truncated };
}
