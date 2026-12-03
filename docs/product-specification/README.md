# Product Specification Package

Haseeb Raza engineering portfolio. Specification phase only: nothing in this folder is code, and no implementation has started.

| Document | What it answers |
|---|---|
| [PRD.md](./PRD.md) | Why the product exists, for whom, what is in the MVP, user stories, risks |
| [SRS.md](./SRS.md) | Exactly what the system must do: FR-001–FR-110, NFR-001–NFR-064, security, flows, testing |
| [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md) | Design direction, tokens, every homepage section, page layouts, admin UX, restrictions |
| [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) | Stack, rendering, auth, storage, integrations, caching, deployment, diagrams |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | Tables, constraints, indexes, ER diagram, migrations |
| [API_SPECIFICATION.md](./API_SPECIFICATION.md) | REST endpoints, schemas, errors, rate limits, examples |
| [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md) | Phases, tasks, dependencies, definitions of done, per-page SEO |
| [RESEARCH_REFERENCES.md](./RESEARCH_REFERENCES.md) | Every source used, with URLs and what was taken from it |
| [SPEC_ADDENDUM_01_CONTENT_MAP.md](./SPEC_ADDENDUM_01_CONTENT_MAP.md) | **Overrides the others where they differ.** Projects naming, full home section list, CV viewer page, certificates, technologies, contact form + footer icons, and the admin editor for every visible item (FR-111–FR-125) |

Reading order for a developer: README → PRD §7, §10–§13 → UI_UX §5–§9 → SYSTEM_ARCHITECTURE → DATABASE_SCHEMA → API → SRS (as the checklist) → ROADMAP.

Labels used throughout: **[VERIFIED]** from CV/GitHub, **[DECISION]** made in this spec, **[ASSUMPTION]**, **[NEEDS CONFIRMATION]** personal or project fact to confirm, **[TBD]** open.

---

## Items requiring Haseeb's confirmation

Launch-blocking items are marked with an asterisk.

| ID | Question | Where it matters |
|---|---|---|
| CONF-01* | Public name: "Haseeb Raza" everywhere? Update GitHub display name ("Haseeb Zahid") to match? | All pages, SEO, JSON-LD |
| CONF-02* | Correct public email (CV shows `haseebzahid4998@gmail@gmail.com`, which is malformed). RESOLVED: haseebzahid4998@gmail.com | Contact, footer, CV |
| CONF-03* | Role line: accept "full-stack developer, backend and data leaning, building with AI"? | Hero, SEO, LinkedIn headline |
| CONF-04* | Availability wording and dates: internships, junior roles, freelance? On-site/remote? From when? | Hero status, settings |
| CONF-05* | Current year of study (final year, graduating 2027?) | Hero, about |
| CONF-06* | Hero statement: choose "I build web applications from the database up." or an alternative (UI_UX §8.2) | Hero |
| CONF-07* | Is "AI Code Reviewer" the same as the CV's "AI GitHub Project Reviewer"? | Work |
| CONF-08* | For each launch project: repo URL, live URL, dates, solo/team size, your exact role, status, course or personal, screenshots, diagrams, known limitations | Case studies |
| CONF-09 | EYEON: what it detects, models, data, team, status, repo | Possible case study |
| CONF-10 | RAG Document Assistant: exists as a project? repo, stack, status | Possible case study |
| CONF-11 | DevQuantum Technologies: what is it (company, brand, team, idea)? Your role? Public? | Work or About |
| CONF-12 | Permission to show NexAppra website and internship work publicly | Work |
| CONF-13 | Location type for each internship (on-site/remote) | About |
| CONF-14 | Show a portrait photo? | About |
| CONF-15 | Show CGPA? RESOLVED: No | About |
| CONF-16 | Reply-time statement ("within 2 working days"?) | Contact |
| CONF-17* | Domain name to buy | SEO, email sender |
| CONF-18 | Accept freelance enquiries? (affects Vercel Hobby vs Pro terms) | Contact types, hosting plan |
| CONF-19 | Which small GitHub repos to list under "Other work"; rename hyphen-prefixed repos first | Work |
| CONF-20 | LinkedIn content to copy (headline, about, any roles or certificates not on the CV); LinkedIn could not be read automatically | About |

## Major unresolved decisions

