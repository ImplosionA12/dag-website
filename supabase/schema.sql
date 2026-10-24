-- DAG website schema
-- Run this in the Supabase SQL editor, then audit.sql, then seed.sql. All three are re-runnable.
--
-- Design notes:
--   * Every table is world-readable. The site has no login and the data is already public
--     on the sheet; RLS exists here to stop writes, not reads.
--   * Nothing is writable by the anon key except a poll vote and a registration. Maintainers
--     edit through Supabase Studio, which uses their own authenticated session, not the anon key.
--   * Registrations are the one table that holds personal data. They are insert-only for the
--     anon key and readable by nobody but Studio, so they never reach the site, the API or the
--     public repo's seed.sql.
--   * Enum-ish columns use CHECK constraints rather than Postgres enums: adding a value to
--     an enum needs a migration and locks, a CHECK is a one-line ALTER. The app's union
--     types are the source of truth for what these mean.

-- ─── Events ──────────────────────────────────────────────────────────────────

create table if not exists public.events (
  id            text primary key,
  event_name    text        not null,
  date          date        not null,
  description   text        not null default '',
  season        text        not null,
  status        text        not null check (status in ('open', 'closed', 'completed')),
  -- 'hackathon' and 'experience' close the gap that forced PixelHack and VR Zone to be
  -- filed as tournaments on the sheet. The app's EventType union must be widened to match
  -- before either value is used.
  event_type    text        not null check (event_type in ('tournament', 'workshop', 'screening', 'hackathon', 'experience')),
  register_url  text        not null default '',
  game_type     text        not null check (game_type in ('FF', 'BGMI', 'Valorant', 'Anime', 'Other')),
  recording_url text,
  created_at    timestamptz not null default now()
);

create index if not exists events_date_idx on public.events (date desc);

-- Optional poster or screenshot. Upload to the public 'media' bucket and paste its public URL.
-- Empty means the site draws generated cover art for the event instead.
alter table public.events add column if not exists poster_url text;

-- ─── Leaderboards ────────────────────────────────────────────────────────────

create table if not exists public.leaderboards (
  id          text primary key,
  -- Text, not a foreign key to events: the sheet has always matched standings to events by
  -- name, and the app still does. Promote this to a real reference once every row is
  -- confirmed to match an event id exactly.
  event_name  text        not null,
  season      text        not null,
  rank        integer     not null check (rank > 0),
  player_name text        not null,
  points      integer     not null,
  game_type   text        not null check (game_type in ('FF', 'BGMI', 'Valorant', 'Anime', 'Other')),
  team_name   text,
  created_at  timestamptz not null default now()
);

create index if not exists leaderboards_event_idx on public.leaderboards (lower(event_name));
create index if not exists leaderboards_season_idx on public.leaderboards (season, points desc);

-- ─── Hall of Fame ────────────────────────────────────────────────────────────

create table if not exists public.hall_of_fame (
  id          bigint generated always as identity primary key,
  category    text        not null check (category in (
                'Highest Scorer', 'Iron Player', 'Speed Demon',
                'Team of the Year', 'Rookie of the Year', 'Clip God')),
  player_name text        not null,
  season      text        not null,
  description text        not null default '',
  game_type   text        not null check (game_type in ('FF', 'BGMI', 'Valorant', 'Anime', 'Other')),
  created_at  timestamptz not null default now(),
  unique (category, season)
);

-- ─── Members ─────────────────────────────────────────────────────────────────

-- The roster used to be a hardcoded array in the repo, so every committee change was a code
-- edit and a deploy. It is club data that turns over every year; no developer should be a
-- bottleneck for it.
create table if not exists public.members (
  id           bigint generated always as identity primary key,
  name         text        not null,
  role         text        not null,
  games        text[]      not null default '{}',
  is_founder   boolean     not null default false,
  is_president boolean     not null default false,
  note         text,
  instagram    text,
  discord      text,
  -- Explicit ordering so the roster is arranged by the club, not by insertion order.
  position     integer     not null default 0,
  created_at   timestamptz not null default now(),
  unique (name),
  constraint members_games_valid check (
    games <@ array['FF', 'BGMI', 'Valorant', 'Anime', 'Other']::text[]
  )
);

