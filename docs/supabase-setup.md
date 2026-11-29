# Supabase setup (owner steps)

These steps need your Supabase account, so they cannot be done from the repository. Do them once for the preview project, then again for production (Phase 9). Never paste keys into chat or commit them.

1. Create two projects: `portfolio-preview` and `portfolio-prod`.
2. In each project, Authentication, Providers: keep Email enabled and turn **Allow new users to sign up** off (SEC-03). Create your own user under Authentication, Users, with a long generated password (SEC-01).
3. In SQL editor, create the application role password (the migration creates the role without a login):
   `ALTER ROLE portfolio_app WITH LOGIN PASSWORD '<generate one>';`
   Run this after step 5 has created the role.
4. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Project settings, API.
   - `SUPABASE_SERVICE_ROLE_KEY` from the same page (server only).
   - `DATABASE_URL_DIRECT`: Project settings, Database, direct connection, as the `postgres` owner.
   - `DATABASE_URL`: the transaction pooler string (port 6543) with the `portfolio_app` user and its password.
   - `IP_HASH_SALT` and `CRON_SECRET`: `openssl rand -hex 32` each.
5. Apply the schema: `npm run db:migrate`
6. Load the verified facts: `npm run db:seed`
7. Allow-list yourself: copy your user id from Authentication, Users, then
   `npm run db:add-admin -- <user id> <your email>`
8. Run `npm run dev`, open http://localhost:3000/admin and sign in.

## Checks you can only do against real Supabase

- The anon key cannot read any table through the REST API: `curl "<project url>/rest/v1/projects?select=*" -H "apikey: <anon key>"` must return an empty list or a permission error, never rows. The test suite proves this for the database roles; this call proves it for your project settings.
- A second Supabase user who is not in `admin_users` signs in and is refused with 403 (E2E-07).
- Five wrong passwords from one network return 429.

## Open question

FR-057 asks for sessions to expire after 7 days of inactivity. Supabase may offer inactivity timeouts only on paid plans. Check Authentication, Sessions in your project. If it is unavailable, the fallback is the default session lifetime plus sign-out; decide before launch.
