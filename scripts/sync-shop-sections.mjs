#!/usr/bin/env node
/**
 * Pulls the store's catalog sections into the site before every build.
 *
 * The store is the authority on what sections exist, what they are called and
 * in what order they appear. Keeping a hand-written copy here means the site
 * silently lies whenever the store changes — which already happened once:
 * `/verkh/` was renamed «Кофти та худі» and three sections were added, and the
 * site went on offering the old four until someone noticed by eye.
 *
 * Two things this deliberately does NOT do:
 *
 *   - It never fails the build. A marketing site a few sections out of date is
 *     a much smaller problem than a site that will not deploy because Horoshop
 *     was briefly unreachable. Every failure path warns loudly and leaves the
 *     committed copy in place.
 *
 *   - It never invents data. If the parse returns something that does not look
 *     like a catalogue, the committed copy wins.
 *
 * The generated files ARE committed. That is what makes the fallback work, and
 * it turns `git diff` into the change log: a diff on
 * `src/lib/shop-sections.generated.mjs` means the store changed its menu.
 */

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GENERATED = join(ROOT, 'src/lib/shop-sections.generated.mjs');
const CMS_CONFIG = join(ROOT, 'public/admin/config.yml');

const TIMEOUT_MS = 10_000;

/** Paths that are pages, not catalogue sections. A parse that returns any of
 *  these has grabbed the wrong part of the document. */
const NOT_SECTIONS = new Set([
  '/pro-nas/',
  '/oplata-i-dostavka/',
  '/obmin-ta-povernennya/',
  '/kontaktna-informatsiya/',
  '/blog/',
  '/checkout/',
  '/news/',
]);

const MIN_SECTIONS = 4;
const MAX_SECTIONS = 30;
const MAX_LABEL = 40;

/* ------------------------------------------------------------------ fetch */

/**
 * Horoshop answers the first request with a JavaScript bot challenge: a script
 * that busy-loops for about a second, sets `challenge_passed` to a hash that is
 * printed in that same response, and reloads. There is nothing to compute — the
 * expected value is handed to us — so we read it and repeat the request.
 *
 * If Horoshop ever makes that hash a real computation, this stops working and
 * the build keeps the committed copy. That is the intended outcome.
 *
 * @param {string} url
 * @returns {Promise<string>} the page HTML
 */
async function fetchPage(url) {
  const get = (cookie) =>
    fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        // Identify ourselves honestly: this is the site's own build, reading
        // the owner's own menu, not an anonymous crawler.
        'user-agent': 'wearaira-site-build (+https://wearaira.com)',
        'accept-language': 'uk',
        ...(cookie ? { cookie } : {}),
      },
    });

  let res = await get();
  if (!res.ok) throw new Error(`магазин відповів ${res.status}`);
  let html = await res.text();

  // The hash is declared above the line that uses it, so look for the two
  // independently rather than assuming an order.
  if (html.length < 4000 && html.includes('challenge_passed')) {
    const hash = html.match(/defaultHash\s*=\s*"([0-9a-f]{64})"/) ?? html.match(/([0-9a-f]{64})/);
    if (!hash) throw new Error('челендж магазину без очікуваного хешу');
    res = await get(`challenge_passed=${hash[1]}`);
    if (!res.ok) throw new Error(`магазин відповів ${res.status} після челенджу`);
    html = await res.text();
  }

  if (html.length < 4000) throw new Error('магазин віддав підозріло коротку сторінку');
  return html;
}

/* ------------------------------------------------------------------ parse */

/**
 * The catalogue lives in a list of `productsMenu-submenu-a` anchors, each
 * wrapping a `productsMenu-submenu-t` label. Document order is menu order:
 * the store fills its left column top to bottom, then the right.
 *
 * @param {string} html
 * @returns {{ label: string, path: string }[]}
 */
function parseSections(html) {
  const anchor = /<a[^>]*class="[^"]*productsMenu-submenu-a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  const byPath = new Map();

  for (const [, path, inner] of html.matchAll(anchor)) {
    const label = inner
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&#039;|&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    // First occurrence wins, so a duplicated mobile menu cannot reorder us.
    if (label && !byPath.has(path)) byPath.set(path, label);
  }

  return [...byPath].map(([path, label]) => ({ label, path }));
}

/**
 * @param {{ label: string, path: string }[]} sections
 * @returns {string[]} reasons the result is not usable; empty means it is
 */
function validate(sections) {
  const problems = [];

  if (sections.length < MIN_SECTIONS) problems.push(`знайдено лише ${sections.length}, очікується щонайменше ${MIN_SECTIONS}`);
  if (sections.length > MAX_SECTIONS) problems.push(`знайдено ${sections.length}, це забагато для меню`);

  for (const { label, path } of sections) {
    if (!/^\/[a-z0-9][a-z0-9-]*\/$/.test(path)) problems.push(`дивна адреса: ${path}`);
    if (!label) problems.push(`порожня назва для ${path}`);
    if (label.length > MAX_LABEL) problems.push(`надто довга назва для ${path}`);
    if (NOT_SECTIONS.has(path)) problems.push(`${path} це сторінка, а не розділ каталогу`);
  }

  return problems;
}

