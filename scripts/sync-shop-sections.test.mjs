/**
 * The sync script's job is to be paranoid, so these tests are mostly about the
 * refusals: what happens when the store answers with something that is not a
 * catalogue. Getting that wrong publishes a broken menu, which is worse than
 * publishing a stale one.
 *
 * Run with: npm run test:sections
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseSections,
  looksEmpty,
  validate,
  describeChange,
  rewriteCmsOptions,
  renderModule,
} from './sync-shop-sections.mjs';

const anchor = (path, label) =>
  `<li class="productsMenu-submenu-i "><a class="productsMenu-submenu-a" href="${path}">` +
  `<span class="productsMenu-submenu-t">${label}</span></a></li>`;

const menu = (pairs) => pairs.map(([p, l]) => anchor(p, l)).join('\n');

const CATALOGUE = [
  ['/kostyumy/', 'Спортивні костюми'],
  ['/shtany/', 'Спортивні штани'],
  ['/verkh/', 'Кофти та худі'],
  ['/termobilyzna/', 'Термобілизна'],
];

/* ------------------------------------------------------------------ parse */

test('reads label, path and order out of the store markup', () => {
  assert.deepEqual(parseSections(menu(CATALOGUE)), [
    { label: 'Спортивні костюми', path: '/kostyumy/' },
    { label: 'Спортивні штани', path: '/shtany/' },
    { label: 'Кофти та худі', path: '/verkh/' },
    { label: 'Термобілизна', path: '/termobilyzna/' },
  ]);
});

test('a duplicated mobile menu cannot reorder or double the sections', () => {
  const twice = menu(CATALOGUE) + menu([...CATALOGUE].reverse());
  const got = parseSections(twice);
  assert.equal(got.length, 4);
  assert.equal(got[0].path, '/kostyumy/', 'document order of the first copy wins');
});

test('decodes the entities a store label can realistically carry', () => {
  const got = parseSections(anchor('/verkh/', 'Кофти &amp; худі &quot;зима&quot;'));
  assert.equal(got[0].label, 'Кофти & худі "зима"');
});

test('ignores links that are not catalogue anchors', () => {
  const html = `<a href="/blog/">Блог</a>${menu(CATALOGUE)}<a href="/checkout/">Кошик</a>`;
  assert.equal(parseSections(html).length, 4);
});

/* --------------------------------------------------------------- validate */

test('accepts a real catalogue', () => {
  assert.deepEqual(validate(parseSections(menu(CATALOGUE))), []);
});

test('refuses a catalogue that shrank to almost nothing', () => {
  // The likeliest shape of a broken selector: it still matches something.
  const problems = validate(parseSections(anchor('/kostyumy/', 'Спортивні костюми')));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /щонайменше/);
});

test('refuses info pages that leaked in from a widened selector', () => {
  const withPage = validate([
    ...parseSections(menu(CATALOGUE)),
    { label: 'Про нас', path: '/pro-nas/' },
  ]);
  assert.equal(withPage.length, 1);
  assert.match(withPage[0], /не розділ каталогу/);
});

test('refuses paths that are not a bare section slug', () => {
  const cases = ['/kostyumy', 'kostyumy/', '/kostyumy/zhinochi/', 'https://elsewhere/x/', '/Костюми/'];
  for (const path of cases) {
    const problems = validate([...parseSections(menu(CATALOGUE)), { label: 'X', path }]);
    assert.ok(
      problems.some((p) => p.includes('дивна адреса')),
      `${path} should have been rejected`,
    );
  }
});

test('refuses an empty or runaway label', () => {
  assert.ok(validate([...parseSections(menu(CATALOGUE)), { label: '', path: '/x/' }]).length);
  assert.ok(validate([...parseSections(menu(CATALOGUE)), { label: 'я'.repeat(41), path: '/x/' }]).length);
});

test('an empty parse is refused rather than treated as an empty catalogue', () => {
  assert.ok(validate(parseSections('<div>магазин на техобслуговуванні</div>')).length);
});

/* -------------------------------------------------------- empty sections */

/** What the store actually serves for /shtany/ and /verkh/ today. */
const EMPTY_PAGE = '<h1>Спортивні штани</h1><div class="catalog-empty">Немає товарів</div>';

/** What it serves for a stocked one. */
const STOCKED_PAGE =
  '<h1>Лонгсліви</h1><div class="catalogCard"><img class="catalogCard-img" src="/a.webp"></div>';

