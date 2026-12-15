import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const recaps = (await getCollection('recaps', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return rss({
    title: 'League Recaps',
    description: 'Weekly fantasy football recaps.',
    site: context.site,
    items: recaps.map((r) => ({
      title: `${r.data.season} Week ${r.data.week}: ${r.data.title}`,
      pubDate: r.data.date,
      description: r.data.summary,
      link: `${base}/recaps/${r.id}/`,
    })),
  });
}
