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
- `src/layouts/Base.astro` — shell, header/footer, site name ("KFL") and nav
- `.github/workflows/deploy.yml` — builds and deploys to Pages

## Conventions
- Filenames: `YYYY-week-NN.md` (season year, zero-padded week). The filename is the URL slug.
- **Never hardcode absolute paths.** Site is served under a base path (`/<repo-name>`), so build links with `import.meta.env.BASE_URL`. The workflow sets `SITE` and `BASE` env vars; `astro.config.mjs` reads them.
- Content is Markdown and should stay close to the original Discord text. When converting a Discord message: keep bold/italic/lists/quotes as-is; convert Discord-only syntax (`<@id>` mentions, `:emoji:` shortcodes, `<t:...>` timestamps, spoiler `||text||`) to plain text or Unicode emoji; use real `## ` headings instead of bold lines when a message has sections; add a `summary` one-liner (used on the index and link previews).
- Set `date` to the day the recap was originally posted.
- Drafts (`draft: true`) are hidden from production builds, the index, and RSS.

## Deploy
Live at `https://kudlakk.github.io/kfl/` (repo: `kudlakk/kfl`). Push to `main` → GitHub Actions builds with `SITE=https://<owner>.github.io`, `BASE=/<repo>` → Pages. One-time repo setting: Settings → Pages → Source = **GitHub Actions**. For a custom domain, set `SITE` to it, `BASE` to `/`, and add `public/CNAME`.

## Backfilling existing recaps
Week 13 of 2026 is the first imported recap (screenshots live in `src/content/recaps/images/`, referenced with relative `./images/...` paths so Astro optimizes them). To import old Discord messages, paste each into a new file via `npm run new`, then clean up per the conventions above.
