# Implementation Roadmap

| Field | Value |
|---|---|
| Document | IMPLEMENTATION_ROADMAP.md |
| Product | Haseeb Raza engineering portfolio |
| Version | 1.0 |
| Date | 30 November 2026 |
| Audience | Haseeb, working solo with Claude Code |
| Related | All other documents; requirement IDs from [SRS.md](./SRS.md) |

Complexity uses relative sizes: **S** (a few focused sessions), **M** (roughly a week of part-time work), **L** (two or more weeks part-time). These are planning aids, not promises; university workload will move them.

---

## 1. Order and reasoning

The brief proposed building the public frontend before the database. This roadmap moves the data layer and auth earlier, because every public page reads from the database and the admin depends on the same services. Building pages on hard-coded content first would mean rewriting their data access later.

```mermaid
flowchart TD
  P0[Phase 0<br/>Content confirmation] --> P1[Phase 1<br/>Setup + design system]
  P1 --> P2[Phase 2<br/>Data layer + auth]
  P2 --> P3[Phase 3<br/>Public site shell, home, about, work]
  P2 --> P5[Phase 5<br/>Admin dashboard]
  P3 --> P4[Phase 4<br/>Case studies]
  P4 --> P5
  P3 --> P6[Phase 6<br/>Contact, email, resume]
  P5 --> P6
  P6 --> P7[Phase 7<br/>SEO + performance]
  P7 --> P8[Phase 8<br/>QA, security, backups]
  P8 --> P9[Phase 9<br/>Launch]
  P9 --> P10[Phase 10<br/>P1 enhancements]
  P10 --> P11[Phase 11<br/>P2 optional]
```

## 2. Working method with Claude Code

- Keep these documents in `docs/product-specification/` in the repository; start each session by pointing Claude Code at the relevant section and requirement IDs.
- Create `CLAUDE.md` at the repo root with: stack, folder structure (SYSTEM_ARCHITECTURE §4.2), the design restrictions (UI_UX §16), "no emojis", "no invented content", test commands.
- Keep `docs/design-system.md` as the running record of design decisions (idea taken from Dammyjay93/interface-design) so sessions do not drift.
- Skills to use (RESEARCH_REFERENCES §4): `frontend-design` when building public UI; vercel-labs `web-design-guidelines` review at the end of Phases 3, 4, 5; `webapp-testing` for Playwright flows in Phase 8; `web-quality-audit` in Phases 7 and 8.
- One feature branch per phase task group; PR with preview deployment; merge only when CI passes.

---

## Phase 0: Content confirmation (owner task)

| | |
|---|---|
| Objective | Resolve facts so nothing is invented later |
| Tasks | Answer every CONF item in README.md; fix CV (email, typo, name); choose public name; confirm availability wording; collect for each launch project: repo URL, dates, team size, role, status, screenshots, any diagrams; decide portrait yes/no; choose domain [TBD]; write first drafts of bio and intro in your own words |
| Dependencies | None |
| Deliverables | `content/confirmation.md` with answers; assets folder; corrected CV PDF |
| Risks | RK-03 weak content, RK-15 name inconsistency |
| Definition of done | All CONF items for launch projects answered; at least 3 projects have enough material for a case study |
| Testing checkpoint | Owner reads each project's facts aloud: is every sentence true? |
| Complexity | M (writing takes longer than expected) |

## Phase 1: Project setup and design system

