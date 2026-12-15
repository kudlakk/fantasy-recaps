import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE and BASE are injected by the GitHub Actions workflow so the repo can be
// renamed/forked without editing this file. Locally they fall back to dev values.
// Using a custom domain? Set SITE to it and BASE to "/" (and add public/CNAME).
const site = process.env.SITE || 'http://localhost:4321';
const base = process.env.BASE || '/';

export default defineConfig({
  site,
  base,
  integrations: [sitemap()],
});
