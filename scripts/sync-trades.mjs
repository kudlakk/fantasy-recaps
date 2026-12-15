#!/usr/bin/env node
// Pulls completed trades from Sleeper's public API and creates one markdown file per
// NEW trade in src/content/trades/. Existing files are never touched, so your
// reactions and updates are safe. Follows previous_league_id to pick up past seasons.
//
// Usage: npm run sync-trades [-- <leagueId>]
// Each new season Sleeper creates a new league id; pass it here or update DEFAULT_LEAGUE.
import { writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const DEFAULT_LEAGUE = '1373043722505187328';
const API = 'https://api.sleeper.app/v1';
const OUT = 'src/content/trades';

const get = async (path) => {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return res.json();
};
const q = (v) => JSON.stringify(v ?? '');

mkdirSync(OUT, { recursive: true });
const have = new Set(
  readdirSync(OUT).map((f) => f.match(/-(\d{10,})\.md$/)?.[1]).filter(Boolean),
);

let leagueId = process.argv[2] || DEFAULT_LEAGUE;
let players = null; // lazy: large download, only needed if there are new trades
let created = 0;

while (leagueId) {
  const league = await get(`/league/${leagueId}`);
  const [users, rosters] = await Promise.all([get(`/league/${leagueId}/users`), get(`/league/${leagueId}/rosters`)]);
  const userById = new Map(users.map((u) => [u.user_id, u]));
  const teamOf = new Map(
    rosters.map((r) => {
      const u = userById.get(r.owner_id);
      return [r.roster_id, { team: u?.metadata?.team_name || u?.display_name || `Team ${r.roster_id}`, manager: u?.display_name }];
    }),
  );

  for (let week = 1; week <= 18; week++) {
    const txs = await get(`/league/${leagueId}/transactions/${week}`);
    for (const t of txs.filter((t) => t.type === 'trade' && t.status === 'complete')) {
      if (have.has(t.transaction_id)) continue;
      players ??= await get('/players/nfl');
      const nameOf = (id) => {
        const p = players[id];
        return {
          name: p ? p.full_name || `${p.first_name} ${p.last_name}` : `Player ${id}`,
          pos: p?.position,
          nfl: p?.team,
        };
      };
      const date = new Date(t.status_updated || t.created).toISOString().slice(0, 10);
      let md = `---\ntransactionId: ${q(t.transaction_id)}\nseason: ${league.season}\nweek: ${week}\ndate: ${date}\nteams:\n`;
      for (const rid of t.roster_ids) {
        const { team, manager } = teamOf.get(rid);
        md += `  - rosterId: ${rid}\n    team: ${q(team)}\n    manager: ${q(manager)}\n    receives:\n`;
        const got = Object.entries(t.adds ?? {}).filter(([, to]) => to === rid).map(([id]) => nameOf(id));
        for (const p of got) md += `      - { name: ${q(p.name)}, pos: ${q(p.pos)}, nfl: ${q(p.nfl)} }\n`;
        if (!got.length) md += '      []\n';
        const picks = (t.draft_picks ?? []).filter((p) => p.owner_id === rid)
          .map((p) => `${p.season} Round ${p.round}`);
        if (picks.length) md += `    picks: [${picks.map(q).join(', ')}]\n`;
        const faab = (t.waiver_budget ?? []).filter((w) => w.receiver === rid).reduce((s, w) => s + w.amount, 0);
        if (faab) md += `    faab: ${faab}\n`;
      }
      md += `# verdict: "Team name came out ahead"   # optional one-liner, shown on the card\nupdates: []\n`;
      md += `# updates:\n#   - date: ${date}\n#     note: "How the trade looks now."\n---\n`;
      writeFileSync(`${OUT}/${league.season}-w${String(week).padStart(2, '0')}-${t.transaction_id}.md`, md);
      have.add(t.transaction_id);
      created++;
      console.log(`+ ${league.season} wk ${week}: ${t.roster_ids.map((r) => teamOf.get(r).team).join(' <> ')}`);
    }
  }
  leagueId = league.previous_league_id;
}
console.log(created ? `Created ${created} new trade file(s).` : 'No new trades.');
