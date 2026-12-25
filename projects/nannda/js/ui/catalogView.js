/** Safe renderer: catalog strings only reach the DOM via textContent and properties. */
import { formatLkr } from '../domain/quoteFormatter.js';
import { t } from '../i18n.js';
import { ART } from './art.js';

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export function renderCatalog(root, items, onUse) {
  root.replaceChildren(...items.map((item) => {
    const img = el('img', { loading: 'lazy', decoding: 'async', alt: t(item.imageAlt, item.nameSi), width: 96, height: 120, src: item.imageUrl.includes('//example.com/') ? `images/${item.id}.jpg` : item.imageUrl });
    img.addEventListener('error', () => { img.src = ART[item.category]; }, { once: true });
    const price = item.category === 'Curtains'
      ? t(`${formatLkr(item.ratePerYardLkr)} per yard + ${formatLkr(item.stitchingPerPanelLkr)} per panel`, `රෙදි යාරයක් ${formatLkr(item.ratePerYardLkr)}, පැනලයක මැහුම් ${formatLkr(item.stitchingPerPanelLkr)}`)
      : t(`Stitching from ${formatLkr(item.baseStitchingLkr)}`, `මැහුම් ගාස්තු ${formatLkr(item.baseStitchingLkr)} සිට`);
    const button = el('button', { type: 'button', textContent: 'Use in Order' });
    button.addEventListener('click', () => onUse(item));
    return el('li', {}, img, el('div', {}, el('h3', { textContent: t(item.name, item.nameSi) }), el('p', { textContent: price }), button));
  }));
}