| | |
|---|---|
| Objective | A running app with tokens, type and primitives that make the rest consistent |
| Tasks | Create Next.js 16.x app (TypeScript strict, App Router); Tailwind v4 with `tokens.css` (UI_UX §7); `next/font` for Schibsted Grotesk and JetBrains Mono; base layout with skip link, header, footer (FR-001, FR-011, FR-012); primitives: Button, Link, SpecBlock, StatusMarker, DiagramPlate, ScreenshotMat, Field; dev-only grid overlay; ESLint, Prettier, Vitest, Playwright scaffolding; GitHub Actions CI (lint, typecheck, unit); Vercel project with preview deploys; `CLAUDE.md`; `docs/design-system.md` |
| Dependencies | Phase 0 for real copy (placeholders allowed only if visibly marked `[TBD]`) |
| Deliverables | Deployed preview showing a tokens page (`/dev/tokens`, excluded from production) |
| Risks | RK-04 generic look: decide fonts by rendering, not by name |
| Definition of done | Tokens used everywhere (no raw hex); contrast table verified in browser; focus styles visible; header/menu pass keyboard test |
| Testing checkpoint | Unit tests for primitives' accessible names; axe on `/dev/tokens` |
| Complexity | M |

## Phase 2: Data layer and authentication

| | |
|---|---|
| Objective | Schema, migrations, services and secure admin access |
| Tasks | Two Supabase projects (preview, production); Drizzle schema for P0 tables (DATABASE_SCHEMA §3); hand-written SQL for RLS deny-all, roles, triggers, deferrable constraints, `tsvector`; `src/server/env.ts` validation; DB client via transaction pooler; services with typed errors; Zod schemas in `src/lib/schemas`; seed script with verified facts only; Supabase Auth with sign-ups disabled; `admin_users`; `proxy.ts` session refresh; `requireAdmin()`; login/logout endpoints with rate limiting (FR-051–FR-057); `/admin/login` page; Origin check helper; error envelope and request IDs; migration steps in CI |
| Dependencies | Phase 1 |
| Deliverables | Migrations; seeded preview DB; working login to an empty admin shell |
| Risks | RK-06 security mistakes; RK-09 project pausing (add keep-alive cron now) |
| Definition of done | E2E-07 passes; anon key cannot read any table via PostgREST (tested); migrations apply from empty in CI |
| Testing checkpoint | Integration tests for services against local Supabase (Docker); API auth tests (401/403/origin) |
| Complexity | L |

## Phase 3: Public site: home, about, work index

| | |
|---|---|
| Objective | Public pages rendered statically from the database |
| Tasks | Home sections in order (UI_UX §8; FR-002–FR-010); hero load sequence with reduced-motion handling; About page (FR-025–FR-030); Work index with URL-synced filters and facets (FR-013, FR-014); tag-based caching (SYSTEM_ARCHITECTURE §12); 404 and error pages; responsive passes at all breakpoints |
| Dependencies | Phase 2 (services, seed data) |
| Deliverables | Preview deployment with home, about, work |
| Risks | RK-05 mobile issues; RK-04 generic look |
| Definition of done | Visual quality checklist (UI_UX §17) passes; hero first-viewport check on 360×740; E2E-03 passes |
| Testing checkpoint | `web-design-guidelines` review; axe scan; Lighthouse spot check |
| Complexity | L |

## Phase 4: Case studies

| | |
|---|---|
| Objective | Flexible, readable case-study pages |
| Tasks | Markdown pipeline with sanitisation and Shiki (FR-020, SEC-09); `media:` references (FR-022); section renderers including decisions table and "Not built yet" list (UI_UX §9.2); sidenotes (FR-021); diagram plate with HTML annotations and popovers; header block (FR-016–FR-018); related and previous/next (FR-024); in-page contents for 5+ sections; `generateStaticParams`; draft mode rendering (FR-067) |
| Dependencies | Phase 3 |
| Deliverables | One complete case study rendered from seeded draft content entered via SQL or seed (content written by Haseeb) |
| Risks | Over-building section types; keep to the list in FR-019 |
| Definition of done | XSS test payloads stripped (unit tests); long-content resilience checks; mobile diagram scrolling works |
| Testing checkpoint | Unit tests for renderer; axe on case study; screen-reader check of a diagram with annotations |
| Complexity | L |

## Phase 5: Admin dashboard