/* ----------------------------------------------------------------- output */

/** @param {{ label: string, path: string }[]} sections */
function renderModule(sections) {
  const rows = sections.map(({ label, path }) => `  { label: ${JSON.stringify(label)}, path: ${JSON.stringify(path)} },`);
  return `// Generated by scripts/sync-shop-sections.mjs. Do not edit by hand.
//
// These are the store's catalogue sections, in the store's own order. A diff
// on this file means the store changed its menu. Regenerate with:
//
//   npm run sync:sections
//
export const SHOP_SECTIONS = [
${rows.join('\n')}
];
`;
}

/**
 * The CMS offers these same sections as a dropdown, in three places. Rewriting
 * YAML by parsing and re-emitting it would reformat the whole file and has bitten
 * this repo before, so we replace only what sits between explicit markers.
 *
 * @param {string} yaml
 * @param {{ label: string, path: string }[]} sections
 * @returns {{ yaml: string, replaced: number }}
 */
function rewriteCmsOptions(yaml, sections) {
  const region = /([ \t]*)# sections:start[^\n]*\n[\s\S]*?\n([ \t]*)# sections:end/g;
  let replaced = 0;

  const next = yaml.replace(region, (match, indent) => {
    replaced++;
    const rows = sections
      .map(({ label, path }) => `${indent}- { label: ${label}, value: "${path}" }`)
      .join('\n');
    return `${indent}# sections:start — generated by scripts/sync-shop-sections.mjs\n${rows}\n${indent}# sections:end`;
  });

  return { yaml: next, replaced };
}

/* ------------------------------------------------------------------- diff */

/**
 * @param {{ label: string, path: string }[]} before
 * @param {{ label: string, path: string }[]} after
 */
function describeChange(before, after) {
  const was = new Map(before.map((s) => [s.path, s.label]));
  const now = new Map(after.map((s) => [s.path, s.label]));
  const lines = [];

  for (const { path, label } of after) {
    if (!was.has(path)) lines.push(`  + ${label}  ${path}`);
    else if (was.get(path) !== label) lines.push(`  ~ ${was.get(path)} → ${label}  ${path}`);
  }
  for (const { path, label } of before) {
    if (!now.has(path)) lines.push(`  − ${label}  ${path}`);
  }

  const sameOrder = before.length === after.length && before.every((s, i) => s.path === after[i].path);
  if (!lines.length && !sameOrder) lines.push('  ~ змінився порядок розділів');

  return lines;
}

/* ------------------------------------------------------------------- main */

export { parseSections, validate, describeChange, rewriteCmsOptions, renderModule };

async function main() {
  /** @type {{ label: string, path: string }[]} */
  let committed = [];
  try {
    ({ SHOP_SECTIONS: committed } = await import(pathToFileURL(GENERATED).href));
  } catch {
    // First run, or someone deleted it. Not fatal on its own.
  }

  const { SHOP_URL } = await import(pathToFileURL(join(ROOT, 'src/lib/site.mjs')).href);

  let fetched;
  try {
    fetched = parseSections(await fetchPage(`${SHOP_URL}/`));
  } catch (error) {
    return bail(`не вдалося прочитати меню магазину: ${error.message}`, committed);
  }

  const problems = validate(fetched);
  if (problems.length) {
    return bail(`меню магазину виглядає не так, як очікується:\n    ${problems.join('\n    ')}`, committed);
  }

  // A wholesale change is legitimate but worth a human glance, so say so.
  const kept = fetched.filter((s) => committed.some((c) => c.path === s.path)).length;
  if (committed.length && kept < committed.length / 2) {
    console.warn(`⚠ розділи магазину змінилися майже повністю: збіглося ${kept} з ${committed.length}. Перевірте очима.`);
  }

  const changes = describeChange(committed, fetched);
  if (!changes.length) {
    console.log(`✓ розділи магазину без змін (${fetched.length})`);
    return;
  }

  await writeFile(GENERATED, renderModule(fetched), 'utf8');

  const yaml = await readFile(CMS_CONFIG, 'utf8');
  const { yaml: nextYaml, replaced } = rewriteCmsOptions(yaml, fetched);
  if (replaced) await writeFile(CMS_CONFIG, nextYaml, 'utf8');
  else console.warn('⚠ у config.yml не знайдено маркерів sections:start, список у CMS лишився старим');

  console.log(`✓ розділи магазину оновлено (${fetched.length}), CMS-списків переписано: ${replaced}`);
  console.log(changes.join('\n'));
}

/**
 * @param {string} reason
 * @param {{ label: string, path: string }[]} committed
 */
function bail(reason, committed) {
  if (!committed.length) {
    // Nothing to fall back to. Still not worth breaking the deploy, but this
    // one genuinely needs looking at.
    console.error(`✗ ${reason}`);
    console.error('✗ і збереженої копії розділів теж немає — меню каталогу буде порожнім');
    return;
  }
  console.warn(`⚠ ${reason}`);
  console.warn(`⚠ лишаю збережену копію: ${committed.length} розділів. Сайт зберуться, але меню може бути застарілим.`);
}

// Only sync when run as a command. Importing the file — as the tests do —
// must not reach for the network.
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main();
}