create index if not exists members_position_idx on public.members (position, name);

-- Optional photo, same 'media' bucket. Empty means a generated tile in the member's game colours.
alter table public.members add column if not exists photo_url text;

-- Public bucket for posters and photos. Public means anyone can read a file by URL; only
-- maintainers signed in to Studio can upload.
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

-- ─── Contributors ────────────────────────────────────────────────────────────

-- The people who build and run this site, credited on the About page. Kept apart from
-- members because the web crew is not always on the committee, and a credit should not
-- need a committee role to exist.
create table if not exists public.contributors (
  id           bigint generated always as identity primary key,
  name         text        not null,
  -- What they did, in a few words: "Events page", "Data entry, S1 results".
  contribution text        not null,
  -- GitHub username only, not a URL.
  github       text,
  position     integer     not null default 0,
  created_at   timestamptz not null default now(),
  unique (name)
);

-- ─── Polls ───────────────────────────────────────────────────────────────────

create table if not exists public.polls (
  id          text primary key,
  type        text        not null check (type in ('event', 'general', 'animation')),
  title       text        not null,
  description text,
  season      text        not null,
  status      text        not null check (status in ('open', 'closed')),
  ends_at     date,
  form_url    text,
  created_at  timestamptz not null default now()
);

create table if not exists public.poll_options (
  id       text    not null,
  poll_id  text    not null references public.polls (id) on delete cascade,
  label    text    not null,
  position integer not null default 0,
  primary key (poll_id, id)
);

-- One row per vote rather than a counter column: a counter cannot be incremented safely
-- from the anon key without granting update on polls, and per-row votes make it possible to
-- audit or undo a brigade later.
create table if not exists public.poll_votes (
  id         bigint generated always as identity primary key,
  poll_id    text        not null references public.polls (id) on delete cascade,
  option_id  text        not null,
  -- Client-generated id kept in the browser. This deters casual double-voting; it is not
  -- an identity check, and nothing here should be treated as one.
  voter_key  text        not null,
  created_at timestamptz not null default now(),
  foreign key (poll_id, option_id) references public.poll_options (poll_id, id) on delete cascade,
  unique (poll_id, voter_key)
);

create index if not exists poll_votes_poll_idx on public.poll_votes (poll_id);

-- Tallies belong in the database, not in the app: the app would otherwise fetch every vote
-- row just to count them.
--
-- The view runs with INVOKER rights and the caller is given column-level select on
-- poll_votes. A definer view would also work, but column grants are the tighter guarantee:
-- no role can read voter_key at all, rather than relying on the view never exposing it.
-- count() is over option_id rather than id for the same reason — id is not granted.
create or replace view public.poll_results as
  select
    o.poll_id,
    o.id       as option_id,
    o.label,
    o.position,
    count(v.option_id) as votes
  from public.poll_options o
  left join public.poll_votes v
    on v.poll_id = o.poll_id and v.option_id = o.id
  group by o.poll_id, o.id, o.label, o.position;

alter view public.poll_results set (security_invoker = on);

-- ─── Row level security ──────────────────────────────────────────────────────

alter table public.events        enable row level security;
alter table public.leaderboards  enable row level security;
alter table public.hall_of_fame  enable row level security;
alter table public.polls         enable row level security;
alter table public.poll_options  enable row level security;
alter table public.poll_votes    enable row level security;
alter table public.members       enable row level security;
alter table public.contributors  enable row level security;

-- CREATE POLICY has no IF NOT EXISTS, so drop first to keep this file re-runnable.
drop policy if exists "public read events"       on public.events;
drop policy if exists "public read leaderboards" on public.leaderboards;
drop policy if exists "public read hof"          on public.hall_of_fame;
drop policy if exists "public read polls"        on public.polls;
drop policy if exists "public read poll options" on public.poll_options;
drop policy if exists "anyone may vote"          on public.poll_votes;
drop policy if exists "public read members"      on public.members;
drop policy if exists "public read contributors" on public.contributors;