| ID | Decision | Options | Recommendation |
|---|---|---|---|
| UD-00 | Colour palette | RESOLVED: Harbour blue (UI_UX §7.1) | |
| UD-01 | Final typeface | Schibsted Grotesk vs Hanken Grotesk | Render both in Phase 1; default Schibsted |
| UD-02 | LLM provider for P2 assistant | Gemini (already used in his project) or Claude Haiku-class model | Decide only if the assistant passes its gate |
| UD-03 | Hosting plan | Vercel Hobby or Pro | Hobby unless freelance use makes it commercial (CONF-18) |
| UD-04 | Keep `haseebraza.vercel.app` | Redirect to new domain or retire | Redirect |
| UD-05 | Draft media privacy | Unguessable public paths vs signed URLs | Unguessable paths (SYSTEM_ARCHITECTURE §8) |

## Missing content (to be written by Haseeb)

Bio (120–220 words); home intro (≤ 60 words); three or more case studies; experience descriptions with 2–3 concrete responsibilities each; "Currently" items; colophon paragraph; contact sentence; corrected CV; architecture or data-model diagrams for at least two projects (Excalidraw, draw.io or Figma exports).

---

## Documentation quality review

Review performed after all documents were written, following the brief's 15-point checklist. Scores are honest judgements, not targets.

### Checks performed

| # | Check | Result |
|---|---|---|
| 1 | All requirements reviewed | Done; 110 FRs, 61 NFRs (IDs NFR-037–039 intentionally unused), 20 SEC items |
| 2 | Contradictions | Found and fixed: filter logic (OR within group vs AND) aligned between SRS FR-014 and UI_UX §9.1; honeypot response code aligned to 201 (SRS FR-035, API §6.7); draft-media privacy aligned between SRS SEC-12 and SYSTEM_ARCHITECTURE §8 |
| 3 | Missing information | Owner facts listed as CONF items; domain and provider as UD items |
| 4 | Duplicate features | Experience/education/skills pages merged into `/about`; "engineering approach" section folded into case-study "Decisions" |
| 5 | Unnecessary complexity | RAG, contribution heatmap, analytics events table, interactive diagrams, extra vendors removed (PRD §13) |
| 6 | Every feature has a purpose | Yes; each F-item maps to a persona need (PRD §6) |
| 7 | FRs testable | Yes; each has measurable conditions; mapped to tests in SRS §16 |
| 8 | Architecture supports functionality | Yes; upload size limit vs Vercel body limit resolved by two-step signed uploads |
| 9 | Database supports content model | Yes; annotations, featured order, related projects, settings groups all modelled |
| 10 | API matches frontend and admin | Yes; traceability in API §9 |
| 11 | Security requirements | Verified; scoped to a single-owner site with stated exclusions (SRS §9) |
| 12 | MVP scope | Verified; P0 list in PRD §11 matches roadmap Phases 0–9 |
| 13 | Dependencies | Verified; roadmap reorders data layer before public pages with reason |
| 14 | Design not generic | Restrictions list (UI_UX §16) built from documented AI-design tells; selected direction derived from his project types |
| 15 | No invented facts | Verified by cross-checking every personal statement against RESEARCH_REFERENCES §1; all proposed copy is marked [NEEDS CONFIRMATION] |

An automated cross-check confirmed that every FR and NFR ID referenced in any document is defined in SRS.md, and that no emoji characters appear in the package.

### Scores

| Area | Score | Why not higher |
|---|---|---|
| Completeness | 84 / 100 | Project case-study content cannot be specified until CONF-08 is answered; mobile observations of reference sites incomplete (text-only fetching) |
| Requirement consistency | 90 / 100 | Three contradictions found and fixed; some requirements depend on [TBD] domain values |
| Architecture consistency | 88 / 100 | Exact Next.js 16 caching API names deliberately left to the installed version's docs; backup storage location is a pragmatic choice (workflow artifacts) that may need revisiting |
| UX specification completeness | 86 / 100 | Typeface choice needs browser validation (UD-01); admin screens specified at pattern level, not pixel level |
| Security completeness | 87 / 100 | No external penetration test (cost); MFA is P1 rather than P0 |

### Known limitations of the research

- LinkedIn could not be read (blocked); GitHub repository list and API were not reachable, so only the profile page and popular repositories were verified.
- The existing portfolio is client-rendered; only its title and description were readable.
- Reference sites were analysed from their text content and metadata, not screenshots; visual notes marked "n/o" should be completed by Haseeb on real devices.