| | |
|---|---|
| Objective | Manage all content without code |
| Tasks | Admin shell with shadcn/ui restyled (UI_UX §10.1); projects list and editor tabs (FR-059–FR-071); two-step uploads with sharp processing (SYSTEM_ARCHITECTURE §8, FR-064, FR-065); annotation placement UI; sections editor with Markdown preview and reorder (keyboard alternative); publish checks and revalidation; experience, education, skill categories, skills CRUD (FR-073–FR-078); settings groups (FR-086–FR-089); resume management (FR-090–FR-092); messages inbox UI (FR-079–FR-084, data arrives in Phase 6); dashboard panels (P0 parts); unsaved-changes guard; optimistic concurrency |
| Dependencies | Phases 2 and 4 |
| Deliverables | Owner can publish a project end to end on preview |
| Risks | RK-01 scope creep in admin polish; keep the admin plain |
| Definition of done | E2E-04, E2E-05 pass; US-11 to US-16 acceptance criteria pass on preview |
| Testing checkpoint | API tests for every admin endpoint (§13.3 of SRS); upload security tests (SVG, renamed HTML, oversized) |
| Complexity | L |

## Phase 6: Contact, email and resume

| | |
|---|---|
| Objective | Reliable contact pipeline and stable resume URL |
| Tasks | Contact form UI and states (FR-031, FR-032, FR-039, FR-040); `/contact` page with privacy note (NFR-042); contact endpoint with rate limiting, honeypot, Turnstile Siteverify, storage, `after()` notification (FR-033–FR-038); Resend domain verification and React Email template; resend-notification action; `/resume` route (FR-041–FR-044); copy-email control (FR-010); retention cron (FR-085) |
| Dependencies | Phases 3 and 5 |
| Deliverables | Working contact and resume on preview |
| Risks | RK-07 spam; email deliverability on a new domain |
| Definition of done | 20 test submissions stored and notified; rate limit verified; E2E-01, E2E-02, E2E-06 pass |
| Testing checkpoint | API tests for contact (all error paths); Turnstile test keys in CI |
| Complexity | M |

## Phase 7: SEO and performance

| | |
|---|---|
| Objective | Discoverable, fast pages |
| Tasks | Metadata per page (§3 below; FR-093); sitemap and robots (FR-094); JSON-LD (FR-095); generated OG images (FR-096); canonical host redirect; image sizes and priorities; font subsetting; bundle analysis against NFR-004; security headers and CSP (NFR-034) |
| Dependencies | Phases 3–6 |
| Deliverables | Lighthouse CI configured with thresholds |
| Risks | CSP breaking Turnstile or analytics; test in preview |
| Definition of done | NFR-001, NFR-010 met on preview; Rich Results Test validates JSON-LD; OG previews correct on LinkedIn Post Inspector |
| Testing checkpoint | `web-quality-audit` skill run, findings fixed or recorded |
| Complexity | M |

## Phase 8: QA, security hardening and backups

| | |
|---|---|
| Objective | Prove the MVP works and can be recovered |
| Tasks | Complete E2E suite (SRS §13.4) on Chromium, Firefox, WebKit; mobile viewport runs; keyboard-only run; manual screen-reader passes; security checklist (SRS §13.7); dependency audit; backup GitHub Action and first restore drill; content review against PRD §17 checklist; copy review against style rules |
| Dependencies | Phase 7 |
| Deliverables | Test report; restore drill log; resolved issue list |
| Risks | Late discovery of accessibility issues; leave time |
| Definition of done | SRS §15 release acceptance items 1–5 satisfied |
| Testing checkpoint | This phase is the checkpoint |
| Complexity | M |

## Phase 9: Deployment and launch

| | |
|---|---|
| Objective | Production live on the final domain |
| Tasks | Configure domain and HTTPS; production env vars; production Supabase with migrations; create admin user and `admin_users` row; enter content in production admin; enable cron jobs; smoke tests (SRS §13.9); submit sitemap to Google Search Console and Bing Webmaster Tools; redirect or retire haseebraza.vercel.app [TBD: keep as redirect]; update LinkedIn, GitHub profile, CV with the new URL |
| Dependencies | Phase 8 |
| Deliverables | Live site |
| Risks | RK-11 deployment issues; DNS propagation |
| Definition of done | SRS §15 item 6 (owner publishes unaided on production); smoke tests pass |
| Testing checkpoint | Post-deploy smoke test; Lighthouse on production |
| Complexity | S |

