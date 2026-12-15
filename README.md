# League Recaps

Weekly fantasy football recaps, built with [Astro](https://astro.build) and deployed to GitHub Pages.

## Post a new recap
```bash
npm run new -- 7            # creates src/content/recaps/<season>-week-07.md (draft)
# paste your recap, fill in title/summary, set draft: false
git add . && git commit -m "Week 7 recap" && git push
```
The site rebuilds and deploys automatically on push to `main`.

## Local development
```bash
npm install
npm run dev
```

See `CLAUDE.md` for conventions and structure.
