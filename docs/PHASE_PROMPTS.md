# Claude Code prompts, phase by phase

Paste one prompt at a time. Wait until the phase is done, tested and committed before the next one. Press Shift+Tab to enter plan mode before pasting a phase prompt, read the plan, then approve. Run /clear between phases.

---

## Prompt 0: Check the setup (read-only)

```
Read CLAUDE.md and every file in docs/product-specification/ and content/confirmation.md.
Also list the skills available in .claude/skills.

Do not write any code yet. Reply with:
1. A 10-line summary of what we are building and the MVP scope.
2. The selected design direction and the colour palette with its token values (UI_UX §7.1).
3. Any contradictions or missing information you find in the docs.
4. The facts still missing from content/confirmation.md that will block later phases.
5. Confirmation that Node, npm and git are installed (run node -v, npm -v, git --version).
```

## Phase 1: Setup and design system

```
Read CLAUDE.md, docs/product-specification/IMPLEMENTATION_ROADMAP.md (Phase 1),
SYSTEM_ARCHITECTURE.md §2 and §4.2, and UI_UX_SPECIFICATION.md §6 and §7.

Set up the project for Phase 1 only:
1. Next.js 16.x App Router app in this folder, TypeScript strict, ESLint, Prettier. Make sure .env* is git-ignored.
2. Tailwind v4 with every token from UI_UX §7 as CSS variables in src/styles/tokens.css.
3. Schibsted Grotesk and JetBrains Mono via next/font.
4. Public layout with skip link, header (FR-001, FR-012) and footer (FR-011), using [TBD] text where content is missing.
5. Primitives: Button, TextLink, SpecBlock, StatusMarker, DiagramPlate, ScreenshotMat, Field.
6. A dev-only /dev/tokens page that shows all tokens and primitives, excluded from production.
7. Vitest and Playwright scaffolding, npm scripts from CLAUDE.md, GitHub Actions CI running lint, typecheck and unit tests.

Use the frontend-design skill. Do not build any page content beyond this. Show me the plan first.
```

## Phase 2: Database and authentication

```
Read DATABASE_SCHEMA.md fully, SYSTEM_ARCHITECTURE.md §6, §7, §13, SRS.md FR-051 to FR-057 and §9.

Implement Phase 2 of the roadmap:
1. Drizzle schema for all P0 tables, plus hand-written SQL migrations for RLS deny-all,
   triggers, deferrable constraints and the messages tsvector. Note: the partial unique index on
   projects.featured_order cannot be deferred; make the featured reorder service clear or offset
   positions inside one transaction.
2. src/server/env.ts validating environment variables with Zod. Create .env.example (no real values).
3. DB client using the pooled connection, services with typed errors, response envelope, request IDs.
4. Seed script with verified facts only from RESEARCH_REFERENCES.md §1.1 (education, two internships,
   skill categories and skills). Projects as draft shells with titles only.
5. Supabase Auth with @supabase/ssr, proxy.ts session refresh, requireAdmin(), assertSameOrigin(),
   login/logout endpoints with rate limiting, /admin/login page, empty admin shell.
   Check current Supabase docs on whether the 7-day inactivity timeout (FR-057) is available on the
   Free plan, and tell me before choosing a fallback.
6. Tests: service integration tests against local Supabase, auth API tests (401, 403, origin mismatch),
   and a test proving the anon key cannot read any table.
Show me the plan first.
```

## Phase 3: Home, about, work

```
Read UI_UX_SPECIFICATION.md §8, §9.1, §9.3, §11, §12 and SRS.md FR-001 to FR-014, FR-025 to FR-030.

Build Phase 3: the home page sections in the specified order, /about and /work with URL-synced filters,
all statically rendered from the services with tag-based caching (SYSTEM_ARCHITECTURE §12), plus 404 and error pages.
Hero load sequence only once per session and skipped with reduced motion.
When done: run the visual quality checklist (UI_UX §17) at 360, 768, 1280 px, an axe scan, E2E-03,
and the web-design-guidelines review. Report results. Show me the plan first.
```

## Phase 4: Case studies

```
Read SRS.md FR-016 to FR-024, UI_UX_SPECIFICATION.md §7.11, §7.12, §9.2, and SEC-09.

Build /work/[slug]: header block, Markdown pipeline with sanitisation and Shiki, media: references,
section renderers (decisions table, "Not built yet" list), sidenotes, diagram plate with HTML annotations,
related and previous/next, draft-mode support. Add unit tests with XSS payloads and long-content cases.
Show me the plan first.
```

## Phase 5: Admin dashboard

```
Read SRS.md FR-059 to FR-092, UI_UX_SPECIFICATION.md §10, API_SPECIFICATION.md §7, SYSTEM_ARCHITECTURE.md §8.

Build the admin in this order, committing after each:
a) shell and dashboard, b) projects list and Details tab, c) two-step uploads with sharp and the Media tab
including annotation placement, d) Sections tab with Markdown preview and reorder (keyboard alternative),
e) publish checks, preview and revalidation, f) experience, education, skills, g) settings and resumes,
h) messages UI.
Every endpoint gets API tests for success, 401, 403, origin mismatch, 422 and 409 where relevant.
Start with a plan for (a) and (b) only.
```

## Phase 6: Contact, email, resume

```
Read SRS.md FR-031 to FR-044 and FR-085, API_SPECIFICATION.md §6.7 and §6.11, UI_UX_SPECIFICATION.md §9.4.

Build the contact form and /contact page with privacy note, the contact endpoint
(rate limit, honeypot, Zod, Turnstile Siteverify, insert, Resend notification after response),
the resend-notification admin action, the /resume redirect, copy-email control and the retention cron.
Use Turnstile test keys in tests. Run E2E-01, E2E-02, E2E-06. Show me the plan first.
```

## Phase 7: SEO and performance

```
Read SRS.md FR-093 to FR-096, NFR-001 to NFR-012, NFR-034, and IMPLEMENTATION_ROADMAP.md §3.

Add metadata for every page as in ROADMAP §3, sitemap, robots, JSON-LD, generated OG images,
security headers and CSP with nonces, image and font optimisation. Set up Lighthouse CI with the
NFR-001 and NFR-010 thresholds. Run the web-quality-audit skill and fix or list findings.
```

## Phase 8: QA, security, backups

```
Read SRS.md §13 and §15, SYSTEM_ARCHITECTURE.md §14.

Complete the E2E suite E2E-01 to E2E-09 on Chromium, Firefox and WebKit using the webapp-testing skill,
run the security checklist in SRS §13.7 and report each item, add the daily backup GitHub Action
(pg_dump, encrypted with age), and write docs/restore.md with restore steps. List anything that fails.
```

## Phase 9: Launch

```
Read IMPLEMENTATION_ROADMAP.md Phase 9 and SRS.md §13.9.

Give me a launch checklist for production: Vercel env vars, production Supabase migrations,
creating my admin user and admin_users row, cron jobs, domain, smoke tests, Search Console.
Do the parts you can do from here, and tell me exactly which steps I must do in a browser.
```

---

## Useful prompts at any time

- Fix a bug: `This happens: <paste error or describe>. Find the cause, explain it, fix it, add a test that would have caught it.`
- Review before merge: `Review the changes on this branch against CLAUDE.md rules, UI_UX §16 and the requirement IDs in the commit messages. List problems; don't fix yet.`
- Design check: `Take the page at /work at 360 and 1280 px and check it against UI_UX_SPECIFICATION.md §17. List every failure.`
- Commit: `Commit these changes with a conventional message that references the requirement IDs.`
