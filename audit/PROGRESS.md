# Build progress

Updated after every phase (master build prompt, step 0). Date: 2026-12-02.

## Phase status

| Phase | Status | Notes |
|---|---|---|
| 1 Setup and design system | Built | Palette decision reopened by the new spec package |
| 2 Database and authentication | Built | Local Supabase: 45 database tests and 9 browser tests passed. Hosted project not set up |
| 3 Public site | Built to the old spec, needs rework for Addendum 01 | Not committed |
| 4 Case studies | Not started | |
| 5 Admin dashboard | Not started | |
| 6 Contact, email, resume | Not started | |
| 7 SEO and performance | Not started | |
| 8 QA, security, backups | Not started | |
| 9 Launch | Not started | |

## Phase 3 rework required by Addendum 01

- Rename Work to Projects: routes, anchor, labels; 308 redirects (FR-112).
- Migration: `certifications` table, new settings keys, two project columns.
- Navigation (FR-111), home sections and order (FR-113 to FR-117), footer (FR-120).
- Skill categories become Languages, Frontend, Backend, Databases, AI/ML, Tools.
- Contact form (FR-119): the section is built in Phase 3, the working form with its endpoint in Phase 6.

## Facts now supplied by the owner (master build prompt, section 1)

Name, public email, location, education, both internships with technologies, role line, hero statement,
availability (internships, junior roles, freelance), GitHub and LinkedIn links.

## Facts still missing

| Fact | Blocks |
|---|---|
| Bio, home intro, "currently exploring", colophon, contact sentence | Publishing Home and About without `[TBD]` |
| Per project: status, period, role, team size, repository and live links, images | Publishing any project (Phases 3 to 5) |
| Portrait in `content/assets/` | `/about` portrait |
| CV PDF with the corrected email | `/resume` (Phase 6) |
| Certificate years and images | Optional |
| Internship location type, reply time, domain | About, contact, launch |

## Open issues

- NFR-004: `/` shipped 142.6 KB gzipped JavaScript against a 120 KB limit.
- Simple Icons 16.39.0 has no LinkedIn mark, although Addendum 01 asks for one from that package.
- Minor audit items 15 to 24 and 26 (`audit/AUDIT_REPORT.md` section 13).
- The new spec package in the owner's Downloads folder is not yet copied into `docs/product-specification/`.
