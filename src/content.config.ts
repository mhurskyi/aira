import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Image paths are plain strings, not `image()` references, because Decap CMS
 * writes them as public paths (`/uploads/...`). Editorial images are rendered
 * with a plain <img> and explicit dimensions. Layout images that live in
 * src/assets go through astro:assets instead. See README.
 */
const imagePath = z.string();

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    /** `series` is an episode of СПОРТИВКА, `guide` is a standalone practical article. */
    kind: z.enum(['series', 'guide']).default('series'),
    /** Episode number. Required for `series`, unused for `guide`. */
    episode: z.number().int().min(1).max(15).optional(),
    /** Short rubric label for guides, e.g. «Тканини». */
    topic: z.string().optional(),
    excerpt: z.string(),
    /** The cliffhanger printed on the "next episode" card. Series only. */
    teaser: z.string().default(''),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    cover: imagePath.optional(),
    coverAlt: z.string().default(''),
    /** Overrides the default store link at the bottom of the post. */
    ctaLabel: z.string().default('Обрати костюм у магазині'),
    ctaPath: z.string().default('/'),
    draft: z.boolean().default(false),
  }).refine((data) => data.kind !== 'series' || data.episode !== undefined, {
    message: 'Серія мусить мати номер (episode).',
    path: ['episode'],
  }),
});

const passports = defineCollection({
  loader: glob({ base: './src/content/passports', pattern: '**/*.md' }),
  schema: z.object({
    model: z.string(),
    title: z.string(),
    category: z.string(),
    summary: z.string(),
    composition: z
      .array(z.object({ material: z.string(), percent: z.number() }))
      .min(1),
    densityGsm: z.number(),
    weave: z.string(),
    factory: z.string(),
    factoryCity: z.string(),
    productionPhotos: z
      .array(z.object({ src: imagePath, alt: z.string().default('') }))
      .default([]),
    shrinkage: z.object({
      protocol: z.string(),
      washes: z.number(),
      temperatureC: z.number(),
      resultPercent: z.number(),
      testedOn: z.coerce.date().optional(),
    }),
    care: z
      .array(
        z.object({
          symbol: z.enum([
            'wash-30',
            'wash-40',
            'no-bleach',
            'no-tumble',
            'tumble-low',
            'iron-low',
            'iron-mid',
            'no-iron',
            'no-dryclean',
            'dryclean',
          ]),
          text: z.string(),
        }),
      )
      .default([]),
    shopPath: z.string().default('/'),
    draft: z.boolean().default(false),
  }),
});

const reviews = defineCollection({
  loader: glob({ base: './src/content/reviews', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    city: z.string(),
    kind: z.enum(['photo', 'video']).default('photo'),
    /** Image for photo reviews, poster frame for video reviews. */
    image: imagePath,
    imageAlt: z.string().default(''),
    /** Only used when kind is video. */
    videoUrl: z.string().optional(),
    quote: z.string(),
    product: z.string().optional(),
    date: z.coerce.date(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

const landings = defineCollection({
  loader: glob({ base: './src/content/landings', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    headline: z.string(),
    subhead: z.string(),
    videoUrl: z.string().optional(),
    poster: imagePath.optional(),
    posterAlt: z.string().default(''),
    points: z
      .array(
        z.object({
          value: z.string(),
          label: z.string(),
          body: z.string(),
        }),
      )
      .length(3),
    ctaLabel: z.string().default('До магазину'),
    ctaPath: z.string().default('/'),
    campaign: z.string(),
    noindex: z.boolean().default(true),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, passports, reviews, landings };
