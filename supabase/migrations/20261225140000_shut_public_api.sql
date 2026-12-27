-- A second lock on the children's data.
--
-- Supabase can serve tables straight to the internet through a public API that
-- this website never uses. Row level security already hides every row from it.
-- This also takes away its right to ask, for these tables and any added later.
do $$
declare
  visitor text;
begin
  foreach visitor in array array['anon', 'authenticated'] loop
    -- These roles exist on Supabase, but not in the practice database.
    continue when not exists (select from pg_roles where rolname = visitor);
    execute format('revoke all on all tables in schema public from %I', visitor);
    execute format('revoke all on all sequences in schema public from %I', visitor);
    execute format('alter default privileges in schema public revoke all on tables from %I', visitor);
    execute format('alter default privileges in schema public revoke all on sequences from %I', visitor);
  end loop;
end $$;
