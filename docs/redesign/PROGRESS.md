# Redesign v4 progress

Source: `FINAL_GUIDE_V4.md` (root). Authority: `docs/redesign/OWNER_DECISIONS_V4.md` (Amendment 1 first).
Resume with: "Resume from Prompt N. Read docs/redesign/OWNER_DECISIONS_V4.md and docs/redesign/PROGRESS.md first."

- [x] Prompt 0: Baseline audit and owner decisions (`BASELINE_AUDIT.md`, `shots/baseline/`)
- [x] Prompt 1: Skills and design research (`RESEARCH_DECISIONS.md`)
- [x] Prompt 2: Content and project evidence (`PROJECT_EVIDENCE_MATRIX.md`, `CONTENT_REVIEW_REQUIRED.md`)
- [x] Prompt 3: Design system, type, motion and card system (approved 8 Dec with font A, `DESIGN_SYSTEM_V4.md`)
- [x] Prompt 4: Brand, icons and component foundation
- [x] Prompt 5: Public navigation (`shots/nav/`)
- [x] Prompt 6: Hero and homepage structure (`shots/home/`)
- [x] Prompt 7: Four featured project cards (`shots/projects/`)
- [x] Prompt 8: Project sheet (`shots/sheet/`)
- [x] Prompt 9: Projects index and case-study page (`shots/index/`)
- [x] Prompt 10: About, experience, education, technologies, certificates (`shots/about/`)
- [x] Prompt 11: Contact, privacy, terms, footer (`shots/contact/`)
- [x] Prompt 12: Resume page viewer (`shots/resume/`)
- [x] Prompt 13: Admin login page (skipped: already built by the owner, 8 Dec)
- [x] Prompt 14: Admin shell and dashboard (owner checked signed in; photo, password and activity added)
- [x] Prompt 15: Admin pages (owner still to check signed in. Not built: side-sheet editor for experience and education, Simple Icons search for technology logos; upload works)
- [x] Prompt 16: Responsive, accessibility, performance and motion pass (public routes and admin login; signed-in admin not checked. Lighthouse at normal CPU: home 99, case study 94)
- [x] Prompt 17: Analytics and AI guide polish (no live Gemini answer tested: no key set; signed-in admin not checked)
- [x] Prompt 18: Final visual QA and tests (see FINAL_QA_REPORT.md; signed-in admin screenshots not captured)
- [x] Prompt 19: Cleanup and release checklist (safe cleanup done, see RELEASE_CHECKLIST.md; nothing deployed)

## Notes

- 8 Dec: featured set to EYEON, Recruitment, NexAppra, CPU (owner: EYEON first); cap raised to 4 (migration 0010). Media and illustration banners uploaded with scripts/upload-project-media.ts.
- Prompt 10 (owner request): show every CV item visibly, including a Leadership and activities block (Cyber Security Society, Lead; GDGoC, member; Photography Society, member), languages and soft skills. They are in the About text for now.

- Prompt 0 (8 Dec 2026): see `BASELINE_AUDIT.md`. Uncommitted earlier work (tokens.css, vibe-check, admin dashboard) left in place, not reviewed for keep or drop yet.
