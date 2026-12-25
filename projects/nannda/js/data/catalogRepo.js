/** loadCatalog(feedUrl) -> {items, source}. Tries the feed, then the bundled file. Throws only if both fail. */
export const CATEGORIES = ['Curtains', 'Blouses & Sarees', 'Frocks & Sets'];
const BUNDLED = './data/catalog.v1.json';
const text = (s) => typeof s === 'string' && s.trim() !== '';
const price = (n) => Number.isFinite(n) && n >= 0;
const https = (u) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };

function isValid(i) {
  if (!i || ![i.id, i.name, i.imageAlt, i.updatedAt].every(text)) return false;
  if (!CATEGORIES.includes(i.category) || !https(i.imageUrl) || typeof i.active !== 'boolean') return false;
  if (!price(i.ratePerYardLkr) || Number.isNaN(Date.parse(i.updatedAt))) return false;
  if (!(i.defaultFabricWidthIn >= 24 && i.defaultFabricWidthIn <= 130)) return false;
  return i.category === 'Curtains' ? i.ratePerYardLkr > 0 && price(i.stitchingPerPanelLkr) : price(i.baseStitchingLkr);
}

async function read(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data?.schemaVersion !== 1 || !Array.isArray(data.items)) throw new Error('Bad schema');
  const ids = new Set();
  const items = data.items.filter((i) => isValid(i) && !ids.has(i.id) && ids.add(i.id));
  if (!items.length) throw new Error('No valid items');
  return items.filter((i) => i.active);
}

export async function loadCatalog(feedUrl) {
  if (feedUrl) {
    try { return { items: await read(feedUrl), source: 'feed' }; }
    catch (e) { console.warn('Feed rejected, using bundled catalog:', e.message); }
  }
  return { items: await read(BUNDLED), source: 'bundled' };
}
