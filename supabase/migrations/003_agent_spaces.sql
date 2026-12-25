begin;
-- NULL keeps legacy rows private to the owner's web session.
alter table public.memories add column space text check (space in ('personal','work'));
grant insert(space), update(space) on public.memories to authenticated;
create index memories_space_time on public.memories(user_id,space,updated_at desc);

create table public.agent_connections (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  client_id text not null,
  space text not null check (space in ('personal','work')),
  primary key(user_id,client_id)
);
alter table public.agent_connections enable row level security;
revoke all on public.agent_connections from public, anon, authenticated;
grant select, insert, update, delete on public.agent_connections to authenticated;
create policy manage_connections on public.agent_connections
  for all to authenticated
  using (user_id=auth.uid() and not (auth.jwt() ? 'client_id'))
  with check (user_id=auth.uid() and not (auth.jwt() ? 'client_id'));

-- No arguments: the caller cannot choose a different owner or client.
create function public.agent_space() returns text
language sql stable security definer set search_path = '' as $$
  select space from public.agent_connections
  where user_id=auth.uid() and client_id=auth.jwt()->>'client_id'
$$;
revoke execute on function public.agent_space() from public, anon;
grant execute on function public.agent_space() to authenticated;

create function public.assign_agent_space() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.jwt() ? 'client_id' and new.space is null then
    new.space := public.agent_space();
  end if;
  return new;
end $$;
create trigger assign_agent_space before insert on public.memories
for each row execute function public.assign_agent_space();

-- Keep own_memories for ownership. Restrict both old and new rows, including RPCs.
create policy agent_boundary on public.memories as restrictive for all to authenticated
using (not (auth.jwt() ? 'client_id') or space = (select public.agent_space()))
with check (not (auth.jwt() ? 'client_id') or space = (select public.agent_space()));
commit;
