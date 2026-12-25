import { WHATSAPP_NUMBER, FEED_URL } from './config.js';
import { loadCatalog, CATEGORIES } from './data/catalogRepo.js';
import { orderStore } from './store/orderStore.js';
import { renderCatalog, el } from './ui/catalogView.js';
import { estimateCurtain } from './domain/curtainMath.js';
import { buildQuote, formatLkr } from './domain/quoteFormatter.js';

import { t, translate, toggleLang } from './i18n.js';
const FIELD = { windowWidthIn: ['window width', 'ජනෙල් පළල'], dropIn: ['curtain drop', 'තිර දිග'], panels: ['panels', 'පැනල් ගණන'], fullness: ['fullness', 'රැලි ප්‍රමාණය'], fabricWidthIn: ['fabric width', 'රෙදි පළල'] };
const MEASURE = { bust: 'පපුව', waist: 'ඉණ', hip: 'උකුළ', length: 'දිග' };
let current;
const $ = (id) => document.getElementById(id);
const form = $('order');
let items = [], quote = null;

/** Turns form values + selected item into quote input, or a list of errors. */
function readOrder({ item }) {
  const f = Object.fromEntries(new FormData(form));
  if (!item) return { errors: [t('Choose an item from the catalog.', 'ඉහත ලැයිස්තුවෙන් අයිතමයක් තෝරන්න.')] };
  if (item.category === 'Curtains') {
    const r = estimateCurtain({ unit: f.curtainUnit, windowWidth: f.windowWidth, drop: f.drop, panels: f.panels,
      fullness: f.fullness, fabricWidthIn: f.fabricWidthIn, rounding: f.rounding,
      ratePerYardLkr: item.ratePerYardLkr, stitchingPerPanelLkr: item.stitchingPerPanelLkr });
    if (!r.ok) return { errors: r.warnings.map((w) => `${t('Please check', 'කරුණාකර පරීක්ෂා කරන්න')}: ${t(...(FIELD[w.field] ?? [w.field]))}`) };
    return { notes: f.notes, totalLkr: r.result.totalLkr, lines: [
      ['Window width', `${f.windowWidth} ${f.curtainUnit}`], ['Drop', `${f.drop} ${f.curtainUnit}`],
      ['Panels', f.panels], ['Fullness', `${f.fullness}x`], ['Fabric width', `${f.fabricWidthIn} in`],
      ['Fabric needed', `${r.result.yards} yd`]] };
  }
  const max = f.unit === 'cm' ? 305 : 120, errors = [], lines = [['Garment', f.garment]];
  for (const key of ['bust', 'waist', 'hip', 'length']) {
    const raw = f[key].trim();
    if (!raw) continue;
    if (Number(raw) > 0 && Number(raw) <= max) lines.push([key, `${raw} ${f.unit}`]);
    else errors.push(t(`Enter ${key} as a number up to ${max} ${f.unit}.`, `${MEASURE[key]}: ${max} ${f.unit} දක්වා අංකයක් ඇතුළත් කරන්න.`));
  }
  if (lines.length === 1) errors.push(t('Enter at least one measurement.', 'අවම වශයෙන් එක් මිනුමක් ඇතුළත් කරන්න.'));
  // Stitching only: fabric cost is confirmed on WhatsApp.
  return errors.length ? { errors } : { notes: f.notes, lines: [...lines, ['Price basis', 'stitching from, fabric extra']], totalLkr: item.baseStitchingLkr };
}

function update() {
  const state = orderStore.get(), curtain = state.item?.category === 'Curtains';
  $('selected').textContent = state.item ? t(state.item.name, state.item.nameSi) : t('No item selected yet', 'තවම අයිතමයක් තෝරා නැත');
  for (const [id, on] of [['curtain', curtain], ['garment', !curtain]]) { $(id).hidden = !on; $(id).disabled = !on; }
  const order = readOrder(state);
  quote = order.errors ? null : buildQuote({ ...order, itemName: state.item.name, phone: WHATSAPP_NUMBER });
  $('status').textContent = order.errors ? order.errors[0]
    : `${t('Estimate', 'ඇස්තමේන්තුව')}: ${formatLkr(order.totalLkr)}${order.lines.filter((l) => l[0] === 'Fabric needed').map((l) => ` (${t('fabric', 'රෙදි')} ${l[1]})`).join('')}${quote.truncated ? t('. Notes are too long for the link, so copy the full quote and paste it in the chat.', '. සටහන් දිග වැඩියි. සම්පූර්ණ විස්තරය පිටපත් කර chat එකට දමන්න.') : ''}`;
  $('send').disabled = $('copy').disabled = !quote;
  translate();
}

orderStore.subscribe(update);
form.addEventListener('input', update);
form.addEventListener('submit', (e) => {
  e.preventDefault(); update(); // fresh timestamp
  if (quote) window.open(quote.url, '_blank', 'noopener');
});
$('copy').addEventListener('click', async () => {
  update();
  if (!quote) return;
  try { await navigator.clipboard.writeText(quote.fullText); $('status').textContent = t('Full quote copied.', 'විස්තරය පිටපත් විය.'); }
  catch { const box = $('fallback'); box.hidden = false; box.value = quote.fullText; box.select(); }
});

function show(category) {
  current = category;
  renderCatalog($('catalog'), items.filter((i) => i.category === category), (item) => {
    form.elements.fabricWidthIn.value = item.defaultFabricWidthIn;
    orderStore.set({ item });
    $('order').scrollIntoView();
  });
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.value === category);
  translate();
}
$('lang').addEventListener('click', () => { toggleLang(); update(); show(current); });

update();
try {
  ({ items } = await loadCatalog(FEED_URL));
  $('tabs').append(...CATEGORIES.map((c) => {
    const b = el('button', { type: 'button', textContent: c, value: c });
    b.addEventListener('click', () => show(c));
    return b;
  }));
  show(CATEGORIES[0]);
} catch {
  $('catalog').append(el('li', { textContent: 'The catalog could not load. Check your connection and refresh.' }));
}
