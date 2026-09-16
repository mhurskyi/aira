/**
 * Size resolution. Shared by the /size calculator island and any build-time use.
 * Pure functions, no DOM, no network. The chart itself is editable in the CMS.
 */

export const LIMITS = {
  chest: { min: 60, max: 160 },
  hips: { min: 60, max: 170 },
};

/**
 * Returns the index of the matching range, or the nearest one when the
 * measurement falls outside the chart entirely.
 * @param {number} value
 * @param {Array<{size: string, from: number, to: number}>} ranges
 */
export function resolveGirth(value, ranges) {
  const index = ranges.findIndex((range) => value >= range.from && value <= range.to);
  if (index !== -1) return { index, exact: true, range: ranges[index] };

  if (value < ranges[0].from) return { index: 0, exact: false, range: ranges[0] };

  const last = ranges.length - 1;
  return { index: last, exact: false, range: ranges[last] };
}

/**
 * @param {{chest: number, hips: number}} input
 * @param {any} chart
 */
export function calculateSize(input, chart) {
  const chest = resolveGirth(input.chest, chart.chest);
  const hips = resolveGirth(input.hips, chart.hips);

  // The wider of the two wins. A loose chest is comfortable, tight hips are not.
  const winner = hips.index >= chest.index ? hips : chest;
  const drivenBy = hips.index > chest.index ? 'hips' : chest.index > hips.index ? 'chest' : 'both';

  /** @type {string[]} */
  const notes = [];

  if (!chest.exact || !hips.exact) {
    notes.push(
      'Один із ваших вимірів виходить за межі таблиці. Напишіть нам у Telegram, підберемо вручну.',
    );
  }

  if (chest.exact && hips.exact && Math.abs(hips.index - chest.index) >= 2) {
    notes.push(
      'Груди і стегна відрізняються на два розміри. Костюм візьміть за стегнами, верх окремо на розмір менше.',
    );
  }

  if (drivenBy === 'hips' && chest.exact && hips.exact) {
    notes.push('Розмір визначили стегна. У грудях костюм сяде вільніше.');
  }

  if (drivenBy === 'chest' && chest.exact && hips.exact) {
    notes.push('Розмір визначили груди. У стегнах костюм сяде вільніше.');
  }

  return {
    size: winner.range.size,
    label: winner.range.size,
    chestSize: chest.range.size,
    hipsSize: hips.range.size,
    drivenBy,
    notes,
  };
}

/**
 * @param {{chest?: unknown, hips?: unknown}} raw
 * @returns {{ok: true, value: {chest: number, hips: number}} | {ok: false, errors: Record<string, string>}}
 */
export function validate(raw) {
  /** @type {Record<string, string>} */
  const errors = {};

  const labels = {
    chest: 'Обхват грудей',
    hips: 'Обхват стегон',
  };

  /** @type {any} */
  const value = {};

  for (const key of /** @type {const} */ (['chest', 'hips'])) {
    const num = Number(String(raw[key] ?? '').replace(',', '.'));
    const limit = LIMITS[key];

    if (!raw[key] && raw[key] !== 0) {
      errors[key] = `${labels[key]}: введіть число`;
      continue;
    }
    if (!Number.isFinite(num)) {
      errors[key] = `${labels[key]}: тільки цифри`;
      continue;
    }
    if (num < limit.min || num > limit.max) {
      errors[key] = `${labels[key]}: від ${limit.min} до ${limit.max} см`;
      continue;
    }
    value[key] = num;
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value };
}

/**
 * Generic so the caller keeps every field on the band it gets back, not just
 * the from/to pair this function actually reads.
 * @template {{from: number, to: number}} TBand
 * @param {number} temperature
 * @param {TBand[]} bands
 * @returns {TBand}
 */
export function resolveLayerBand(temperature, bands) {
  return (
    bands.find((band) => temperature >= band.from && temperature <= band.to) ??
    bands[bands.length - 1]
  );
}
