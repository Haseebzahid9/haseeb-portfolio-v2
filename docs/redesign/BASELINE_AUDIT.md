# Baseline audit (Prompt 0, 8 December 2026)

State of the site before the v4 redesign. Measured on this machine: production build (`next build` + `next start -p 3100`), local Supabase in Docker, branch `feat/phase-3-public-site` at `be76afe` plus uncommitted work (section 9). Same author built and checked, so this is not an independent review.

Screenshots: `docs/redesign/shots/baseline/` (`<page>-<width>.png`, widths 390, 768, 1440, 1920; full page, reduced motion). Raw numbers: `docs/redesign/shots/baseline-metrics.json`.

## 1. Stack

| Area | What is installed |
|---|---|
| Framework | Next.js 16.4.6 (App Router, `cacheComponents: true`, `partialPrefetching`), React 19.3.0, TypeScript strict |
| Styling | Tailwind CSS 4.3.3 via `@tailwindcss/turbopack`; tokens in `src/styles/tokens.css` |
| Icons | `@phosphor-icons/react` 2.1, `simple-icons` 16.39 (bundled subset in `src/components/ui/simple-icons.ts`, mapping in `tech-icons.ts`). No Lucide. No Devicon yet |
| Fonts | `next/font`: Schibsted Grotesk (body), a serif display face, JetBrains Mono |
| Animation | `motion` 15 (`src/components/motion/Reveal.tsx`, `timing.ts`) |
| Database / ORM | Supabase Postgres (local), Drizzle ORM 0.45 + drizzle-kit, 10 migrations `0000` to `0009` |
| Auth | Supabase Auth via `@supabase/ssr`, `admin_users` allow-list, `requireAdmin()`, `src/proxy.ts` |
| Storage | Supabase Storage (`media`, `resumes` buckets), sharp processing |
| Email | Notify service present (`services/notify.ts`); no `RESEND_API_KEY` in `.env.local` |
| Captcha | Turnstile service present; no Turnstile keys in `.env.local` |
| Analytics | First-party (`analytics_sessions/events/daily`, `/api/v1/analytics/collect`, admin Visitors) |
| AI guide | `/api/v1/assistant`, provider adapter, `GuideLauncher`/`GuidePanel`; no Gemini key in `.env.local` |
| PDF | `pdfjs-dist` 6.5 (`ResumeViewer`) |
| Tests | Vitest 5 (27 files, 229 tests), Playwright + axe (`tests/e2e`, `tests/e2e-supabase`) |

