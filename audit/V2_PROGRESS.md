# V2 progress

Source: FULL_BUILD_PROMPT.md. Design authority: docs/product-specification/SPEC_ADDENDUM_02_REDESIGN.md.
Resume with: "Resume from Task N. Read audit/V2_PROGRESS.md and FULL_BUILD_PROMPT.md first."

## Steps

- [x] STEP 0: skills installed, docs/engineering/AI_SKILLS_REGISTRY.md and CLAUDE_WORKFLOW.md written
- [x] STEP A: setup check (no code changes)

## Tasks

- [x] 1 Clean the project, screenshot loop (knip skipped by owner; stray audit files removed)
- [x] 2 Real draft content and media fields
- [x] 3 Design direction, vibe check, concepts (LOOP)
- [x] 4 H logo and brand assets
- [x] 5 Design system v2
- [x] 6 Header and footer (LOOP)
- [x] 7 Hero with technical-drawing portrait (LOOP)
- [x] 8 Project plates and project index (LOOP)
- [x] 9 Project sheet (LOOP)
- [x] 10 /projects and case-study page (LOOP)
- [x] 11 Technologies (LOOP)
- [x] 12 Experience, education, certificates, currently building (LOOP)
- [x] 13 About, contact, resume, privacy, terms (LOOP)
- [x] 14 Whole-site design pass (LOOP)
- [x] 15 Visitor analytics backend
- [x] 16 Admin Visitors dashboard
- [x] 17 AI guide backend
- [x] 18 AI guide widget (LOOP)
- [x] 19 Admin panel v2
- [ ] 20 Final QA and launch readiness (LOOP)

## Task 1 log

Done:
- scripts/shots.ts and `npm run shots -- <label>`. Captures 9 pages at 390, 834, 1440 into audit/shots/<label>/. /admin is captured signed out (login page) unless SHOTS_ADMIN_EMAIL and SHOTS_ADMIN_PASSWORD are set.
- Labels run: v1, v1-fixed. Note: the working tree already held the solid header, hidden [TBD] and hyphen changes when v1 was taken, so "v1" is not a true before picture.
- Addendum 02 section 1: solid header (done, uncommitted from before), [TBD] never rendered (done, same), devIndicators false (done), FAST-NUCES in code (done; About page description fixed). Contact form: no horizontal overflow at 1800 and 2200 px, form capped at 560 px by max-w-form.
- Tests updated: two integration tests now expect "FAST-NUCES".
- .gitignore: added audit/shots/.

