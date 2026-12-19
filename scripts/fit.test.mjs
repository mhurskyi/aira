import { test } from "node:test";
import assert from "node:assert/strict";
import chart from "../src/content/data/size-chart.json" with { type: "json" };
import { compareFit } from "../src/lib/sizing.mjs";
const fit = (id, c, h, e = 6) =>
  compareFit(
    chart.models.find((m) => m.id === id),
    c,
    h,
    e,
  )
    .filter((f) => f.ok)
    .map((f) => f.size);
test("chart integrity", () => {
  assert.equal(
    new Set(chart.models.map((m) => m.id)).size,
    chart.models.length,
  );
  for (const m of chart.models) {
    assert.match(m.path, /^\/[a-z0-9-]+\/$/);
    for (const p of m.parts)
      for (const f of p.measures) {
        assert.equal(f.values.length, m.sizes.length);
        assert.ok(
          f.values.every((n) => n === null || (Number.isFinite(n) && n > 0)),
        );
      }
  }
});
test("Trio vest, trousers and boundary", () => {
  assert.deepEqual(fit("trio", 98, 98), ["S/M", "M/L"]);
  assert.deepEqual(fit("trio", 98.1, 98), ["M/L"]);
  assert.deepEqual(fit("trio", 90, 99), ["M/L"]);
  assert.deepEqual(fit("trio", 112, 108), []);
  assert.deepEqual(fit("trio", 112, 108, 4), ["M/L"]);
  assert.deepEqual(fit("trio", 90, null), []);
});
test("separate model scales", () => {
  assert.deepEqual(fit("city", 108, 110), ["L/XL"]);
  for (const id of ["zip", "hood"])
    assert.deepEqual(fit(id, 115, 115), ["L/XL"]);
  assert.deepEqual(fit("mood", 100, 115), ["M/L"]);
  assert.deepEqual(fit("long", 84, null), ["M/L"]);
  assert.deepEqual(fit("teddy", 116, null), ["M/L"]);
  assert.deepEqual(fit("long", 0, null), []);
});
