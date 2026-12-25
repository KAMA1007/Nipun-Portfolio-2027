/** Pure curtain estimator (no DOM). Returns {ok, result, warnings[]}; never NaN/Infinity.
 *  windowWidth/drop use `unit` ('in'|'ft'); fabricWidthIn and hemIn (top + bottom total) are inches. */
export const DEFAULTS = { unit: 'in', panels: 2, fullness: 2, fabricWidthIn: 48, hemIn: 12,
  wasteFactor: 0.05, incrementYd: 0.5, rounding: 'none', stitchingPerPanelLkr: 0 };
const LIMITS = { windowWidthIn: [1, 600], dropIn: [1, 240], panels: [1, 40], fullness: [1, 4],
  fabricWidthIn: [24, 130], hemIn: [0, 40], wasteFactor: [0, 0.5], incrementYd: [0.1, 1],
  ratePerYardLkr: [1, 1e6], stitchingPerPanelLkr: [0, 1e6] };
const ROUNDING = { none: 0.01, 10: 10, 50: 50, 100: 100 };
const UNITS = { in: 1, ft: 12 };
const ceil = (n) => Math.ceil(n - 1e-9); // ignore float noise on exact multiples

export function estimateCurtain(input = {}) {
  const v = { ...DEFAULTS, ...input }, warnings = [];
  const warn = (field, message) => warnings.push({ field, message });
  const num = (x) => (typeof x === 'number' || (typeof x === 'string' && x.trim())) ? Number(x) : NaN;
  const factor = UNITS[v.unit];
  if (!factor) warn('unit', 'Unit must be in or ft.');
  if (!Object.hasOwn(ROUNDING, v.rounding)) warn('rounding', 'Unknown rounding option.');
  const n = { windowWidthIn: num(v.windowWidth) * (factor ?? 1), dropIn: num(v.drop) * (factor ?? 1) };
  for (const [key, [min, max]] of Object.entries(LIMITS)) {
    n[key] ??= num(v[key]);
    if (!(n[key] >= min && n[key] <= max)) warn(key, `${key} must be between ${min} and ${max}.`);
  }
  if (!Number.isInteger(n.panels)) warn('panels', 'Panels must be a whole number.');
  if (warnings.length) return { ok: false, result: null, warnings };

  const widthsPerPanel = ceil(n.windowWidthIn * n.fullness / n.panels / n.fabricWidthIn);
  const cutLengthIn = n.dropIn + n.hemIn;
  const rawYards = widthsPerPanel * n.panels * cutLengthIn * (1 + n.wasteFactor) / 36;
  const yards = Number((ceil(rawYards / n.incrementYd) * n.incrementYd).toFixed(3));
  const fabricLkr = yards * n.ratePerYardLkr;
  const stitchingLkr = n.panels * n.stitchingPerPanelLkr;
  const step = ROUNDING[v.rounding];
  const totalLkr = Number((Math.round((fabricLkr + stitchingLkr) / step) * step).toFixed(2));
  return { ok: true, warnings, result: { widthsPerPanel, cutLengthIn, yards, fabricLkr, stitchingLkr, totalLkr } };
}
