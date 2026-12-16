-- KFL emoji reactions. Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run.

create table if not exists public.reactions (
  page_id text    not null,              -- e.g. "recap:2026-week-14" or "trade:1403159915463196672"
  emoji   text    not null,
  count   integer not null default 0 check (count >= 0),
  primary key (page_id, emoji)
);

alter table public.reactions enable row level security;

-- Anyone can READ counts. There are deliberately NO insert/update/delete policies,
-- so the only way to change data is the react() function below.
drop policy if exists "anyone can read reactions" on public.reactions;
create policy "anyone can read reactions" on public.reactions for select using (true);
-- Newer Supabase projects don't grant table access to the public API roles automatically.
grant select on public.reactions to anon, authenticated;

-- Add (+1) or remove (-1) one reaction. Only allowed emoji and page ids are accepted.
create or replace function public.react(p_page text, p_emoji text, p_delta integer default 1)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_emoji not in ('🔥', '😂', '💀', '👏', '💩') then
    raise exception 'emoji not allowed';
  end if;
  if p_delta not in (1, -1) then
    raise exception 'bad delta';
  end if;
  if p_page !~ '^(recap|trade):[A-Za-z0-9-]{1,80}$' then
    raise exception 'bad page id';
  end if;

  insert into public.reactions (page_id, emoji, count)
  values (p_page, p_emoji, greatest(p_delta, 0))
  on conflict (page_id, emoji)
  do update set count = greatest(public.reactions.count + p_delta, 0);
end;
$$;

revoke all on function public.react(text, text, integer) from public;
grant execute on function public.react(text, text, integer) to anon, authenticated;
