# KFL Recaps

Blog-style Astro site for weekly fantasy football recaps from a Sleeper league. Each recap was originally a Discord message (markdown); now it's a post here, and the link gets shared with the league. Deployed to GitHub Pages on every push to `main`.

## Stack
- Astro (static output), TypeScript, plain CSS in `src/styles/global.css` (dark navy theme styled after Sleeper; colors are CSS variables at the top)
- `@astrojs/rss` (feed at `/rss.xml`), `@astrojs/sitemap`
- Node 22+

## Commands
- `npm run dev` — local dev server (drafts are visible in dev)
- `npm run build` — static build to `dist/` (drafts excluded)
- `npm run new -- <week> [season] ["Title"]` — scaffold `src/content/recaps/<season>-week-NN.md` as a draft

## Layout
- `src/content/recaps/*.md` — one file per weekly recap. **This is where all content lives.**
- `src/content.config.ts` — frontmatter schema: `title`, `week` (1–18), `season`, `date`, `summary?`, `draft` (default false)
- `src/pages/recaps/index.astro` — recap list at `/recaps/`, grouped by season, newest first (`src/pages/index.astro` just redirects `/` there)
- `src/pages/recaps/[...id].astro` — post page with prev/next
- `src/content/members/*.md` — one file per league member (frontmatter: `name`, `sleeperHandle?`, `teamName?`, `active`, `commissioner`, `joined`, `seasons[]` with `year`/`record?`/`highlights?`/`result?`/`champion`; markdown body = bio). Rendered by `src/pages/members.astro`. Add a season entry each year; set `active: false` for people who leave.
- `src/content/trades/*.md` — one file per league trade, rendered by `src/pages/trades.astro` (`/trades/`). **Generated** by `npm run sync-trades` from Sleeper's public API (league id `1373043722505187328`, follows `previous_league_id` back through past seasons; see `scripts/sync-trades.mjs`). The sync only creates files for NEW trades and never overwrites existing ones. Frontmatter holds the trade itself (`teams[].receives`, `picks`, `faab`); the author's writing goes in: the **markdown body is the initial reaction**, optional `verdict` is a one-liner on the card, and `updates: [{date, note}]` is the dated "how it looks now" timeline. Trades with an empty body show "No take yet."
- `src/components/Reactions.astro` — emoji reaction buttons (🔥 😂 💀 👏 💩) on recap posts and trade cards, backed by Supabase. Counts live in the `reactions` table; `supabase/schema.sql` creates it (RLS: public read only, writes only via the `react()` RPC which whitelists emoji and page ids like `recap:<id>` / `trade:<id>`). Config is `src/data/supabase.json` (`url` + `anonKey`; the anon/publishable key is public by design and safe to commit). The component renders nothing while that file is blank. One reaction per emoji per browser via localStorage. NEVER commit the service_role key or DB password.
- `src/layouts/Base.astro` — shell, header/footer, site name ("KFL") and nav
- `.github/workflows/deploy.yml` — builds and deploys to Pages

## Trades workflow
1. `npm run sync-trades` pulls new trades (needs network access to `api.sleeper.app`; in the Claude Code cloud sandbox prefix with `NODE_USE_ENV_PROXY=1`).
2. Open the new file(s) in `src/content/trades/`, write the initial reaction under the frontmatter, optionally set `verdict`.
3. As the season goes on, append to `updates:` with a date and note. Don't edit the generated `teams` data.
4. Each new season Sleeper issues a new league id: update `DEFAULT_LEAGUE` in the script.

## Conventions
- Filenames: `YYYY-week-NN.md` (season year, zero-padded week). The filename is the URL slug.
- **Never hardcode absolute paths.** Build links with `import.meta.env.BASE_URL`. The workflow sets `SITE` and `BASE` env vars; `astro.config.mjs` reads them.
- Content is Markdown and should stay close to the original Discord text. When converting a Discord message: keep bold/italic/lists/quotes as-is; convert Discord-only syntax (`<@id>` mentions, `:emoji:` shortcodes, `<t:...>` timestamps, spoiler `||text||`) to plain text or Unicode emoji; use real `## ` headings instead of bold lines when a message has sections; add a `summary` one-liner (used on the index and link previews).
- Set `date` to the day the recap was originally posted.
- Drafts (`draft: true`) are hidden from production builds, the index, and RSS.

## Deploy
Live at `https://fantasy.kryzstof.com/` (custom domain on GitHub Pages; repo `kudlakk/kfl`). Push to `main` → GitHub Actions builds with `SITE=https://fantasy.kryzstof.com`, `BASE=/` (set in `.github/workflows/deploy.yml`) → Pages. Because the site is at the domain root, links still use `import.meta.env.BASE_URL` but it resolves to `/`. `public/CNAME` pins the domain. If the custom domain is ever removed, change `SITE`/`BASE` back to `https://kudlakk.github.io` and `/kfl`. One-time repo setting: Settings → Pages → Source = **GitHub Actions**.

## Backfilling existing recaps
Week 13 of 2026 is the first imported recap (screenshots live in `src/content/recaps/images/`, referenced with relative `./images/...` paths so Astro optimizes them). To import old Discord messages, paste each into a new file via `npm run new`, then clean up per the conventions above.