## Phase 10: P1 enhancements (after launch)

Ordered by value for effort.

| Item | Requirements | Complexity |
|---|---|---|
| GitHub repository facts and "On GitHub" list | FR-045–FR-050 | M |
| Vercel Web Analytics and resume download counter | FR-097–FR-099 | S |
| Uptime monitor and Sentry error tracking | SYSTEM_ARCHITECTURE §15 | S |
| Admin TOTP | FR-058 | S |
| Activity log | FR-072 | S |
| Diagram zoom viewer | FR-023 | M |

Definition of done for each: requirements' tests pass; no regression in NFR-001/NFR-010.

## Phase 11: P2 optional

| Item | Gate before starting | Complexity |
|---|---|---|
| Portfolio assistant (FR-100–FR-110) | At least 5 published case studies; evaluation set written; monthly budget decided; provider chosen [TBD] | M |
| Work search (FR-015) | More than 10 published projects | S |
| Notes / writing | A written commitment to publish at least one note a month | M |
| Dark theme | Light theme stable for 3 months | M |

---

## 3. SEO requirements per page (Phase 7 detail)

| Page | Title | Meta description (proposed, owner to edit) | OG image | Structured data | Indexing |
|---|---|---|---|---|---|
| `/` | "Haseeb Raza, software developer" | "Computer science student at FAST-NUCES and full-stack developer based in Lahore. Case studies, experience and contact." | Default OG (name + role statement) | `Person` (name, url, sameAs GitHub/LinkedIn, alumniOf FAST-NUCES, jobTitle [NEEDS CONFIRMATION]) | index |
| `/projects` | "Work by Haseeb Raza" | "Projects and case studies: web applications, databases and AI integrations, with notes on how each was built." | Default | `ItemList` of case studies | index; filter URLs canonicalise to `/projects` |
| `/projects/[slug]` | "{SEO title or title}, case study by Haseeb Raza" (≤ 60 chars, truncated sensibly) | Project `seo_description` or summary | Uploaded OG or generated (FR-096) | `CreativeWork` or `SoftwareSourceCode` with `codeRepository`, `programmingLanguage`, `author`; `BreadcrumbList` | index when published |
| `/about` | "About Haseeb Raza" | "Background, internships at NexAppra and Amrood Labs, education at FAST-NUCES, and the tools I use." | Default or portrait-based | `ProfilePage` with `mainEntity: Person` | index |
| `/contact` | "Contact Haseeb Raza" | "Email, LinkedIn or a short message for internships, junior roles or project enquiries." | Default | none | index |
| `/resume` | n/a (redirect) | n/a | n/a | n/a | `noindex` on redirect; the PDF has a proper document title in its metadata |
| `/admin/*` | "Admin" | none | none | none | `noindex, nofollow`, disallowed in robots |

Other discoverability: canonical URLs absolute; `sitemap.xml` with `lastmod`; `robots.txt` with sitemap location; GitHub profile README and LinkedIn "Website" field link to the site; the CV PDF links to the site; consistent name across all (CONF-01).

## 4. Testing checkpoints summary

| After phase | Must pass |
|---|---|
| 1 | Lint, typecheck, primitive unit tests, axe on tokens page |
| 2 | Service integration tests, auth API tests, RLS check |
| 3 | E2E-03, axe on public pages, guidelines review |
| 4 | Renderer XSS tests, case-study axe |
| 5 | Admin API tests, upload security tests, E2E-04/05 |
| 6 | Contact API tests, E2E-01/02/06 |
| 7 | Lighthouse thresholds, JSON-LD validation |
| 8 | Full E2E matrix, security checklist, restore drill |
| 9 | Production smoke tests |