-- Public read. Writes are absent by design: with RLS on and no write policy, the anon key
-- cannot insert, update or delete regardless of what the client asks for.
create policy "public read events"       on public.events       for select using (true);
create policy "public read leaderboards" on public.leaderboards for select using (true);
create policy "public read hof"          on public.hall_of_fame for select using (true);
create policy "public read polls"        on public.polls        for select using (true);
create policy "public read poll options" on public.poll_options for select using (true);
create policy "public read members"      on public.members      for select using (true);
create policy "public read contributors" on public.contributors for select using (true);

-- Votes are the single exception: anyone may cast one, and no one may change or delete one.
create policy "anyone may vote" on public.poll_votes
  for insert with check (
    exists (select 1 from public.polls p where p.id = poll_id and p.status = 'open')
  );

-- Reading votes is allowed by policy but constrained by column privilege: the tally columns
-- are readable, voter_key and created_at are not granted to anyone.
create policy "public read votes" on public.poll_votes for select using (true);

revoke select on public.poll_votes from anon, authenticated;
grant  select (poll_id, option_id) on public.poll_votes to anon, authenticated;
grant  select on public.poll_results to anon, authenticated;

-- The helper installed by the project's "Enable automatic RLS" option is exposed as an RPC
-- endpoint by default; nothing outside the database should be able to call it. Guarded so
-- this file still runs on a project created without that option.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from anon, authenticated, public';
  end if;
end $$;

-- ─── Registrations ───────────────────────────────────────────────────────────

