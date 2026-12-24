-- Only update defaults and future writes. Keep user records and versions intact.
alter table public.memories alter column source set default 'Yimo';
create or replace function public.stamp_memory() returns trigger language plpgsql set search_path = '' as $$
begin
 new.updated_at := clock_timestamp();
 new.source := case when auth.jwt()->>'client_id' is null then 'Yimo' else 'MCP' end;
 if TG_OP = 'UPDATE' then new.version := old.version + 1; end if;
 return new;
end $$;
