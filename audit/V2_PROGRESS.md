# V2 progress

Source: FULL_BUILD_PROMPT.md. Design authority: docs/product-specification/SPEC_ADDENDUM_02_REDESIGN.md.
Resume with: "Resume from Task N. Read audit/V2_PROGRESS.md and FULL_BUILD_PROMPT.md first."

## Steps

- [x] STEP 0: skills installed, docs/engineering/AI_SKILLS_REGISTRY.md and CLAUDE_WORKFLOW.md written
- [x] STEP A: setup check (no code changes)

## Tasks

- [x] 1 Clean the project, screenshot loop (knip skipped by owner; stray audit files removed)
- [ ] 2 Real draft content and media fields
- [ ] 3 Design direction, vibe check, concepts (LOOP)
- [ ] 4 H logo and brand assets
- [ ] 5 Design system v2
- [ ] 6 Header and footer (LOOP)
- [ ] 7 Hero with technical-drawing portrait (LOOP)
- [ ] 8 Project plates and project index (LOOP)
- [ ] 9 Project sheet (LOOP)
- [ ] 10 /projects and case-study page (LOOP)
- [ ] 11 Technologies (LOOP)
- [ ] 12 Experience, education, certificates, currently building (LOOP)
- [ ] 13 About, contact, resume, privacy, terms (LOOP)
- [ ] 14 Whole-site design pass (LOOP)
- [ ] 15 Visitor analytics backend
- [ ] 16 Admin Visitors dashboard
- [ ] 17 AI guide backend
- [ ] 18 AI guide widget (LOOP)
- [ ] 19 Admin panel v2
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
