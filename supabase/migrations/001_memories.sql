create table public.memories (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 title text not null check (length(trim(title)) between 1 and 120),
 content text not null check (length(trim(content)) between 1 and 12000),
 category text not null default '其他' check (length(trim(category)) between 1 and 32),
 source text not null default 'Memora',
 updated_at timestamptz not null default now(),
 version integer not null default 1
);
create index memories_owner_time on public.memories(user_id, updated_at desc);
alter table public.memories enable row level security;
revoke all on public.memories from public, anon, authenticated;
grant select, delete, insert(title,content,category), update(title,content,category)
 on public.memories to authenticated;
create policy own_memories on public.memories for all to authenticated
 using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create function public.stamp_memory() returns trigger language plpgsql set search_path = '' as $$
begin
 new.updated_at := clock_timestamp();
 new.source := case when auth.jwt()->>'client_id' is null then 'Memora' else 'MCP' end;
 if TG_OP = 'UPDATE' then new.version := old.version + 1; end if;
 return new;
end $$;
create trigger stamp before insert or update on public.memories
 for each row execute function public.stamp_memory();
create function public.search_memories(needle text, max_rows int)
returns setof public.memories language sql stable security invoker set search_path = '' as $$
 select * from public.memories where strpos(lower(title||' '||content||' '||category), lower(needle))>0
 order by updated_at desc limit greatest(1,least(max_rows,30))
$$;
revoke execute on function public.search_memories from public, anon;
grant execute on function public.search_memories to authenticated;
