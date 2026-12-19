// Only garment widths are doubled. The user supplies the desired ease, not a body-size range.
/** @typedef {typeof import('../content/data/size-chart.json').models[number]} Model */
/** @param {Model} model @param {number} chest @param {number|null} hips @param {number} ease */
export function compareFit(model, chest, hips, ease) {
  const fields = model.parts.flatMap((p) =>
    p.measures
      .filter((f) => ["chest", "hips"].includes(f.key))
      .map((f) => ({ ...f, name: p.name })),
  );
  const pants = fields.some((f) => f.key === "hips");
  if (
    !fields.some((f) => f.key === "chest") ||
    !(chest > 0) ||
    !Number.isFinite(chest) ||
    (pants && (!hips || hips <= 0 || !Number.isFinite(hips))) ||
    !Number.isFinite(ease) ||
    ease < 0
  )
    return [];
  return model.sizes.map((size, i) => {
    const gaps = fields.map((f) => {
      const width = f.values[i];
      return {
        name: f.name,
        gap:
          width && width > 0
            ? Math.round(
                (2 * width - (f.key === "hips" ? Number(hips) : chest)) * 10,
              ) / 10
            : null,
      };
    });
    const minimum = Math.min(...gaps.map((g) => g.gap ?? -Infinity));
    return { size, gaps, minimum, ok: minimum >= ease };
  });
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
