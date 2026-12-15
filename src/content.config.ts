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

const members = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/members' }),
  schema: z.object({
    name: z.string(),
    sleeperHandle: z.string().optional(), // Sleeper username
    teamName: z.string().optional(), // current team name
    active: z.boolean().default(true),
    commissioner: z.boolean().default(false),
    joined: z.number().int(), // first season in the league
    // Past performance, one entry per season played
    seasons: z
      .array(
        z.object({
          year: z.number().int(),
          record: z.string().optional(), // e.g. "12-2"
          highlights: z.string().optional(), // e.g. "Most PF in the league"
          result: z.string().optional(), // e.g. "Champion"
          champion: z.boolean().default(false),
        }),
      )
      .default([]),
  }),
});

export const collections = { recaps, members };
