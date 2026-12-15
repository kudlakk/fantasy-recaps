import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const recaps = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/recaps' }),
  schema: z.object({
    title: z.string(),
    week: z.number().int().min(1).max(18),
    season: z.number().int(),
    date: z.coerce.date(),
    summary: z.string().optional(), // one-liner shown on the index + link previews
    draft: z.boolean().default(false),
  }),
});

export const collections = { recaps };