test('recognises the store’s empty section', () => {
  assert.equal(looksEmpty(EMPTY_PAGE), true);
  assert.equal(looksEmpty(EMPTY_PAGE.replace('Немає товарів', 'Нет товаров')), true);
});

test('a stocked section is never read as empty', () => {
  assert.equal(looksEmpty(STOCKED_PAGE), false);
});

test('the phrase alone is not enough — a stocked page that mentions it stays', () => {
  // A filter that narrows to nothing, or a recommendation strip with its own
  // empty state, must not take the whole section off the site.
  assert.equal(looksEmpty(STOCKED_PAGE + '<div class="filter-note">Немає товарів</div>'), false);
});

test('an unrecognisable page counts as not empty, so the section survives', () => {
  // The failure that matters: Horoshop rewords the empty state and we quietly
  // drop every section. Anything unfamiliar has to read as "keep it".
  assert.equal(looksEmpty('<h1>Спортивні штани</h1><p>Тут поки що порожньо</p>'), false);
  assert.equal(looksEmpty(''), false);
});

/* ------------------------------------------------------------------ diff */

const four = parseSections(menu(CATALOGUE));

test('reports an added section', () => {
  const after = [...four, { label: 'Лонгсліви', path: '/lonhslivy/' }];
  assert.deepEqual(describeChange(four, after), ['  + Лонгсліви  /lonhslivy/']);
});

test('reports a removed section', () => {
  assert.deepEqual(describeChange(four, four.slice(0, 3)), ['  − Термобілизна  /termobilyzna/']);
});

test('reports a rename behind an unchanged url, which is what actually happened', () => {
  const after = four.map((s) => (s.path === '/verkh/' ? { ...s, label: 'Верх' } : s));
  assert.deepEqual(describeChange(four, after), ['  ~ Кофти та худі → Верх  /verkh/']);
});

test('reports a reorder even though nothing was added or renamed', () => {
  const after = [four[1], four[0], four[2], four[3]];
  assert.deepEqual(describeChange(four, after), ['  ~ змінився порядок розділів']);
});

test('says nothing when nothing changed', () => {
  assert.deepEqual(describeChange(four, four), []);
});

/* -------------------------------------------------------------- CMS rewrite */

const YAML = `collections:
  - name: blog
    fields:
      - name: ctaPath
        widget: select
        options:
          # sections:start — generated
          - { label: Старе, value: "/stare/" }
          # sections:end
      - { name: slug, widget: string, default: "{{title}}" }
`;

test('rewrites only what sits between the markers', () => {
  const { yaml, replaced } = rewriteCmsOptions(YAML, four);
  assert.equal(replaced, 1);
  assert.ok(yaml.includes('- { label: Спортивні костюми, value: "/kostyumy/" }'));
  assert.ok(!yaml.includes('/stare/'));
  assert.ok(yaml.startsWith('collections:'), 'the rest of the file is untouched');
});

test('leaves mustache templates alone — this file has corrupted them before', () => {
  const { yaml } = rewriteCmsOptions(YAML, four);
  assert.ok(yaml.includes('{{title}}'), 'braces must not be split');
  assert.equal((yaml.match(/\{ \{|\} \}/g) ?? []).length, 0);
});

test('keeps the indentation the surrounding yaml uses', () => {
  const { yaml } = rewriteCmsOptions(YAML, four);
  for (const line of yaml.split('\n').filter((l) => l.includes('label:') && l.includes('value:'))) {
    assert.match(line, /^ {10}- \{ label: /);
  }
});

test('reports zero replacements when the markers are missing', () => {
  const { replaced } = rewriteCmsOptions('collections: []\n', four);
  assert.equal(replaced, 0);
});

/* ----------------------------------------------------------------- output */

test('the generated module is valid js that round-trips the sections', async () => {
  const source = renderModule(four);
  const mod = await import(`data:text/javascript,${encodeURIComponent(source)}`);
  assert.deepEqual(mod.SHOP_SECTIONS, four);
});

test('a label with a quote cannot break out of the generated module', async () => {
  const nasty = [{ label: `Кофти "зима" ' \\ \n`, path: '/verkh/' }];
  const mod = await import(`data:text/javascript,${encodeURIComponent(renderModule(nasty))}`);
  assert.deepEqual(mod.SHOP_SECTIONS, nasty);
});
