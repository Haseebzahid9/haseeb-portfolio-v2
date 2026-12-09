# Final QA report

Date: 9 December 2026. Branch `feat/phase-3-public-site`. Tested against a production build (`next build`, `next start`) with the local Supabase database and real content. Results below are what was run, not what was expected.

## Commands

| Check | Result |
|---|---|
| `npm run lint` | Pass, 0 errors. 2 warnings: unused `_props` in `Tbd.tsx` (older code) and one in a temporary script that was deleted afterwards |
| `npm run typecheck` | Pass |
| `npm run vibe-check` | Pass, 0 findings in 0 rules, 283 source files, 308 database text values |
| `npm run test` (unit and integration) | 37 files, 253 tests, all pass |
| `npm run test:e2e` (Playwright, chromium and mobile) | 95 passed, 3 skipped, 0 failed |
| Accessibility (axe, WCAG 2.0 to 2.2 A and AA) | No violations on the public routes and admin login at 360 and 1280 px (Prompt 16 sweep, rerun inside the e2e suite) |
| `npm run build` | Pass |
| Lighthouse mobile, normal CPU speed | Home 99 / 100 / 100 / 100. EYEON case study 94 / 100 / 100 / 92 (performance, accessibility, best practices, SEO) |
| Lighthouse mobile, default 4x CPU slowdown | Home 81, case study 88 for performance. Below the 90 target. This machine scores about 450 on Lighthouse's benchmark, so the real figure should be measured on the deployed site |

## Screenshots

40 files in `docs/redesign/shots/final/`: home, projects, two case studies (EYEON, Recruitment Management System), about, resume, contact, privacy, terms and admin login, each at 390, 768, 1440 and 1920 px.

Not captured: admin dashboard, admin project list and project editor. They need a signed-in session, and I have no admin account (creating one was refused earlier in this work). The owner needs to check these.

## Owner decisions

| Decision | Result |
|---|---|
| Navy, always visible nav | Pass. Sticky, navy background |
| Gliding circle | Pass. The outline moved from x 697 to 856 across seven samples during a click from Home to Projects |
| Four featured projects with real media | Pass. EYEON, Recruitment Management System, NexAppra Software House website, CPU Scheduling Simulator |
| Centred CV viewer with working zoom | Pass. Page centred (offset 0 px). Widths 964, 990, 1189, 1585 px on successive Zoom in clicks, then the button disables. Zoom out reaches 395 px. No page overflow |
| Keyboard | Pass. 40 consecutive Tab stops on home, every one with a visible focus ring |
| Reduced motion | Pass. Nothing animating under `prefers-reduced-motion: reduce` on any public route at ten widths |
| No emoji, Lucide, fake metrics, `[TBD]`, em dashes in site copy | Pass. The one "emoji" per page is the copyright sign. The resume page reports dashes only inside the CV PDF's own text layer, which is the owner's document |
| No hydration errors, dead links, broken images, console errors | Pass. 0 console errors on the 40 page loads. One console warning on a single load of `/projects` at 390 px about an unused `portrait.webp` preload, not reproducible. 27 internal links checked, 0 dead. No broken images |
| No overflow | Pass at 390, 768, 1440 and 1920 px, and at ten widths in the Prompt 16 sweep |
| No gradients | Not met on the admin login page, which the owner built: the left panel has a gradient whose two stops are the same navy (visually flat), and the sign-in button has a teal shimmer gradient. Not changed. The owner should decide whether to keep them |
| Login page matches reference with photo and no sign-up | Cannot judge against the reference from here. The page loads with the photo and only owner sign-in |
| Admin sidebar circles and animations | Not checked, needs sign-in |

## Known gaps

- Signed-in admin pages are unchecked (see above).
- No live Gemini answer was tested: no `GEMINI_API_KEY` is set, so the guide button is hidden.
- The privacy page mentions hashed IP addresses only for the contact form; the guide and analytics also use them for rate limiting.
- The CV PDF contains the owner's phone number (NFR-043 says it should not be published). Left as is until the owner decides.
- Resend, Turnstile and Gemini keys are not set.
- Side-sheet editor for experience and education, and a Simple Icons search for technology logos, were not built (Prompt 15).
- Many content items are still marked as needing review.
- Production deployment (Vercel, hosted Supabase) is untested.