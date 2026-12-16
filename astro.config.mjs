// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import { SITE_URL } from './src/lib/site.mjs';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',

  build: {
    format: 'file',
    inlineStylesheets: 'auto',
  },

  // The floating dev pill overlaps bottom-of-page UI while reviewing layouts.
  devToolbar: { enabled: false },

  integrations: [
    sitemap({
      // Only pages meant to be found. /admin is the CMS. /go/ holds the ad
      // landings: they carry `noindex` and robots.txt disallows them, so
      // listing one here only earns a "blocked by robots.txt" error in Search
      // Console. A sitemap says "please index this", which contradicts both.
      filter: (page) => !page.includes('/admin') && !page.includes('/go/'),
    }),
  ],

  image: {
    // Placeholder photography until real brand assets land. See README.
    domains: ['picsum.photos'],
    remotePatterns: [{ protocol: 'https', hostname: 'picsum.photos' }],
  },

  // Astro self-hosts and subsets these at build time. No Google request at runtime.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Montserrat',
      cssVariable: '--font-ui',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
      fallbacks: ['system-ui', 'Segoe UI', 'sans-serif'],
      display: 'swap',
    },
    {
      provider: fontProviders.google(),
      name: 'Playfair Display',
      cssVariable: '--font-display',
      weights: [700],
      styles: ['normal'],
      // cyrillic-ext carries the hryvnia sign, which the display type uses.
      subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
      fallbacks: ['Georgia', 'Times New Roman', 'serif'],
      display: 'swap',
    },
  ],
});
