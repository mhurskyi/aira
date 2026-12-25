// Single source of truth for anything that changes when the domains move.
// The store still runs on Horoshop, but under our own name since 2026-12-16.
// Its old address, shop711401.horoshop.ua, is gone: it answers 404 on every
// path, with no redirect, so nothing may point at it any more.

export const SITE_URL = 'https://wearaira.com';
export const SHOP_URL = 'https://shop.wearaira.com';

export const BRAND = {
  // Wordmark used in the interface, matching the store.
  name: 'AIRA',
  // Legal and domain name, used in title, og tags and the footer.
  legalName: 'WEAR AIRA',
  slogan: 'Змінюй плани, а не одяг.',
  positioning: 'Жіночі костюми й термобілизна з Одеси.',
};

export const CONTACTS = {
  email: 'hello@wearaira.com',
  telegram: { handle: '@wear_aira', url: 'https://t.me/wear_aira' },
  tiktok: { handle: '@aira.ukraine', url: 'https://www.tiktok.com/@aira.ukraine' },
  instagram: { handle: '@aira.ukraine', url: 'https://www.instagram.com/aira.ukraine/' },
  threads: { handle: '@weare.aira', url: 'https://www.threads.net/@weare.aira' },
};

/**
 * Store sections mirrored in the site navigation, in the store's own order.
 *
 * Not written by hand: `npm run sync:sections` reads them off the live menu,
 * and the build does the same before every deploy. Some slugs read older than
 * their labels (`/verkh/` is «Кофти та худі» now) because the store renamed
 * sections without changing URLs — that is the store's doing, not a typo.
 *
 * Edit `scripts/sync-shop-sections.mjs`, never the generated file.
 */
export { SHOP_SECTIONS } from './shop-sections.generated.mjs';

/**
 * Reviews are off since 2026-12-17: all six entries are invented examples, and
 * a shop with nothing but made-up reviews reads worse than a shop with none.
 *
 * This single flag hides the rail on the landing page and the nav link. The
 * page itself is parked at `src/pages/_reviews.astro`, which the router skips,
 * so it is out of the build and out of the sitemap too. To bring reviews back:
 * set this to true and rename that file to `reviews.astro`. Nothing else moved,
 * and the entries in `src/content/reviews` are untouched.
 */
export const SHOW_REVIEWS = false;

export const NAV = [
  { label: 'Розмір', href: '/size' },
  { label: 'Шари', href: '/layers' },
  { label: 'Блог', href: '/blog' },
  ...(SHOW_REVIEWS ? [{ label: 'Відгуки', href: '/reviews' }] : []),
];

/**
 * Every outbound link to the store goes through here so the UTM shape stays
 * identical everywhere and the domain lives in exactly one place.
 * @param {{ medium: string, path?: string, campaign?: string }} options
 */
export function shopUrl({ medium, path = '/', campaign }) {
  const url = new URL(path, SHOP_URL);
  url.searchParams.set('utm_source', 'site');
  url.searchParams.set('utm_medium', medium);
  if (campaign) url.searchParams.set('utm_campaign', campaign);
  return url.toString();
}

/**
 * The build emits files (`/size.html`), but the host serves them without the
 * extension (`/size`). Astro.url.pathname reports the file path at build time,
 * so anything comparing or publishing a URL has to normalise it first.
 * @param {string} pathname
 */
export function cleanPath(pathname) {
  const path = pathname
    .replace(/\.html$/, '')
    .replace(/\/index$/, '')
    .replace(/\/+$/, '');
  return path || '/';
}