Open:
- The live database still holds "FAST NUCES" in education and settings. Fixed in Task 2 with the content migration and seed, not by editing the database now.
- knip skipped by owner decision.
- Deleted with approval: audit/*.png, audit/raw/, audit/AUDIT_REPORT.md, audit/PROGRESS.md.
- /dev routes: only src/app/(public)/dev/tokens/page.dev.tsx, which next.config.ts drops in production (pageExtensions). The earlier production build listed no /dev route.
- /privacy and /terms return 404 until Task 13.
- Plates show empty media boxes and the hero headline is 4 lines at 1440 px (Tasks 7 and 8).

Checks: lint 0 errors (1 warning, Tbd.tsx unused _props), typecheck pass, npm test 139 of 139 pass.

## Task 2 log

Done:
- Migration drizzle/0005_v2_review_media_settings.sql: needs_review (default false, backfilled true for everything drafted so far) on projects, experience, education, skills, certifications, site_settings; media kinds demo_video and fullpage_screenshot (screenshot height up to 16383, the WebP limit; video up to 50 MiB); featured_order limited to 1 and 2; settings keys terms and hero_labels; FAST NUCES corrected to FAST-NUCES in stored data.
- Settings shapes: privacy now holds contactNote, bodyMd, updatedAt; terms and hero_labels added with admin form specs.
- Seed: every row it writes is flagged needs_review. > haseeb-portfolio@0.1.0 db:seed
> node --env-file-if-exists=.env.local --conditions=react-server --import tsx scripts/seed.ts --refresh-drafts
Seed complete: 9 categories, 61 skills. updates settings groups that are still flagged and never a confirmed one.
- Draft content: confirmed hero statement, hero intro, hero labels, colophon, privacy and terms drafts, 8 Other work entries (GitHub profile facts), NexAppra website as an unpublished draft. Local database migrated and seeded.
- Upload pipeline accepts tall full-page screenshots (not used as covers). Featured limit is 2 in the service, selection helper and tests.
- content/DRAFT_CONTENT_REVIEW.md written (generated from the seed content).
- Tests: 149 of 149 pass (new: media limits, setting keys, needs_review columns, seed draft rules, refresh behaviour, house-voice check on drafts).

Open:
- No images or videos exist in content/assets (only the CV), so nothing was imported through the upload pipeline.
- Currently building left empty (no source). RAG Document Assistant not created (no source).
- Secure Document Management System is still featured in the existing local database (position 2) although it has no media. Task 8 enforces that plates need media.
- The CV PDF served at /resume still contains a phone number.
- Demo video upload route and UI belong to Task 19; Task 2 only added the database kind.

## Task 3 log

Done:
- scripts/vibe-check.ts and npm run vibe-check: style rules on code, copy rules on strings and JSX text, database text, package.json. Flags --no-db, --require-db, --rule, --json. Ignore comment `vibe-ignore: <reason>`. 9 tests. CI step added in report-only mode (remove continue-on-error in Task 14).
- npm run shots extended with --pages, --widths, --viewport.
- /dev/concepts (dev only, real database content): heroes A and B, plates 1 and 2, four display fonts with a switch for the heroes and plates. Two review rounds (audit/shots/t3-r1, t3-r2). Round 2 fixes: removed the repeated title from generated covers, shorter strip cover, smaller portrait on phones.
- docs/design-direction-v2.md written.
- google-fonts skill: added the missing src/google_fonts_mcp files; registry corrected.

Recommendation: hero B, plate 1, Newsreader.

Open:
- npm run vibe-check reports 32 findings, all in v1 code (radius 14, lucide 8, shadow 4, check-icon 4, border-left 2). Tasks 5 and 6 clear them.
- Portrait is a placeholder disc (portrait.jpg missing). Covers are generated navy panels.
- Navy band tokens do not exist yet; concepts use ink as navy.

## Task 4 log (part 1: concepts, waiting for the owner's pick)

- content/assets/logo.svg does not exist, so three H monogram variants are on /dev/brand (dev only): A plain bar, B heavy strokes with a thin line, C jogged trace. Each is shown on paper and on navy at 16, 32, 56 and 128 px with the name beside it (audit/shots/t4-r1).
- Crispness at 16 px: A thins to hairlines and loses the node, C turns muddy, B stays legible. Recommendation: B.
- Not yet done (after the pick): src/components/brand/Logo.tsx, app/icon.svg, 32 px PNG favicon, app/apple-icon.png, Open Graph template, admin logo, guide launcher mark, replacing old logo uses.
- Navy tone uses a stand-in teal until Task 5 adds the navy tokens.

## Task 4 log (part 2: variant B built)

Done:
- Owner picked B. src/components/brand/Logo.tsx (variant mark or wordmark, tone default or on-navy, size), LauncherMark.tsx (56 px navy disc, no sparkle).
- Favicon set from scripts/brand-assets.ts (npm run brand-assets): src/app/icon.svg, icon.png (32), favicon.ico (replaced the old file), apple-icon.png (180, padded).
- Open Graph card carries the logo next to the name. Admin sidebar and login show the logo. Header, mobile menu and footer use the wordmark (there was no earlier logo, only the name as text).
- /dev/brand now shows the final logo at 16, 32, 56 and 128 px on paper and navy, the launcher face and the icons. Concept variants A and C removed (marks.tsx).
- Crispness checked in audit/shots/t4-r2: the 16 px mark keeps both strokes and a visible node.

Open:
- Navy-tone node uses accent-wash until Task 5 adds teal-on-navy (#6CC3DB).
- The icon PNG files are generated; rerun npm run brand-assets if the geometry changes (it exists in Logo.tsx, icon.svg via the script, and OgCard).
- The launcher is not yet wired to a button (Task 16).

## Task 4 log (part 3: logo redrawn)

- The owner rejected the square H as generic and asked for a more unique mark like a supplied picture (a forward-leaning, blade-like H). Redrawn as two tapered leaning blades with a slanted teal bar behind them (original drawing, not a copy of the picture). This departs from Addendum 02 section 3 (square ends, no rounding) on the owner's instruction; Addendum 02 should be updated to match.
- Updated Logo.tsx, the favicon script (icons regenerated) and the OG card. Screens: audit/shots/t4-r3 and t4-r4.
- 16 px: the blades keep the H shape; the bar is hard to see at that size.

## Task 5 log

Done:
- Tokens: navy band set added; radii reduced to 0 and 2 px (full only for portrait and launcher); shadow token removed; ink-3 darkened to pass on sunken. `npm run contrast` prints the pair table: 30 of 30 pass AA (navy-rule border on navy is decorative, 1.66:1).
- Fonts: Newsreader added through next/font (display), applied to public headings with .display-headings. Fluid type scale kept.
- Icons: lucide-react uninstalled and removed from 7 files; Phosphor through components/ui/Icon.tsx; TechLogo with Simple Icons registry and monogram fallback; check-icon only where it confirms the copy action (vibe-ignore with reason). ProjectExplorer selected filter shows by border, fill and weight, not a tick.
- Motion (motion library): Reveal (CSS, 12 px, 320 ms, once), TabSwitch, shared-layout helpers. Fixed a hydration mismatch found in the dev log (reduced-motion branches rendered different trees).
- Components: Skeleton, Tag, Tabs, Dialog and sheet, Lightbox, Tooltip, Section tones, Button variants primary/outline/text/danger with on-navy tone.
- /dev/tokens updated. Checks: npm run vibe-check 0 findings (was 32), lint 0 errors, typecheck pass, 158 unit tests pass, Playwright shell and public specs 40 of 40 (axe included, /dev/tokens with navy demos).
- e2e test "unconfirmed facts are visibly marked" was stale since Task 1 (placeholders are no longer shown); replaced with a test that no placeholder text appears.

Open:
- emil-design-eng and animate skills are not installed; motion rules applied by hand.
- Lightbox and Dialog have no e2e test yet; they are used first in Tasks 7 and 11.
- npm install reports audit warnings (not reviewed here).

## Task 6 log (header and footer)

Done (FR-111, FR-120, Addendum 02 sections 5.1 and 5.9):
- Header: one underline indicator moves between nav items with transform and opacity only (first placement jumps, later ones slide, none on hover). It follows the route, and on home the section in view (top, projects, about, experience, certificates, contact). Sections without a nav item (education, technologies) mark nothing. Per-link underline removed.
- Mobile menu: full-screen native dialog (focus trap and Escape from the platform), display type links, closes when the window grows past 768 px.
- Footer: on navy. Logo, name, role line, location, a Pages column, an Elsewhere column (email, GitHub, LinkedIn, Download CV with icons and text labels), then Privacy, Terms, Don't track me, How this site is built and the year. SocialLinks takes a tone prop.
- Fixed: 768 to 1023 px nav overflowed because inline-flex beat hidden; now max-lg:hidden.
- Tests: 4 new e2e tests in shell.spec.ts (indicator, no hover movement, footer, menu closes on resize). Shell and public specs pass at desktop and mobile.
- Shots: audit/shots/t6-r1 (header, footer and menu at 390, 834 and 1440).

Open:
- /privacy and /terms are 404 until Task 13. "Don't track me" points to /privacy#do-not-track; the opt-out control arrives with Tasks 13 and 15.
- Simple Icons has no LinkedIn mark, so LinkedIn uses the Phosphor brand glyph.
- The Contact section above the footer is still paper; it becomes navy in Task 12.

## Task 7 log (hero)

Done (FR-002, FR-003, Addendum 02 section 5.3):
- Owner picked hero A (as in the spec) and HR initials until a portrait exists.
- Two columns: availability, name, headline, intro, View projects, Download CV, profile links, one sentence of database counts. PortraitDrawing: ring, ticks, up to two labels from hero_labels. The v1 status block is gone.
- Button: a link with `download` renders as a plain anchor.
- Checks: lint 0 errors, typecheck pass, 158 unit tests, 70 Playwright tests, vibe-check 0 findings. Shots: audit/shots/t7-r1 (360, 834, 1280, 1440).

Open:
- tests/e2e-supabase was updated but not run.
- No portrait field or upload yet (Task 19). The FULL_BUILD_PROMPT.md named above is not in the repository.
- Counts include Other work entries (15 projects locally). The links follow the owner's order (Email first).
- Run npm test from `E:\` with a capital drive letter; a lowercase one makes every Vitest file fail to load.

## Task 8 log (plates and index)

Done (FR-004, FR-005, Addendum 02 section 5.4):
- ProjectPlate and ProjectIndex on the home page, on the surface band. A plate needs a cover image; featured projects without one are listed in the index.
- Checks: lint 0 errors, typecheck pass, 159 unit tests, 70 Playwright tests, vibe-check 0 findings. Plate layout checked at 360 and 1440 px with a temporary preview page and a stand-in image (removed).

Open:
- No project has media, so the home page currently shows the index only.
- Open project links to /projects/<slug>; the sheet is Task 9.
- Demo video playback in a plate waits for the video upload (Task 19).
- Generated covers for projects without media belong to /projects (Task 10); the index rows have no thumbnail.
- The Gemini technology mark is a four-point star, close to the banned sparkle icon (section 2, row 24). Owner to decide.

## Portrait (owner photos, after Task 9)

- Of three photos, the rooftop one is used (faces the camera, even light, plain background). Original in content/assets/portrait.jpg, head and shoulders crop in public/portrait.webp, shown in the hero circle only (section 5.3). Replaces the HR initials. Admin upload is still Task 19.

## Task 9 log (project sheet)

Done (Addendum 02 section 5.4):
- @modal slot with (.)projects/[slug]. A direct visit renders the full page. Back, Escape and Close shut the sheet; focus returns to the trigger; page scroll is locked behind it.
- Sticky bar with title, reading progress, Open full page, Close; swipe down on touch. Full-page screenshot scrolls at 40 px/s, pauses on hover, focus and touch, still with reduced motion.
- No catch-all slot: it captured /admin. The sheet mounts only on /projects/ addresses.
- Checks: lint 0 errors, typecheck, 159 unit tests, 70 Playwright tests, vibe-check 0 findings.

Open:
- The sheet slides up from the plate or row position. The media frame and title do not morph as a shared layout element (section 5.4, step 1).
- Not in the sheet yet: demo video (Task 19). Swipe down was not tested on a touch device.
- The sheet test in tests/e2e-supabase was written but not run.

## Logo change (owner decision, after Task 9)

- The owner sent the Next.js badge as a logo. It belongs to Vercel, so the owner chose its style instead: our H on a navy disc (flipped on navy bands). Applied to header, footer, admin, favicon set, sharing card and launcher face.
- Departs from Addendum 02 section 2, row 19 (round shapes) and section 3 (logo); the addendum should be updated.

## Task 10 log (/projects and case study page)

Done (FR-013, FR-014, Addendum 02 sections 5.4 and 5.5):
- /projects: search (q in the URL) beside the filters, compact plates alternating 7/5 and 5/7, generated navy cover for projects without a cover or diagram, Other work titles open the sheet. ProjectEntry replaced by CompactPlate.
- Case study: sticky contents with reading progress (from two sections up), gallery images enlarge; Escape closes only the enlarged image inside the sheet.
- Checks: lint 0 errors, typecheck, 161 unit tests, 70 Playwright tests, vibe-check 0 findings, production build.

Open:
- The gallery lightbox was not exercised: no gallery media exists. tests/e2e-supabase still not run.
- The status filter is hidden because no project has a status yet.

## Task 11 log (technologies)

Done (FR-028, FR-113, Addendum 02 section 5.6):
- Category tabs with a row per technology: mark or monogram, name, "Used in" project links, internship organisations. Home and About share it.
- Checks: lint 0 errors, typecheck, 161 unit tests, 70 Playwright tests, vibe-check 0 findings. Looked at 360 and 1280 px.

Open:
- Internship lines come from the skills linked to each experience entry.
- tests/e2e-supabase updated (tabs instead of headings), not run.

## Task 12 log (experience, education, certificates, currently building)

Done (FR-026, FR-027, FR-007, FR-114, FR-115, FR-117, Addendum 02 sections 5.7 and 5.8):
- Timeline with square nodes (filled when current), entry fade, type tag, mono dates, stack logos. Education panel with coursework tags. Two-column certificates with Verify. Currently is a dated list, default heading "Currently building".
- Checks: lint 0 errors, typecheck, 161 unit tests, 70 Playwright tests, vibe-check 0 findings (one ignore for the timeline line), production build. Looked at 360 and 1280 px.

Open:
- Monograms stand in for company, institution and issuer logos, and certificates have no View button: uploads are Task 19.
- Currently building has no items, so it does not show. No certificate has a year or verify link yet.
- A hydration warning appears now and then on the first dev load at 360 px (also seen in Task 9); not seen on the production build.
- The Contact section becomes navy in Task 13.

## Task 13 log (about, contact, resume, privacy, terms)

Done (FR-009, FR-031, FR-116, FR-119, Addendum 02 sections 5.9 and 5.10):
- /privacy and /terms from the stored Markdown with Last updated; "Don't track me" control on /privacy (localStorage analytics-opt-out). Both in the sitemap.
- Contact band on navy with the form on a surface panel. Resume loading skeleton. About placeholders removed.
- Checks: lint 0 errors, typecheck, 161 unit tests, 76 Playwright tests, vibe-check 0 findings, production build.

Open:
- Task 15 must read analytics-opt-out. The privacy draft already describes visit statistics and the guide, which do not exist until Tasks 15 to 18; publish only after they do, or trim the draft.
- Privacy and terms drafts are still needs_review.
- The CV PDF still shows a phone number.

## Task 14 log: whole-site design pass

- Section bands now alternate paper and surface on home, about and projects; section and hero spacing evened out.
- Resume pages shrink when the window narrows. The invisible text layer is clipped, so text selection may sit off position until reload.
- Privacy and terms headings no longer skip a level.
- Checks: axe and overflow sweep clean on 8 pages at 320, 390, 834 and 1440 px; lint (1 old warning), typecheck, 161 unit tests, vibe-check, build, 76 browser tests pass.
- Not done: the small label above display headings (spec 5.1) has no copy to use; no separate agent review.

## Task 15 log: visitor analytics backend

Done (Addendum 02 section 7):
- Tables analytics_sessions, analytics_events, analytics_daily (migration 0006, locked to the app role). No IP stored; daily_hash is salted with the date.
- POST /api/v1/analytics/collect: same-origin, Zod-validated batches of up to 20 events, answers 202 at once and stores after the response. Drops bots, DNT, GPC, the signed-in owner and senders over 60 batches per 10 minutes.
- Browser tracker (src/lib/analytics/client.ts, components/public/Analytics.tsx): off when the visitor chose Don't track me (localStorage analytics-opt-out), sends DNT or GPC, or is an automated browser. Choosing Don't track me also deletes the stored ids. Visitor id in localStorage, session id renewed after 30 minutes idle. No cookies. Only the path is sent, never the query or search text.
- Events wired: page_view, page_leave (time, max scroll), section_view, project_sheet_open and close (time, scroll), resume_view, resume_download, outbound_click, contact_submit, filter_use. A soft navigation into a project sheet is not a page view.
- Daily cron /api/v1/cron/analytics (00:30 UTC): totals yesterday into analytics_daily, deletes raw rows older than 13 months and expired rate-limit buckets.
- Privacy draft: "Don't track me in the footer" corrected to "below" in the draft source; the copy already in the database still says footer (edit in admin).
- Checks: browser run against local Supabase (events stored; opt-out, DNT, GPC and automated browsers send nothing), lint, typecheck, 181 unit and integration tests, vibe-check, build, 76 Playwright tests.

Open:
- demo_play has no video to hook until demo uploads exist (Task 19); assistant_open and assistant_question come with the guide (Task 18).
- In development, React runs effects twice, so sheet open and close are recorded twice there; production records them once.
- Headless browsers often drop the last page_leave on a full page load; real browsers send it with sendBeacon on pagehide.
- tests/supabase (RLS list now includes the three tables) not run against the Supabase stack.

## Task 16 log: admin Visitors dashboard

Done (Addendum 02 section 7):
- /admin/visitors: period links (7, 30, 90 days, 12 months) and a custom From/To form; live now (last 5 minutes); key figures as a table with the previous period and change; funnel landed, opened a project, viewed the CV, sent a message; visitors per day (one 2 px line, pointer and arrow-key readout, table view); top pages with average time; projects with sheet opens, average time and scroll; referrers; campaign tags; countries and cities; devices, systems, browsers; paged session list. Every block streams behind a skeleton.
- /admin/visitors/sessions/[id]: session facts and every step in order, in plain words.
- CSV export of sessions or events for the chosen period (/api/v1/admin/analytics/export), with formula-injection guard. Visitors added to the admin menu.
- Checked with a throwaway local admin and synthetic data (both deleted): no overflow at 390 and 1440, axe clean on both pages. Lint, typecheck, 195 tests, vibe-check, build, 78 Playwright tests.
- Owner note mid-task (7 Dec): black logo disc, real project pictures with arrows in the sheet, animated and distinctive admin, full audit; permission to continue without asking.

## Owner requests, 7 Dec: black logo and project pictures

- Logo disc is black with a grey edge and a near-white H everywhere (header, footer, admin, favicon set, sharing images).
- npm run project-screens (content/project-screens.json): real screenshots and repository links from the owner's public GitHub. Recruitment system (3 pages, live site), ShopEase (3 pages), student portal (1 page); links only for five more. Phone numbers and emails are blanked before capture. All flagged needs_review.
- Project sheet and project page show the screenshots one page at a time with previous and next buttons; each scrolls down slowly.
- Local database and storage only: run the script against the hosted project after deploying.
- For the owner: the repo match is by name and needs confirming; the job portal's own pages show figures and testimonials that look like sample content.
- Checks: lint, typecheck, 197 tests, vibe-check, build, 78 Playwright tests.

## Owner request, 7 Dec: admin dashboard and activity record

- Navy grouped sidebar with icons and unread count (one scrolling row on phones); entrance, bar and live-marker motion (off with reduced motion).
- Dashboard: live count, today and 7-day table, 14-day chart, visitor activity feed, funnel, latest messages, recent changes, needs-review counts; refreshes every 30 s.
- Activity record (migration 0007, /admin/activity): successful admin changes, sign-ins and failed sign-ins; no IP, email or content; 13 months.
- Part of Task 19 only: command palette, search, toasts and uploads are still to do.
- Checks: axe and overflow clean on /admin, /admin/activity, /admin/projects; lint, typecheck, 200 tests, vibe-check, build, 78 Playwright tests.

## Task 17: AI guide backend

Done (FR-100 to FR-110, Addendum 02 section 6):
- POST /api/v1/assistant (streamed or JSON) and /feedback; same-origin and Zod; 10 per 10 minutes and 50 per day per hashed address; global daily cap; 20 s timeout.
- Answers only from published content, with sources; email and phone numbers are removed before anything is sent to Gemini.
- Gemini by plain web request (no new library). GEMINI_API_KEY and optional GEMINI_MODEL.
- Admin Guide page and settings (on/off, daily cap, suggested questions). Off by default.
- Questions and answers kept 90 days, with no address or visitor id (migration 0008).
- Checks: lint, typecheck, 211 tests, vibe-check, build, 78 Playwright tests.
- Not tested: a real Gemini answer (no key is set). The widget is Task 18.

## Task 18: AI guide widget

Done (FR-100 to FR-110, Addendum 02 section 6):
- 56 px launcher with the H logo; panel with disclaimer, 4 suggested questions, streamed answers, skeleton, sources, Open project / Download CV / Go to contact, 500 character limit, clear chat, thumbs up and down. Full screen on phones.
- Panel code loads on first open. Shown only when the guide is switched on and GEMINI_API_KEY is set.
- Tracks assistant_open and assistant_question (never the question text).
- Checked at 1280 and 360 px with a stubbed answer: axe clean, no sideways scroll, Escape returns focus, Open project opens the sheet. Fixed there: focus left the panel after a suggested question; the button covered a footer link.
- Checks: lint, typecheck, 215 tests, vibe-check, build, 78 Playwright tests.
- Not tested: a real Gemini answer (no key is set).

## Task 19, part 1: finding things and feedback (task still open)

Done (Addendum 02 section 8):
- Ctrl/Cmd+K palette with search over projects, experience, education, skills, certificates and messages; breadcrumbs; confirmation toasts; a loading skeleton for admin pages.
- Needs review page with a toggle for every item (there was no way to clear the mark before).
- Dashboard: guide questions and latest sessions.
- Checked signed in at 1280 and 390 px: axe clean, no sideways scroll.
- Checks: lint, typecheck, 220 tests, vibe-check, build, 78 Playwright tests.

Still to do (part 2): uploads for portrait, company, institution and issuer logos, certificate images, skill logos (and Simple Icons picker), demo video (with demo_play) and full-page screenshots; check that hero labels, section order and legal text are editable.

## Task 19, part 2: uploads

Done (Addendum 02 section 8, FR-124):
- Portrait, company, institution, issuer and technology logos, certificate images (with a View button), one demo video per project (demo_play). Migration 0009; storage buckets raised to 50 MB (npm run storage:setup).
- Logos need a transparent background, because they are drawn in one colour.
- Full-page screenshots already uploaded through the project's images; hero labels, section order and legal text are already in Settings.
- Checked against local storage: portrait, company logo, certificate image and video uploaded, seen on the public pages and removed. Skill, institution and issuer logos share the same code but were not clicked through.
- Checks: lint, typecheck, 226 tests, vibe-check, build, 78 Playwright tests.

Not done: a Simple Icons search picker (upload covers it); home page project plates do not autoplay a demo video (section 5.2).

On deploy: npm run db:migrate and npm run storage:setup against the hosted project.

## Owner request, 8 Dec: slow navigation

Measured (production, localhost): page switches 111 to 181 ms public, 385 to 446 ms admin; admin API under 110 ms. Production was within target before the changes; the slowness is development mode only.
Causes found in development: every route loaded the whole Phosphor icon module (9 to 12 s to load in Node) and the 5 MB simple-icons module; the rest is Turbopack compiling a route on its first visit on this machine.
Fixed: icons imported one by one; the 35 brand marks in a generated file (npm run brand-icons); one access check per request shared by layout and page; zod and motion no longer sent to the browser (home JS 220 to 151 KB gzipped); dev warnings (scroll-behavior attribute, retired interest-cohort header).
Database: 4 to 28 queries per admin page, 2 ms in total; indexes present; no migration needed. At a simulated year of traffic (36,500 sessions) the 30-day dashboard queries take up to 0.4 s; move them to analytics_daily when traffic grows.
Task 20 still open: Lighthouse mobile performance 71 to 87 on this laptop (target 90); home JS 151 KB against 120 KB, most of it the React and Next.js runtime.