`.env.local` defines (names only): `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `DATABASE_URL_DIRECT`, `IP_HASH_SALT`, `CRON_SECRET`. Both URLs point at the local stack.

## 2. Route tree

**Public** (`src/app/(public)`): `/` (static), `/about`, `/projects`, `/projects/[slug]` (partial prerender), `@modal/(.)projects/[slug]` (intercepted project sheet), `/resume` (partial prerender), `/resume/download` (302 to signed URL), `/resume/file` (local-only fallback, 404 with a database), `/contact`, `/privacy`, `/terms`, OG images per page, `sitemap.xml`, `robots.txt`, `not-found`, `error`. `/work*` 308-redirects to `/projects*`.

**Admin** (`src/app/admin`, all dynamic): `/admin/login`, `/admin/forbidden`, `/admin` (dashboard), `activity`, `certificates`, `education`, `experience`, `guide`, `messages`, `messages/[id]`, `projects`, `projects/[id]`, `resume`, `review`, `settings`, `settings/[key]`, `skills`, `visitors`, `visitors/sessions/[id]`.

**API** (`/api/v1`): admin `[resource]` CRUD + `order`, `auth/login|logout|session`, `projects` (+ `media`, `publish`, `unpublish`, `sections`, `skills`, `video`), `resumes` (+ `make-current`), `settings/[key]`, `uploads`, `images`, `messages/[id]`, `review`, `search`, `analytics/export`; public `contact`, `assistant`, `assistant/feedback`, `analytics/collect`; cron `keepalive`, `analytics`.

**Dev only** (`page.dev.tsx`, excluded from production builds): `/dev/tokens`, `/dev/brand`, `/dev/concepts`.

## 3. Data flow

`src/server/db/schema.ts` (Drizzle; 23 tables incl. `certifications`, `analytics_*`, `admin_activity`, `assistant_messages`) to `src/server/services/public-content.ts` (queries) to `src/server/content.ts` (`'use cache'` + `cacheTag`, `cacheLife("hours")`) to server components in `src/app/(public)`. Admin writes go through route handlers to `services/admin-*.ts` and revalidate tags. When `DATABASE_URL` is missing, `content.ts` falls back to `src/server/cv-content.ts` (CV text in code).

Nothing in the root or public layouts reads headers or cookies (only `/resume` and the resume routes call `connection()`; there is no `generateStaticParams` for project slugs). This matches Addendum 03 §9.

**Database content today:**

| Table | Rows | Note |
|---|---|---|
| projects | 17 | 15 published, 2 draft (one is a test row `hhh`); **only 1 featured** (`secure-document-management-system`, order 2); `status` empty on all; all `needs_review` |
| project_media | 10 | Only 3 projects have media: recruitment (4), shopease (4), student-activity-portal (2) |
| project_sections | 24 | 1 to 3 short sections per project |
| skills / categories | 61 / 9 | |
| experience / education | 2 / 1 | |
| certifications | 5 | **One is test data** ("d", "d, 1212", credential "ddd") and shows publicly |
| resumes | 1 | current, 90 KB |
| site_settings | 9 keys | `availability, colophon, contact, footer, hero_labels, identity, privacy, social, terms`. Missing: `home_sections`, `navigation`, `currently`, `seo`, `system_messages` (defaults used; Currently section does not render) |
| messages / analytics_events / admin_users | 1 / 44 / 2 | |

## 4. Hardcoded content and duplication

Hardcoded (acceptable as fallbacks, but not editable in admin, FR-125):
- Page `metadata` titles and descriptions in each `page.tsx` (home, about, projects, contact, resume, privacy, terms) and in `src/lib/seo.ts`, `structured-data.ts`, OG image files.
- Default nav labels and home section headings in `src/lib/layout-content.ts` (used because those settings rows do not exist).
- `src/server/cv-content.ts`: full CV fallback (only used without a database).
- `src/components/ui/tech-icons.ts`: slug to icon mapping (by design).

Overlap to consolidate during the redesign:
- Three project presentations: `ProjectPlate`, `CompactPlate`, `ProjectIndex` (Addendum 03 replaces all three with featured cards + "More projects" cards).
- Three screenshot wrappers: `ScreenshotMat`, `ScrollingScreenshot`, `ScreenshotPager` (become one browser-frame component).
- `CaseStudyBody` and `SheetContent` both render case-study content; Prompt 9 requires one shared renderer. Check how much they share before changing.
- `TechMark` renders a two-letter monogram box when no icon exists (banned by Amendment 1).

## 5. Test and build results

| Check | Result |
|---|---|
| `npm run lint` | Pass (exit 0) |
| `npm run typecheck` | Pass |
| `npm run test` (Vitest) | Pass: 27 files, 229 tests, 145 s |
| `npm run vibe-check` | Exit 0, but reports **"0 findings in 0 rules"**: the rule set is empty. Caused by the uncommitted edit to `scripts/vibe-check.ts` (section 9). The check is effectively off |
| `npm run build` | Pass, 78 s; public pages static or partial prerender, admin dynamic |
| E2E (Playwright) | Not run in this audit (needs a free port 3000 and Turnstile test keys); run in Prompt 18 |
| Lighthouse | Not run; scheduled for Prompt 16 |

## 6. Navigation time (production, 1440 px, local)

| Page | Status | Cold load | Warm load (avg of 3) | TTFB |
|---|---|---|---|---|
| `/` | 200 | 786 ms | 399 ms | 127 ms |
| `/about` | 200 | 556 ms | 147 ms | 14 ms |
| `/projects` | 200 | 222 ms | 333 ms | 79 ms |
| `/projects/recruitment-management-system` | 200 | **7,450 ms** | 303 ms | 35 ms |
| `/resume` | 200 | **2,551 ms** | 513 ms | 36 ms |
| `/contact` | 200 | 731 ms | 179 ms | 44 ms |
| `/admin/login` | 200 | 798 ms | 186 ms | 28 ms |
| `/admin` (signed out) | 200, to login | 154 ms | 190 ms | 39 ms |

Header (soft) navigation: About 218 ms, Projects 338 ms, Resume 305 ms. No console errors on any page. Over 1 s: the **first** visit to a project page (slug rendered on demand, not pre-generated at build) and the **first** `/resume` visit. The PDF itself takes several seconds to draw (the viewer showed an empty placeholder after 0.7 s and 3 rendered pages after 8 s).

The admin dashboard was not measured or captured signed in: no test admin credentials are available to the script. Provide `SHOTS_ADMIN_EMAIL` / `SHOTS_ADMIN_PASSWORD` for a test admin to capture it.

## 7. Defects

### Visual (against Owner decisions + Amendment 1)
1. **Home projects are a text table** (number, title, category, tiny icons, arrow). No featured card renders: the one featured project has no media. Need 4 featured projects with real media.
2. **Two-letter boxes everywhere**: experience (NS, AL), education (FN), certificates (ED, SE, UG, D), technology chips (AE, RE, SQ...).
3. **Logo in a black circle** in header, footer and login.
4. **Serif display face** for headings; Amendment 1 requires sans.
5. **Name shown twice** in the hero (header wordmark and above the headline); headline is 3 lines and large.
6. Header is light paper, not the navy always-visible bar; active item is an underline, not the circular outline.
7. Sections are flat bands with no cards, radius or depth; technology logos monochrome grey.
8. Project screenshot has no browser frame; "Related work" fallback cover is a large empty navy panel with a small black logo.
9. Resume page: left-aligned narrow viewer with only Download and Open; no toolbar, zoom or centring.
10. Admin login: plain left-aligned form, no split layout, no photo.
11. Contact form panel uses near-white `surface`; acceptable, but form card has no radius.

### Content
1. Test certificate "d" (issuer "d, 1212", credential "ddd") is public. Test project `hhh` exists as draft.
2. Only 3 of 15 published projects have any media; none has a status; all are `needs_review`.
3. The Recruitment Management System screenshot shows the demo site's own marketing numbers ("227+ Active Jobs", "1.7M+ Happy Users"). On a portfolio this reads as a claim; consider a different screen or caption.
4. **The CV PDF contains the owner's phone number**, and `/resume` displays it inline. NFR-043 says the phone number shall not be published on the site. Owner decision needed: remove it from the PDF or accept it.
5. `confirmation.md` still has open items: availability on-site/remote and start date (CONF-04), year of study (CONF-05), CONF-07, CONF-12, and empty writing sections (bio, intro, currently, colophon).
6. "Currently building" section missing (no `currently` setting).

### Responsive
- No horizontal overflow at 390, 768, 1440, 1920 on any captured page.
- 390 px: hero portrait pushes the counts line and buttons down; project table rows become long stacked lists with stray icon rows.

### Accessibility (from screenshots and code; axe not run in this audit)
- Monogram boxes are `aria-hidden`, names are present as text: fine for screen readers but visually misleading.
- Contact and form labels present with "(required)"; focus styles not checked in this pass.

### Performance
- First-hit project render 7.5 s: pre-generate published slugs (`generateStaticParams`) or warm them.
- PDF viewer: multi-second first draw; needs a page skeleton and lazy page rendering (Prompt 12).

## 8. Missing assets

- `FINAL_GUIDE_V4.md` not in the repository root (decisions copied into `OWNER_DECISIONS_V4.md`).
- `content/assets/` holds only `Haseeb-Raza-Resume.pdf` and `portrait.jpg` (`public/portrait.webp` exists). Missing: `content/assets/projects/<slug>/` (cover, full-page screenshot, demo video, diagram) for the featured projects; `content/assets/logos/` (NexAppra, Amrood Labs, FAST-NUCES, EDUCBA, Semrush, UWorx); `logo.svg` (H mark exists only as `src/components/brand/Logo.tsx`).
- Prompt 2 names `content/assets/cv.pdf`; the file is `Haseeb-Raza-Resume.pdf`.
- No Resend, Turnstile or Gemini keys locally: contact email, captcha and the AI guide cannot be tested end to end here.

## 9. Uncommitted work found in the tree

From an earlier visual-upgrade attempt (not reviewed for keep or drop): `CLAUDE.md` (Addendum 03 authority line), `scripts/vibe-check.ts` + its test (rules now empty), `src/styles/tokens.css`, admin dashboard `layout.tsx`/`page.tsx` + new `DashboardMetric.tsx` + test, `services/admin-analytics.ts` + test. Untracked: `docs/PROMPT_PACK_V4_VISUAL_UPGRADE.md`, `docs/product-specification/SPEC_ADDENDUM_03_VISUAL_UPGRADE.md`. Lint, typecheck, unit tests and build all pass with these changes in place.

## 10. Working features that must not break

Admin auth (allow-list, `requireAdmin`, origin check, rate limits); project CRUD, publish/unpublish, sections, media and video upload with sharp; experience/education/skills/certificates CRUD with ordering; settings groups; resume versions and signed download; contact pipeline (Zod, honeypot, rate limit, Turnstile, storage, notify); intercepted project sheet with URL and Back; `/work` redirects; first-party analytics with opt-out and admin Visitors; AI guide with rate limits and log; command palette, search, review marks; OG images, sitemap, robots, JSON-LD; CSP and security headers; cache tags and revalidation.

## 11. Safe implementation order

1. Decide on the uncommitted work (section 9); restore a working vibe check aligned with Amendment 1 before any visual change (Prompt 3).
2. Clean test data (certificate "d", project `hhh`) through the admin; owner supplies project media and logos (Prompt 2).
3. Tokens, fonts, motion, card types on `/dev/design` (Prompt 3), then shared components and icons with no letter boxes (Prompt 4).
4. Navigation (5), hero and home structure (6), featured cards (7), sheet (8), projects index and case study with one shared renderer (9).
5. Content sections (10), contact/legal/footer (11), resume viewer (12).
6. Admin login (13), shell and dashboard (14), admin pages (15).
7. Responsive, accessibility, performance pass incl. `generateStaticParams` for projects (16); analytics and guide (17); QA (18); cleanup (19).
