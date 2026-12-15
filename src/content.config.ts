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

// One file per trade, created by `npm run sync-trades`. The generated frontmatter is the
// trade itself; YOU add the markdown body (initial reaction), an optional `verdict`, and
// dated `updates` as the season goes on.
const trades = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/trades' }),
  schema: z.object({
    transactionId: z.string(),
    season: z.number().int(),
    week: z.number().int(),
    date: z.coerce.date(),
    teams: z.array(
      z.object({
        rosterId: z.number().int(),
        team: z.string(),
        manager: z.string().optional(),
        receives: z.array(z.object({ name: z.string(), pos: z.string().optional(), nfl: z.string().optional() })),
        picks: z.array(z.string()).default([]),
        faab: z.number().optional(),
      }),
    ),
    verdict: z.string().optional(),
    updates: z.array(z.object({ date: z.coerce.date(), note: z.string() })).default([]),
  }),
});

export const collections = { recaps, members, trades };
