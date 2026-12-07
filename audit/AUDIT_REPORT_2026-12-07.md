# Audit, 7 December 2026

Local production build and local Supabase. Not an independent review: the same author wrote the code and checked it.

## Backend

| Check | Result |
| --- | --- |
| Known vulnerabilities in runtime dependencies (`npm audit --omit=dev`) | None |
| Admin pages without an access check | None |
| Admin and cron routes without a guard | Only the login route, which must be open; it is rate limited |
| Routes that change data without an origin check | None |
| Server modules missing `server-only` | None |
| Raw SQL | Only constant lists in table definitions |
| Raw HTML | Sanitised Markdown output, the JSON-LD block and one fixed inline script |
| Security headers on the home page | Content-Security-Policy, HSTS, nosniff, frame, referrer, permissions and opener policies all present |

## Frontend (390 px wide, 10 pages)

| Check | Result |
| --- | --- |
| Automated accessibility (axe) | No violations |
| Sideways scrolling | None |
| One main heading per page, images with alt text, title and description | All pages pass |
| Largest contentful paint (lab, no throttling) | 0.3 to 1.9 s |

## Fixed during the audit

| Problem | Before | After |
| --- | --- | --- |
| Project pages jumped on a first visit (footer pushed down) | layout shift 0.81 | 0 |
| CV page jumped when the pages appeared | 0.37 | 0.01 |

## Still open

1. **Home page JavaScript is about 216 KB compressed; NFR-004 allows 120 KB.** Not fixed. Needs a bundle pass.
2. **Lighthouse (NFR-001, NFR-010) not run.** Timings above are unthrottled and are not Lighthouse scores.
3. The Supabase access tests (`tests/supabase`, `tests/e2e-supabase`) have not been run since the new tables.
4. The CV PDF shows a phone number.
5. Almost all content is still marked "needs review", which should block publishing to production.
6. The privacy page describes the guide, which is not built, and the stored text still says the opt-out is in the footer.
7. The home and projects pages have small inline links under 24 px high. Inline links are exempt from the WCAG 2.2 target size rule, but they are worth a look on a phone.
8. Admin sign-in locks for 15 minutes after 5 failures from one address. This is intended.
