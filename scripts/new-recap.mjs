#!/usr/bin/env node
// Usage: npm run new -- <week> [season] ["Title"]
// Creates src/content/recaps/<season>-week-<NN>.md with frontmatter filled in.
import { writeFileSync, existsSync } from 'node:fs';

const [weekArg, seasonArg, ...titleParts] = process.argv.slice(2);
const week = Number(weekArg);
if (!Number.isInteger(week) || week < 1 || week > 18) {
  console.error('Usage: npm run new -- <week 1-18> [season] ["Title"]');
  process.exit(1);
}
const now = new Date();
const season = Number(seasonArg) || (now.getMonth() < 6 ? now.getFullYear() - 1 : now.getFullYear());
const title = titleParts.join(' ') || `Week ${week} Recap`;
const file = `src/content/recaps/${season}-week-${String(week).padStart(2, '0')}.md`;
if (existsSync(file)) { console.error(`${file} already exists`); process.exit(1); }

writeFileSync(file, `---
title: "${title.replace(/"/g, '\\"')}"
week: ${week}
season: ${season}
date: ${now.toISOString().slice(0, 10)}
summary: ""
draft: true # flip to false (or delete) to publish
---

Paste the recap here.
`);
console.log(`Created ${file}`);
