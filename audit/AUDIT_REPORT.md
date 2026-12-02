# Audit report: Phases 1, 2 and 3

Date: 2026-12-02. Scope: read-only audit. No source code was changed. Files written: this report, screenshots and raw outputs under `audit/`.

## 1. Headline

- Phase 1 (design system) is built and mostly sound, but the colour tokens do not match the specified Harbour blue palette (A2).
- Phase 2 (data and auth) is built, but has real gaps: session cookies are not HttpOnly, 7 server files lack `server-only`, and the anon-key RLS proof could not be run here.
- Phase 3 (public pages) is not built. Only a placeholder home page exists. `/work`, `/about`, `/contact`, `/resume` all return 404, and the header and footer link to them.
- Phase 0 is not done. `content/confirmation.md` has every answer still `[ANSWER]`, so Phase 3 has no approved copy to use.
- `npm run test` fails in all 6 suites with a Vitest setup error, so the 16 unit tests and the integration tests do not run at all on this machine.

## 2. Command results

| Command | Result | Evidence |
|---|---|---|
| `npm run lint` | PASS, no output | `audit/raw/_lint.txt` |
| `npm run typecheck` | PASS | `audit/raw/_typecheck.txt` |
| `npm run test` | FAIL. 6 of 6 suites, 0 tests run | `audit/raw/_test.txt` |
| `npm run build` | PASS. Warns that all 7 env vars are missing, by design locally | `audit/raw/_build.txt` |
| `npm run test:e2e` (Chromium) | 17 passed, 1 failed | `audit/raw/_e2e.txt` |
| `npm audit --audit-level=high` | PASS for the high threshold. 4 moderate findings (esbuild via drizzle-kit, dev tooling only) | terminal output |

Detail on the failures:

