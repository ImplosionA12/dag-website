# Supabase connection setup

The application uses `@supabase/supabase-js` and reads these exact environment-variable
names in `src/lib/supabase.ts`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
NEXT_PUBLIC_SUPABASE_FEEDS=events,leaderboards,hall_of_fame,polls
```

## Local development

1. In Supabase, open **Project Settings → API**.
2. Copy the Project URL and the public `anon` key (or supported publishable key).
   Do not use the `service_role` secret in a `NEXT_PUBLIC_*` variable.
3. Create `.env.local` in the project root (next to `package.json`) and paste the
   three variables above, replacing the placeholders.
4. Restart `npm run dev` after changing environment variables.

`.env.local` is intentionally gitignored. Never commit it.

## Vercel deployment

Add the same three variables in **Vercel → Project → Settings → Environment Variables**.
Apply them to the environments you use (Production, Preview, Development), then redeploy.
These variables are `NEXT_PUBLIC_*`, so Next.js bakes them into the client/server build;
changing them without a new deployment is not enough.

## Feed switch

`NEXT_PUBLIC_SUPABASE_FEEDS` is a comma-separated list. The four supported feed names are:

- `events`
- `leaderboards`
- `hall_of_fame`
- `polls`

If the variable is missing or empty, those feeds do not switch to Supabase. They use the
legacy Sheets/mock-data paths instead. The `members`, `contributors`, and registration-form
queries are Supabase-only and use the same URL/key credentials.

## Database setup and verification

Run the repository's `supabase/schema.sql` in the Supabase SQL Editor, followed by
`supabase/audit.sql` and `supabase/seed.sql` when appropriate. The repository schema creates
the `poll_results` view used by the application; creating only the listed base tables is
not sufficient for poll results.

Then verify in Supabase SQL Editor:

```sql
select count(*) from public.events;
select count(*) from public.leaderboards;
select count(*) from public.hall_of_fame;
select count(*) from public.polls;
select count(*) from public.members;
select count(*) from public.contributors;
select * from public.poll_results limit 5;
```

The public read policies and grants in `supabase/schema.sql` are required for the anon key
to read the public feeds. Do not solve permission errors by exposing the service-role key.

## Important schema note

The supplied schema summary represents `poll_votes` foreign keys in a way that appears to
split the composite relationship. The repository's `supabase/schema.sql` correctly defines
`foreign key (poll_id, option_id) references public.poll_options (poll_id, id)`. Keep that
composite foreign key: `poll_options.id` is not independently unique (its primary key is
`(poll_id, id)`).

If a feed still fails after setup, inspect the server logs and the failing API response.
Typical Supabase errors identify a missing relation/column, denied table permission, or
invalid API key. Do not paste private keys into chat.