-- Every event wants different details (a BGMI squad needs player IDs, a workshop needs a laptop
-- yes/no), so the form is data, not code. A maintainer adds a row to registration_forms and
-- rows to form_fields in Studio and the page renders it — no deploy.
--
-- Name and email are built into registrations and always asked. Everything else a form asks
-- lives in form_fields and is stored in registrations.answers, keyed by form_fields.key.
--
-- A form with event_id set belongs to that event and takes registrations only while the event is
-- 'open'. The club's own join form has event_id null and the id 'join'.
create table if not exists public.registration_forms (
  id         text        primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
  event_id   text        unique references public.events (id),
  title      text        not null,
  intro      text        not null default '',
  status     text        not null default 'open' check (status in ('open', 'closed')),
  -- Optional cap. Once this many people have registered the form refuses more.
  capacity   integer     check (capacity > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.form_fields (
  id       bigint  generated always as identity primary key,
  form_id  text    not null references public.registration_forms (id) on delete cascade,
  -- Machine name, lowercase with underscores. name and email are built in and cannot be reused.
  key      text    not null check (key ~ '^[a-z][a-z0-9_]{0,31}$' and key not in ('name', 'email')),
  label    text    not null,
  kind     text    not null default 'text'
             check (kind in ('text', 'textarea', 'number', 'tel', 'email', 'select', 'checkbox')),
  required boolean not null default true,
  -- Choices for kind = 'select'; ignored for every other kind.
  options  text[]  not null default '{}',
  help     text,
  position integer not null default 0,
  unique (form_id, key),
  constraint form_fields_select_has_options check (kind <> 'select' or cardinality(options) > 0)
);

-- No cascade from a form to its registrations: deleting a form must not silently destroy the
-- people who signed up. Close the form instead; the delete is refused while anyone is on it.
create table if not exists public.registrations (
  id         bigint      generated always as identity primary key,
  form_id    text        not null references public.registration_forms (id),
  name       text        not null check (char_length(btrim(name)) between 1 and 100),
  email      text        not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  answers    jsonb       not null default '{}'
               check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 4000),
  created_at timestamptz not null default now()
);

-- One registration per email per form, whatever the capitalisation.
create unique index if not exists registrations_one_per_email on public.registrations (form_id, lower(email));
create index if not exists registrations_form_idx on public.registrations (form_id, created_at desc);

-- The database, not the browser, decides whether a registration is acceptable: the anon key can
-- post to the table directly, so a check that lives only in the form would be a suggestion.
-- Custom error codes let the form tell the person what went wrong:
--   DG001 form is full   DG002 answers do not match the form   DG003 too many at once
create or replace function public.validate_registration() returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  f   record;
  fld record;
  v   jsonb;
  s   text;
  n   integer;
  lim integer;
begin
  -- Putting a deleted registration back (audit.undo) must not be refused by today's rules.
  if current_setting('audit.undoing', true) = 'on' then
    return new;
  end if;

  -- Locking the form row makes the capacity count below safe against simultaneous sign-ups.
  select * into f from public.registration_forms where id = new.form_id for update;
  if not found then
    raise exception 'unknown form' using errcode = 'DG002';
  end if;

  -- A floor against a script filling the free-tier database: no form takes more than a
  -- registration a second, sustained, which a real rush at a tournament does not reach.
  select count(*) into n from public.registrations
   where form_id = new.form_id and created_at > now() - interval '1 minute';
  if n >= 60 then
    raise exception 'too many registrations at once' using errcode = 'DG003';
  end if;

  if f.capacity is not null then
    select count(*) into n from public.registrations where form_id = new.form_id;
    if n >= f.capacity then
      raise exception 'form is full' using errcode = 'DG001';
    end if;
  end if;

  if exists (
    select 1 from jsonb_object_keys(new.answers) k
    where k not in (select key from public.form_fields where form_id = new.form_id)
  ) then
    raise exception 'answer for a field this form does not have' using errcode = 'DG002';
  end if;

  for fld in select * from public.form_fields where form_id = new.form_id loop
    v := new.answers -> fld.key;

    if fld.kind = 'checkbox' then
      if v is not null and jsonb_typeof(v) <> 'boolean' then
        raise exception 'invalid answer: %', fld.label using errcode = 'DG002';
      end if;
      if fld.required and v is distinct from 'true'::jsonb then
        raise exception 'required: %', fld.label using errcode = 'DG002';
      end if;
      continue;
    end if;

    if v is null or v = 'null'::jsonb or v = '""'::jsonb then
      if fld.required then
        raise exception 'required: %', fld.label using errcode = 'DG002';
      end if;
      continue;
    end if;

    if jsonb_typeof(v) <> 'string' then
      raise exception 'invalid answer: %', fld.label using errcode = 'DG002';
    end if;
    s := v #>> '{}';
    -- Held in a variable: PL/pgSQL ends an IF condition at the first THEN, so a CASE inside it
    -- would be cut in half.
    lim := case when fld.kind = 'textarea' then 1000 else 200 end;

    if char_length(s) > lim
       or (fld.kind = 'number' and s !~ '^-?[0-9]{1,12}(\.[0-9]{1,6})?$')
       or (fld.kind = 'tel'    and s !~ '^[+]?[0-9 ()-]{7,20}$')
       or (fld.kind = 'email'  and s !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
       or (fld.kind = 'select' and s <> all (fld.options))
    then
      raise exception 'invalid answer: %', fld.label using errcode = 'DG002';
    end if;
  end loop;

  return new;
end;
$fn$;

revoke execute on function public.validate_registration() from public, anon, authenticated;

drop trigger if exists validate_registration on public.registrations;
create trigger validate_registration before insert on public.registrations
  for each row execute function public.validate_registration();

alter table public.registration_forms enable row level security;
alter table public.form_fields        enable row level security;
alter table public.registrations      enable row level security;

drop policy if exists "public read forms"       on public.registration_forms;
drop policy if exists "public read form fields" on public.form_fields;
drop policy if exists "anyone may register"     on public.registrations;

create policy "public read forms"       on public.registration_forms for select using (true);
create policy "public read form fields" on public.form_fields        for select using (true);

-- Anyone may register for an open form, and for an event form only while the event is open.
-- The site shows the form only then too; this is what holds when someone posts directly.
create policy "anyone may register" on public.registrations
  for insert with check (
    exists (
      select 1
      from public.registration_forms f
      left join public.events e on e.id = f.event_id
      where f.id = form_id
        and f.status = 'open'
        and (f.event_id is null or e.status = 'open')
    )
  );

-- Insert-only. There is deliberately no select policy and no select grant: a registration holds
-- a name, an email and a phone number, and the public anon key must never be able to list them.
revoke all on public.registrations from anon, authenticated;
grant insert (form_id, name, email, answers) on public.registrations to anon;