- Test failure: every suite stops at [tests/setup.ts:5](../tests/setup.ts#L5) with "Vitest failed to find the current suite" (Vitest 5.1.2, Node 24.15, Windows). Reproduced with the single file and with `--configLoader runner`. It may be specific to this machine, but CI uses Node 24 and runs the same `npm run test`, so CI could fail too. Root cause not confirmed, since no code may change in this step.
- E2E failure: [tests/e2e/admin.spec.ts:77](../tests/e2e/admin.spec.ts#L77) uses `getByRole("alert")`, which matches two elements: the real error and Next's `__next-route-announcer__`. This is a test bug (strict-mode violation), not an app bug. The mobile project was not run.
- Not run: the Docker-based `test:supabase` and `test:e2e:supabase`. The Docker daemon is not running.

## 3. Summary table

| Area | PASS | FAIL | NOT DONE |
|---|---|---|---|
| A. Phase 1 setup and design system (7) | 4 | 3 | 0 |
| B. Phase 2 database and auth (7) | 2 | 4 | 1 |
| C. Phase 3 public pages (10) | 2 | 2 | 6 |
| D. Forbidden items (UI_UX section 16) (11 checks) | 10 | 1 | 0 |
| E. Content honesty | see section 8 | | |

D passes are weak evidence. Most checks pass because the content they would catch does not exist yet.

## 4. A. Phase 1, setup and design system

| # | Item | Result | Evidence |
|---|---|---|---|
| A1 | Next.js 16.x, TypeScript strict, App Router | PASS | `next` 16.4.6 in [package.json](../package.json); `"strict": true` in [tsconfig.json:7](../tsconfig.json#L7); `src/app` |
| A2 | All UI_UX 7.1 tokens exist with exact hex values | FAIL | See table below. 1 of 15 matches |
| A3 | No raw hex or arbitrary Tailwind values in `src/components` or `src/app` | FAIL (minor) | No raw hex anywhere outside `tokens.css`. Arbitrary values: [Button.tsx:32](../src/components/public/Button.tsx#L32) `scale-[0.98]`, [DiagramPlate.tsx:31](../src/components/public/DiagramPlate.tsx#L31) `border-[1.5px]`, [SpecBlock.tsx:12](../src/components/public/SpecBlock.tsx#L12) `grid-cols-[max-content_1fr]`. [DiagramPlate.tsx:32](../src/components/public/DiagramPlate.tsx#L32) uses inline `%` positions, which are data-driven and acceptable. `bg-paper/92`, `ring-accent/30`, `bg-danger/90` are opacity modifiers on tokens |
| A4 | Fonts via `next/font` only; mono only in code | PASS | [layout.tsx:2-16](../src/app/layout.tsx#L2); `--font-mono` used only for `code, pre` in [globals.css:65-68](../src/app/globals.css#L65). Rendered pages: mono appears only on `/dev/tokens` code blocks |
| A5 | Skip link, header, footer, mobile menu meet FR-001, FR-011, FR-012 | PASS | Skip link first in [(public)/layout.tsx](../src/app/(public)/layout.tsx); native `dialog` menu in [SiteHeader.tsx:103](../src/components/public/SiteHeader.tsx#L103). E2E passes for skip link, Escape, focus return, focus trap, close on link. Footer has all FR-011 items. Caveat: Work, About, Contact, Resume links lead to 404 pages today |
| A6 | `/dev/tokens` excluded from production builds | FAIL | Build output lists `/dev/tokens` as a static route. Only a runtime `notFound()` guard exists at [tokens/page.tsx:65-67](../src/app/(public)/dev/tokens/page.tsx#L65). It was not checked against `next start`. The roadmap says "excluded from production" |
| A7 | CI runs lint, typecheck, tests | PASS | [.github/workflows/ci.yml](../.github/workflows/ci.yml), job `checks`. But see the test failure above. CI also does not run `npm run build` or `npm audit` |

### A2 detail: colour tokens versus UI_UX 7.1

| Token | Spec | Implemented in [tokens.css](../src/styles/tokens.css) | Match |
|---|---|---|---|
| paper | #E9EFF7 | #f5f6f3 | no |
| surface | #F6F9FC | #ffffff | no |
| sunken | #DCE4EF | #ebede9 | no |
| ink | #1B2B4B | #1a1d23 | no |
| ink-2 | #46597A | #454b55 | no |
| ink-3 | #56677F | #646a74 | no |
| rule | #C6D2E2 | #d6d9d4 | no |
| control | #72829C | #80857e | no |
| accent | #1F6F8B (teal) | #2741b8 (royal blue) | no |
| accent-strong | #165A72 | #1d3291 | no |
| accent-wash | #D3E6EE | #e6eaf8 | no |
| note | #8A4B00 | #8c5300 | no |
| success | #1D6A43 | #1e6b45 | no |
| danger | #A8261D | #b3261e | no |
| on-accent | #FFFFFF | #ffffff | yes |

- `shadow-float` also differs: spec `rgba(27,43,75,.08/.12)`, implemented `rgb(26 29 35 / 0.08/0.1)`.
- The spec says pure white is never used and `surface` is the lightest colour. The implemented `surface` is `#ffffff`.
- The implemented palette is accessible by my calculation: ink-3 on sunken is 4.62:1, control on paper is 3.47:1, accent on sunken is 7.03:1. It is a different design, not a broken one.
- [docs/design-system.md](../docs/design-system.md) says the tokens follow the spec and records no palette decision. Per CLAUDE.md, a disagreement should have stopped work for a question. This needs an owner decision: keep the implemented palette and amend the spec, or restore the Harbour blue values.

## 5. B. Phase 2, database and auth

| # | Item | Result | Evidence |
|---|---|---|---|
| B1 | Schema matches every P0 table, column, constraint, index | PASS with differences | All 16 P0 tables, enums, CHECKs, indexes, deferrable constraints, `updated_at` triggers and the generated `search_tsv` are in [0000_init.sql](../drizzle/0000_init.sql) and [0001_hardening.sql](../drizzle/0001_hardening.sql). Differences below |
| B2 | RLS on every table, no anon or authenticated policies; anon key cannot read any table | NOT DONE (proof not run) | Static review: [0001_hardening.sql:49-69](../drizzle/0001_hardening.sql#L49) and [0002_harden_function.sql](../drizzle/0002_harden_function.sql) enable RLS on every public table, create a policy for `portfolio_app` only, and revoke anon and authenticated. A live PostgREST test exists in [tests/supabase/rls.test.ts](../tests/supabase/rls.test.ts) covering all 16 tables, but the Docker daemon is down so it was not executed. The claim is plausible but unproven in this audit |
| B3 | `env.ts` validates all variables; `.env.local` ignored; no committed secrets | PASS | [env-schema.ts](../src/server/env-schema.ts) validates 7 variables. `.env*` ignored except `.env.example` ([.gitignore](../.gitignore)); `.env.local` does not exist here. Pattern scan of the working tree and all git history found no keys. Only `.env.example` was ever committed. Minor: `DATABASE_URL_DIRECT` appears in `.env.example` and CI but is not validated |
| B4 | Every file in `src/server` starts with `import 'server-only'` | FAIL | Missing in 7 files: `db/schema.ts`, `db/seed-data.ts`, `env-schema.ts`, `errors.ts`, `http/cron.ts`, `http/ip.ts`, `http/origin.ts`. `env-schema.ts` is deliberate (the build script loads it); the others are not documented exceptions |
| B5 | Every admin page, layout and `/api/v1/admin` route calls `requireAdmin()`; every mutation calls `assertSameOrigin()` | FAIL (partial) | Route table below |
| B6 | Login: generic error, 5 failures per 15 min, signup disabled, cookies HttpOnly/Secure/SameSite=Lax | FAIL | Details below |
| B7 | Seed contains only verified facts | FAIL (minor) | List below |

### B1 differences

- No CHECK that URL columns are https (`repo_url`, `demo_url`, `skills.url`, `organisation_url`, `institution_url`). The spec lists "https URL". Zod may cover this later, but no admin input schemas exist yet.
- No CHECK for the `github_repo` `owner/name` pattern.
- No `portfolio_migrator` role (DATABASE_SCHEMA section 8). Only `portfolio_app` is created.
- P1 and P2 tables are absent, which is correct for scope.
- `admin_users` FK to `auth.users` is applied only when the `auth` schema exists. That is intentional for the in-process test database.

### B5 route table

| Route or page | requireAdmin | assertSameOrigin | Verdict |
|---|---|---|---|
| `POST /api/v1/admin/auth/login` | n/a, this is the login | yes | OK by design |
| `POST /api/v1/admin/auth/logout` | no. Calls `getUser()` and throws `AuthError` | yes | Not `requireAdmin()`; functionally an auth check |
| `GET /api/v1/admin/auth/session` | yes | n/a, GET | OK |
| `GET /api/v1/cron/keepalive` | n/a, bearer secret with constant-time compare | n/a | OK |
| `GET /admin/forbidden` | no, it signs out and redirects | n/a | OK by design |
| `/admin/login` page | no, public by design | n/a | OK |
| `/admin` layout `(dashboard)` | yes, `requireAdminPage()` | n/a | OK |
| `/admin` page ([page.tsx](../src/app/admin/(dashboard)/page.tsx)) | relies on the layout only | n/a | CLAUDE.md rule 5 says each page calls it. Matters more once Phase 5 adds pages that read data |

`proxy.ts` is only a convenience layer and is not relied on, which is correct.

### B6 detail

- Generic error: PASS. `InvalidCredentialsError` returns "Email or password is incorrect" ([errors.ts:34](../src/server/errors.ts#L34)). Minor leak: a valid password on a non-allow-listed account returns a distinct 403 "This account does not have access."
- Rate limit: PASS. [login/route.ts:15-16](../src/app/api/v1/admin/auth/login/route.ts#L15) sets 5 per IP per 15 minutes and 20 per account per day, checked before Supabase is called, failures recorded after.
- Signup disabled: PASS locally only. `enable_signup: false` in [supabase/config.jsonc:210](../supabase/config.jsonc#L210). The hosted project setting cannot be verified from the repo (SEC-03).
- Cookies: FAIL.
  - [supabase.ts](../src/server/auth/supabase.ts) passes through the options that `@supabase/ssr` supplies and overrides nothing.
  - The library's defaults in `node_modules/@supabase/ssr/dist/main/utils/constants.js` are `httpOnly: false` and `sameSite: "lax"`, with no `secure`.
  - So the cookies are very likely not HttpOnly, and Secure is not forced. The code comment saying they are HttpOnly and Secure is wrong, and SEC-04 is not met.
  - Confirmed from the library source, not from a live response. No Supabase instance was available.

### B7 seeded strings not found in RESEARCH_REFERENCES 1.1 or confirmation.md

- Skill category names "Languages", "Frontend", "Backend", "AI and data", "Tools". The skills themselves are all in the CV. The seed file itself marks the categories as needing confirmation.
- `isExpected: true` on education. The CV gives 2023 to 2027 but does not say "expected".
- Spelling "FAST-NUCES". The CV and RESEARCH_REFERENCES write "FAST NUCES". You asked for "FAST-NUCES", but CONF-01 and the other identity answers are still open.
- Project slugs are derived from titles. Titles come from the CV. CONF-07 (is "AI GitHub Project Reviewer" the right project?) is unanswered.
- Experience descriptions repeat the CV text closely. No other invented facts were found.
- No `site_settings` rows are seeded at all (identity, availability, contact, currently). Phase 3 needs them.

## 6. C. Phase 3, public pages

Phase 3 is not built. [src/app/(public)/page.tsx](../src/app/(public)/page.tsx) is a placeholder that renders "[TBD] Home page" and "built in Phase 3". No public page or component reads the database or any service.

| # | Item | Result | Evidence |
|---|---|---|---|
| C1 | Home sections in order, data from the database only | NOT DONE | Placeholder only. Name and links come from [site.ts](../src/lib/site.ts), a temporary constants file |
| C2 | FR-002 hero visible at 360x740 | FAIL | [audit/hero-360.png](hero-360.png) shows only an h1 "[TBD] Home page" and filler text. No role statement, status line, "View work" or "Contact" buttons. Measured: 0 links or buttons in `main` |
| C3 | Institution shown as "FAST-NUCES" with no campus; Lahore only as location | NOT DONE | No public page shows an institution. Only the meta description: "Computer science student at FAST-NUCES in Lahore." (no campus, correct) |
| C4 | Email haseebzahid4998@gmail.com; no CGPA; no phone | NOT DONE | No email on any page, since CONF-02 is open. No CGPA or phone found anywhere in `src`, `content` or tests. The malformed CV email appears only in `confirmation.md`, as the question |
| C5 | `/work` filters, URL sync, empty state, count announced | NOT DONE | `/work` returns 404 |
| C6 | `/about` meets FR-025 to FR-030 | NOT DONE | `/about` returns 404. No skill bars exist because nothing exists |
| C7 | Hero animation once per session, none with reduced motion | NOT DONE | No hero animation exists. `document.getAnimations()` is 0 in both modes. The CSS reduced-motion rule in [globals.css:78](../src/app/globals.css#L78) is in place |
| C8 | Screenshots of `/`, `/work`, `/about` at 360, 768, 1280 | PASS (task done, but the pages are missing) | `audit/home-*.png`, `work-*.png`, `about-*.png`, plus `full-*` versions. `/work` and `/about` are the stock Next 404 page |
| C9 | axe on `/`, `/work`, `/about`, `/admin/login` | PASS for what exists | No violations of any impact on `/`, `/admin/login`, `/dev/tokens`, or the 404 pages that `/work` and `/about` currently return. E2E also passes axe on `/` and `/dev/tokens` |
| C10 | UI_UX 17 checklist and web-design-guidelines review | FAIL | Checklist below and review in section 7 |

### UI_UX 17 checklist

Most items cannot be judged until pages exist.

| Item | Status |
|---|---|
| No horizontal scroll | Pass at 360, 768, 1280 on `/`, `/dev/tokens`, `/admin/login`. Other widths not checked |
| Grid alignment (`?grid=1`) | Overlay exists in dev. No real content to align |
| Only tokens used | Pass for hex. See A3 for arbitrary values |
| Section spacing uses only space-8/9/10 | Not testable |
| One h1 | Pass on existing pages |
| No section 16 items | Pass, see D |
| Alt text | No images exist yet |
| Focus visible | Pass in e2e for the shell |
| Reduced motion | Nothing animated to test. The reduced-motion CSS rule exists |
| Hero first viewport at 360x740 | FAIL |
| Long-content resilience | Not testable |
| Copy read aloud | Fail: the placeholder says "Phase 3" and "/dev/tokens" to every public visitor |
| Squint test, remove-one-thing | Not testable |
| `web-design-guidelines` with no MUST violations | See section 7 |

Other Phase 3 tasks from the roadmap that are missing:

- Custom 404 and error pages (UI_UX 9.5). There is no `not-found.tsx` or `error.tsx`, so visitors see Next's default 404.
- Tag-based caching for public data.
- The `/work`, `/about`, `/contact` and `/resume` routes that the header and footer already link to.

## 7. `web-design-guidelines` review (bundled rules)

Files: `src/app`, `src/components`, `src/styles`.

**src/components/public/Button.tsx**
- Line 31: transitions `background-color`, `border-color` and `color`. The guideline allows `transform` and `opacity` only, and CLAUDE.md rule 10 says the same.
- Line 32: `active:scale-[0.98]` is an arbitrary value. No `touch-action: manipulation`.

**src/components/public/Field.tsx**
- Line 17: transitions `border-color` and `box-shadow`, the same rule-10 issue. The focus ring `ring-accent/30` is a translucent shadow.
- Email input has no `spellCheck={false}`.

**src/components/public/SiteHeader.tsx**
- Line 58: `bg-paper/92` makes the header translucent over content. UI_UX 7.1 says no transparency effects over content.
- Lines 125 and 135-141: menu links use `<a>` rather than `<Link>` (full page loads).
- The dialog has no `overscroll-behavior: contain`.
- The header hides on scroll and could cover a focused element. The code guards for focus inside the header, but not for anchor targets (`scroll-padding-top` is set, which helps).

**src/app/layout.tsx**
- No `<meta name="theme-color">`.
- Metadata is fine and zoom is not disabled.

**src/components/admin/LoginForm.tsx**
- The inner `const next` in `onSubmit` shadows the `next` prop. Lint passes, but it is confusing.
- Labels, `autocomplete`, inline errors, focus on first error and "Signing in…" are all good.

**src/app/(public)/page.tsx**
- User-visible text is development scaffolding ("Phase 3", "/dev/tokens").

**src/styles/tokens.css**, **src/components/public/SiteFooter.tsx**, **src/app/admin/**
- ✓ pass (apart from the palette deviation in A2).

## 8. D. Forbidden items (UI_UX 16)

Searched `src`, `tests`, `scripts`, `content` and the rendered DOM at 360 px of `/`, `/dev/tokens`, `/admin/login`.

| Item | Result | Notes |
|---|---|---|
| Emojis | PASS | No hits |
| Middle dot | PASS | No hits |
| Arrows appended to link text | PASS | No hits. External links use a Lucide icon |
| Gradients | PASS | None in source or computed styles |
| Box-shadow outside popovers | PASS | One hit: the `shadow-float` swatch on `/dev/tokens`, which demonstrates the popover token |
| `text-transform: uppercase` | PASS | None. The only `uppercase` hit is `toUpperCase()` in [origin.ts](../src/server/http/origin.ts) |
| `transition: all` | PASS | None. All transitions list properties |
| Skill bars or percentages | PASS | Nothing exists |
| Fake terminals | PASS | Nothing exists |
| Generic phrases (passionate, innovative, cutting-edge, crafting) | PASS | No hits |
| Transitions limited to transform and opacity (CLAUDE.md rule 10) | FAIL (minor) | See Button.tsx and Field.tsx above, plus `.text-link` colour transition in [globals.css:96](../src/app/globals.css#L96) |

## 9. E. Content honesty

Every sentence a public visitor can currently see, and its support:

| Text | Where | Supported by confirmation.md | Supported by RESEARCH_REFERENCES 1.1 |
|---|---|---|---|
| "Haseeb Raza" (name) | header, footer, title | No: CONF-01 is `[ANSWER]` | Yes, CV |
| "Computer science student in Lahore" | footer | No | Yes: BS CS, Lahore |
| "Computer science student at FAST-NUCES in Lahore." | meta description | No | Yes (CV spells it "FAST NUCES") |
| GitHub link `github.com/Haseebzahid9` | header, footer | No | Yes (section 1.2) |
| LinkedIn link `linkedin.com/in/haseebraza4998` | header, footer | No | Yes (section 1) |
| "[TBD] Home page" | home h1 | n/a, visibly marked | n/a |
| "Hero, selected work, introduction, currently exploring, experience summary and contact are built in Phase 3. Open /dev/tokens in development to see the design system." | home | n/a, scaffolding, not a claim about Haseeb | n/a |
| "I build web applications from the database up." | `/dev/tokens` only, dev route | No: CONF-06 is unanswered | Spec suggestion only |

- No invented facts, metrics, testimonials or dates are shown.
- Nothing is supported by `confirmation.md`, because it has no answers. Every public identity fact rests on the CV and GitHub notes only.
- The nav promises pages that do not exist, which is a broken-link problem, not a false claim.

## 10. Other observations

- Untracked [product-specification/](../product-specification/) at the repo root is a stale copy of `docs/product-specification/`. It differs in 3 lines of RESEARCH_REFERENCES (phase numbers for two skills). It is a second source of truth and should go or be ignored.
- Uncommitted changes in the working tree (Phase 2 hardening: cron keep-alive, migration 0002, Supabase tests, CI changes). The git log has only 3 commits, so these are not yet committed or reviewed.
- The cron keep-alive route exists, and the roadmap asks for it in Phase 2.

## 11. Prioritised fix list

### Blockers

1. **Test suite does not run** (`npm run test` fails in every suite at `tests/setup.ts:5`). Without this, "tests pass" cannot be claimed for any phase, and CI will likely fail the same way. Diagnose the Vitest 5 setup-file problem first.
2. **Phase 0 content not provided.** All `[ANSWER]` in `content/confirmation.md`. Phase 3 cannot be written honestly without CONF-01 to CONF-06, the bio, intro and project facts.
3. **Phase 3 not built.** Home sections, `/work`, `/about`, tag caching, 404 and error pages, plus the hero 360x740 check (FR-002). Nav and footer links currently lead to 404 pages. Also `/contact` and `/resume`, which are Phase 6 routes already linked from the header.
4. **Colour tokens do not match UI_UX 7.1** (14 of 15 differ). Decide which document wins, then align one with the other. CLAUDE.md says to stop and ask when documents disagree.
5. **Session cookies are not HttpOnly** (SEC-04). Set cookie options explicitly in `supabase.ts` and `proxy.ts`, and verify against a live response. Correct the code comment.

### Important

6. Run the anon-key RLS proof ([tests/supabase/rls.test.ts](../tests/supabase/rls.test.ts)) and the Supabase e2e with Docker running. It is the Phase 2 definition of done and is currently unverified.
7. `/dev/tokens` is still in the production route table. Remove it from production builds, or confirm the 404 against `next start` and amend the roadmap wording.
8. Add `import 'server-only'` to `schema.ts`, `seed-data.ts`, `errors.ts`, `cron.ts`, `ip.ts`, `origin.ts`, or document the exceptions. `env-schema.ts` needs a documented exception.
9. Call `requireAdmin()` inside each admin page, not only the layout. Use `requireAdmin()` in the logout route for consistency.
10. Confirm that hosted Supabase has public sign-ups disabled (SEC-03). It is only set in the local config.
11. Seed `site_settings` (identity, availability, contact) once the facts are confirmed, so Phase 3 can read from the database.
12. Confirm the skill category names and `isExpected` with the owner, or mark them as visible placeholders.
13. Remove the visible "Phase 3 / /dev/tokens" scaffolding text from the public home page.
14. Fix the e2e test that matches two `role="alert"` elements ([admin.spec.ts:77](../tests/e2e/admin.spec.ts#L77)).

### Minor

15. Replace arbitrary values (`scale-[0.98]`, `border-[1.5px]`, `grid-cols-[...]`) with tokens or named utilities.
16. Limit transitions to `transform` and `opacity` where the rule is meant strictly (Button, Field, `.text-link`). Or amend the rule to allow colour transitions.
17. Remove header translucency (`bg-paper/92`). Replace the translucent focus ring `ring-accent/30`.
18. Add `theme-color` metadata, `overscroll-behavior: contain` on the menu dialog, `spellCheck={false}` on the email field, and `<Link>` for the mobile menu links.
19. Add https CHECK constraints on URL columns and a `github_repo` pattern CHECK, or document that Zod covers them. Add the `portfolio_migrator` role or amend the schema doc.
20. Validate `DATABASE_URL_DIRECT` where it is used (scripts, CI).
21. Make a non-allow-listed valid login indistinguishable from a bad password, or accept the leak since sign-ups are off.
22. Add `npm run build` and `npm audit` to CI. The 4 moderate esbuild findings come via drizzle-kit (dev tooling).
23. Delete the stale root `product-specification/` folder.
24. Rename the shadowed `next` variable in [LoginForm.tsx](../src/components/admin/LoginForm.tsx).
25. Update [docs/design-system.md](../docs/design-system.md) after the palette decision.

## 12. Evidence files

- Screenshots: `audit/hero-360.png`, `audit/home-{360,768,1280}.png`, `audit/work-{360,768,1280}.png`, `audit/about-{360,768,1280}.png`, and full-page versions with a `full-` prefix.
- Raw outputs: `audit/raw/` (lint, typecheck, test, build, e2e, dev log, per-page DOM and axe data in `_pages.json`).

## 13. Follow-up: fixes and re-run of failed checks (2026-12-02)

Owner decisions: keep the implemented palette (spec amended); build Phase 3 with visible `[TBD]` placeholders.

### Command results

| Check | Result |
|---|---|
| `npm run lint`, `npm run typecheck`, `npm run build` | Pass. `/`, `/work`, `/about`, `/contact` are prerendered; `/dev/tokens` returns 404 in production |
| `npm run test` | 112 passed (run from PowerShell; the earlier failure was lower-case drive-letter paths in Git Bash) |
| `npm run test:e2e` (Chromium and mobile) | 58 passed. One earlier run had a single 0 ms failure in the cross-origin login test; it passed alone and on the next full run |
| `npm run test:supabase` (includes the anon-key RLS proof) | 45 passed |
| `npm run test:e2e:supabase` (real sign-in, E2E-03) | 9 passed |
| `npm audit --audit-level=high` | Pass; 4 moderate findings remain (esbuild via drizzle-kit) |

### Previously failed or not done

| Item | Now |
|---|---|
| A2 colour tokens | Resolved: UI_UX 7.1 and 7.4 amended to the implemented palette |
| A6 `/dev/tokens` in production | Fixed |
| B2 anon key cannot read any table | Proven against the local Supabase stack |
| B4 `server-only` | Fixed; `env-schema.ts` is the documented exception |
| B5 `requireAdmin()` | Fixed |
| B6 session cookies | Fixed and verified by real sign-in. Hosted sign-up setting still needs the owner (SEC-03) |
| B7 seed | `isExpected` removed; skill grouping marked `[TBD]` on `/about`; verified identity and social settings added |
| New: `Date.now()` prerender error on `/admin` | Found by the real sign-in run and fixed |
| C1, C2, C5, C7, C9 | Pass |
| C3 institution | Pass: "FAST-NUCES", Lahore only as location |
| C4 email, CGPA, phone | No CGPA or phone. Email shows `[TBD]` because CONF-02 is unanswered |
| C6 `/about` | Partial: bio is plain text not Markdown (FR-025), no portrait, no colophon diagram |
| C8 screenshots | Retaken at 360, 768, 1280; three layout defects found and fixed |
| C10 checklist and guidelines review | Partial, see below |

### Still open from Phase 3

- NFR-004: `/` ships 142.6 KB gzipped JavaScript against a 120 KB limit. Not investigated.
- Lighthouse spot check not run (Lighthouse is not set up until Phase 7).
- FR-005: cover visuals are placeholders until uploads exist (Phase 5).
- `/work/[slug]` (Phase 4), the contact form (Phase 6) and resume files (Phase 6) are not built. `/resume` shows the 404 page.
- Header name and footer line still come from `src/lib/site.ts`, not from settings.
- UI_UX 17 copy, squint and remove-one-thing checks wait for real content.

### Remaining minor items

| No. | Item |
|---|---|
| 15 | Arbitrary values: `scale-[0.98]`, `border-[1.5px]`, `grid-cols-[...]` (now also in `Hero.tsx`), `max-[380px]` |
| 16 | Colour transitions in Button, Field and `.text-link` against CLAUDE.md rule 10 |
| 17 | Header translucency. UI_UX 8.1 asks for `paper` at 92% and 7.1 forbids transparency over content: needs a decision |
| 18 | No `theme-color`; menu dialog lacks `overscroll-behavior: contain`; email field lacks `spellCheck={false}`; menu links use `<a>`; no `touch-action: manipulation` |
| 19 | No https or `owner/name` CHECK constraints; no `portfolio_migrator` role |
| 20 | `DATABASE_URL_DIRECT` is not in the environment schema |
| 21 | A valid but not allow-listed login gets a distinct 403 message |
| 22 | CI does not run `npm run build` or `npm audit` |
| 23 | Stale root `product-specification/` folder, which still describes the old palette |
| 24 | Shadowed `next` variable in `LoginForm.tsx` |
| 26 | FR-057: confirm whether the 7-day inactivity timeout is available on your Supabase plan |

Item 25 (design record) is done.
