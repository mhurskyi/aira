import { getCollection } from 'astro:content';
import { OGImageRoute } from 'astro-og-canvas';

import home from '../../content/data/home.json';
import sizes from '../../content/data/sizes.json';
import { BRAND } from '../../lib/site.mjs';

const [posts, passports, landings] = await Promise.all([
  getCollection('blog', ({ data }) => !data.draft),
  getCollection('passports', ({ data }) => !data.draft),
  getCollection('landings', ({ data }) => !data.draft),
]);

/** Every route that needs its own social card, keyed by the path after /og/. */
const pages: Record<string, { title: string; description: string; tag?: string }> = {
  site: { title: BRAND.slogan, description: BRAND.positioning },
  index: { title: home.hero.headline, description: home.hero.subtext },
  size: {
    title: 'Калькулятор розміру',
    description: 'Груди і стегна. На виході ваш розмір.',
    tag: 'Утиліта',
  },
  sizes: { title: sizes.title, description: sizes.lede, tag: 'Таблиця' },
  layers: {
    title: 'Скільки шарів вам треба сьогодні',
    description: 'Від +10 до -20. Перший шар, костюм, куртка.',
    tag: 'AIRA LAYERS',
  },
  reviews: {
    title: 'Відгуки покупців',
    description: 'Фото і відео від людей, які носять AIRA.',
    tag: 'Відгуки',
  },
  blog: {
    title: 'СПОРТИВКА',
    description: 'Історія одягу, який переміг світ. 15 серій і практичні гіди.',
    tag: 'Блог',
  },
};

for (const post of posts) {
  pages[`blog/${post.id}`] = {
    title: post.data.title,
    description: post.data.excerpt,
    tag:
      post.data.kind === 'series'
        ? `Серія ${post.data.episode} / 15`
        : (post.data.topic ?? 'Гід'),
  };
}

for (const passport of passports) {
  pages[`passport/${passport.data.model}`] = {
    title: passport.data.title,
    description: `${passport.data.densityGsm} г/м². Усадка ${passport.data.shrinkage.resultPercent}%.`,
    tag: 'Паспорт виробу',
  };
}

for (const landing of landings) {
  pages[`go/${landing.id}`] = {
    title: landing.data.headline,
    description: landing.data.subhead,
  };
}

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (_path, page: (typeof pages)[string]) => ({
    title: page.title,
    description: page.tag ? `${page.tag}. ${page.description}` : page.description,
    // Store cream and ink. The card has to sit next to the shop without a seam.
    bgGradient: [
      [244, 235, 218],
      [240, 229, 209],
    ],
    border: { color: [46, 158, 220], width: 12, side: 'inline-start' },
    padding: 72,
    font: {
      title: {
        families: ['Playfair Display'],
        weight: 'Bold',
        color: [54, 49, 40],
        size: 76,
        lineHeight: 1.06,
      },
      description: {
        families: ['Montserrat'],
        weight: 'Normal',
        color: [54, 49, 40],
        size: 30,
        lineHeight: 1.45,
      },
    },
    fonts: [
      './src/assets/fonts/PlayfairDisplay.ttf',
      './src/assets/fonts/Montserrat.ttf',
    ],
  }),
});
