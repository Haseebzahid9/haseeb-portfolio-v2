# Release checklist and deployment

Prepared 9 December 2026. Nothing has been deployed. Status is from the local build and local Supabase.

## 1. Checklist

| Item | Status |
|---|---|
| Full test suite and build | Pass: lint, typecheck, vibe-check, 253 unit and integration tests, 95 browser tests, production build (see FINAL_QA_REPORT.md) |
| No `[TBD]` on public pages | Pass on all public routes checked |
| Four featured projects with real media | Pass: EYEON, Recruitment Management System, NexAppra Software House website, CPU Scheduling Simulator. 20 published projects, all with a cover |
| Owner-reviewed content | OPEN. Still marked needs_review: 20 of 21 projects, 1 of 2 experience, 1 of 1 education, 4 of 5 certificates, 61 of 61 technologies. Review in the admin Review page and clear the flag |
| CV | Present as the current resume. Contains the owner's phone number; NFR-043 says the number should not be published. OWNER DECISION needed (replace the PDF or accept) |
| Links, email, nav, mobile menu | Pass: 27 internal links, 0 dead. Footer email is haseebzahid4998@gmail.com (public). External links not checked |
| Contact delivery and spam protection | OPEN. `RESEND_API_KEY`, `NOTIFY_FROM_EMAIL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` are not set. Without them messages are stored but no email is sent, and Turnstile is skipped outside production |
| Login and password change | Built and tested locally. Needs hosted Supabase email (SMTP) and the code email template from `supabase/templates/magic_link.html` applied in the hosted project |
| Admin permissions | Pass in tests: every admin route returns 401 signed out, `requireAdmin()` on pages and routes, same-origin check on changes. Two rows in admin_users: confirm both are intended |
| Migrations | 11 migrations (0000 to 0010), all applied locally. None are destructive in the sense of dropping data, but read each before running on production |
| Backup plan | Local backups in E:\haseeb-portfolio-backups (latest before-prompt19-20261209.sql). For hosted Supabase use the project's backups (Pro plan has daily backups) and take a manual dump before migrating |
| Environment variables | Present locally: site URL, Supabase URL, anon key, service role key, database URLs, IP hash salt, cron secret. Not set: Turnstile (2), Resend (2), Gemini key, GitHub token, Sentry. Set the same names in Vercel (values are never printed here) |
| Privacy and terms | Privacy matches the code on IP hashing, Do Not Track, retention. Add one sentence that hashed IPs are also used for guide and analytics rate limiting. Mentions Resend and Turnstile, which are not set up yet |
| AI guide | Hidden until `GEMINI_API_KEY` is set and the guide is switched on in admin Settings. No live answer has been tested |
| Lighthouse on the deployed site | OPEN. Local figures: home 99, case study 94 at normal CPU speed; 81 and 88 with default slowdown. Re-measure on Vercel |
| Signed-in admin pages | OPEN. Not viewed by the assistant. Owner to click through every admin page once |

## 2. Deployment steps (Vercel and hosted Supabase)

1. Create a hosted Supabase project (region near the audience). Note the project URL, anon key, service role key and the pooled and direct database URLs.
2. In the hosted project: set Auth site URL and redirect URLs to the production address, configure SMTP, and paste the email template from `supabase/templates/magic_link.html`.
3. Take a manual backup of any existing data. For a fresh project there is nothing to back up.
4. Apply migrations with `DATABASE_URL_DIRECT` pointing at the hosted database: `npm run db:migrate`. Run `npm run db:seed` only on a fresh database (facts only).
5. Create the storage buckets and policies with `npm run setup-storage` equivalent in `scripts/setup-storage.ts`, then add the first admin with `scripts/add-admin.ts`.
6. Create the Vercel project from the repository. Set every variable from `.env.example` in Production and Preview. Set `NEXT_PUBLIC_SITE_URL` to the production address. `CRON_SECRET` must be set so the two cron jobs in `vercel.json` can authenticate.
7. Deploy a preview first. Open it, check the home page, one case study, the resume, the contact form (with Resend and Turnstile keys set) and the admin login.
8. Upload the CV and project media in the hosted admin (the one-off script `upload-project-media.ts` is in `../haseeb-portfolio-archive/scripts/` if you prefer to run it against the hosted project), then clear needs_review on content you have checked.
9. Promote to production. Add the custom domain. Re-run Lighthouse on the production address.
10. Watch the first scheduled runs of `/api/v1/cron/keepalive` and `/api/v1/cron/analytics` in the Vercel logs.

## 3. Rollback steps

- Code: in Vercel, Deployments, pick the last good deployment, Promote to Production. Instant, no rebuild.
- Content: restore from the backup taken in step 3 of deployment with `psql` against the direct URL, or use the Supabase dashboard backup restore. Migrations are additive: do not edit one that has run; add a new migration to undo it.
- Environment variable mistake: correct it in Vercel and redeploy (variables apply at build and start).
- Email or Turnstile problems: remove the keys to fall back to storing messages without notification, and read messages in the admin Messages page.
- Guide problems: switch it off in admin Settings (no deployment needed).

Do not deploy, run migrations on a hosted database, or delete data without the owner's approval.