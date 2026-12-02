# Research References

| Field | Value |
|---|---|
| Document | RESEARCH_REFERENCES.md |
| Product | Haseeb Raza engineering portfolio (working name: **haseebraza.dev** [TBD domain]) |
| Version | 1.0 (specification phase) |
| Date | 30 November 2026 |
| Related | [PRD.md](./PRD.md), [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md), [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) |

This document records every source used in the specification, what was actually observed, and what the product takes from it. Observations are written from what the page or repository showed on 29–30 November 2026. Where a source could not be read, that is stated rather than guessed.

---

## 1. Owner sources (primary facts)

These are the only sources allowed to supply facts about Haseeb. Anything not found here is marked [NEEDS CONFIRMATION] in the other documents.

| Source | URL | Access result | What was extracted |
|---|---|---|---|
| CV (PDF, uploaded) | `Haseeeb_cv.pdf` | Read in full | Education, two internships, four projects, skills, certifications, languages. See section 1.1. |
| GitHub profile | https://github.com/Haseebzahid9 | Profile page read; repository list page blocked by robots rules; GitHub API not reachable from this workspace | Bio, profile README, popular repositories. See section 1.2. |
| LinkedIn | https://www.linkedin.com/in/haseebraza4998/ | Blocked (LinkedIn disallows automated fetching) | Nothing. LinkedIn content must be supplied manually by Haseeb. |
| Existing portfolio | https://haseebraza.vercel.app/ | Only HTML metadata returned (client-rendered app; body is built by JavaScript) | Title "Haseeb Raza — Frontend Developer"; meta description "Frontend Developer, React Developer, CS Student at FAST-NUCES". |

### 1.1 Verified facts from the CV

| Area | Fact as written in the CV |
|---|---|
| Name | Haseeb Raza |
| Location | Lahore |
| Education | BS Computer Science, FAST NUCES, 2023–2027 |
| Coursework | OOP, Data Structures & Algorithms, DBMS, Computer Networks, Operating Systems, Artificial Intelligence |
| Experience 1 | Backend Web Developer Intern, NexAppra Software House, Lahore, June 2026 – August 2026. Node.js/Express REST APIs, SQL queries, server-side logic and authentication. |
| Experience 2 | React Developer Intern, Amrood Labs (Pvt) Ltd, Lahore, June 2025 – August 2025. React, ES6, Tailwind, component architecture, state management, code reviews, Agile. |
| Project | Recruitment Management System: React, Node.js, Express, MongoDB; applications, resume uploads, tracking; HR management of postings, applicants, interviews; Cloudinary; Gmail SMTP; role-based access for candidates and HR. |
| Project | Banking Management System: MySQL with stored procedures and triggers; normalized schema; triggers for balance updates and audit logging; HTML/CSS/JS admin panel. |
| Project | NexAppra Software House Website: responsive HTML/CSS/JS site with services, projects, team, contact form. |
| Project | AI GitHub Project Reviewer: FastAPI backend, React frontend, GitHub API, Google Gemini, SQLite history, PDF report generation; security findings, code-quality assessment, overall score. |
| Skills | JavaScript, Python, C++, SQL, HTML/CSS, x86 Assembly; React, React Native, Tailwind, Bootstrap, Figma; Node.js, Express, REST, MongoDB; RAG, LangChain, LLM integration, prompt engineering, FAISS embeddings, recommendation systems, K-means, ANN, MediaPipe; Git, Docker, CI/CD, MySQL Workbench, Excel. |
| Certifications | SkillUP in Excel 2019 (EDUCBA); Responsive Website Development (EDUCBA); Technical SEO Course (Semrush); Certificate of Appreciation – Webinar Hosting (UWorx Group). |
| Languages | English (fluent), Urdu (native), Punjabi (fluent) |

### 1.2 Verified facts from GitHub (profile page only)

| Item | Observed |
|---|---|
| Display name | Haseeb Zahid (differs from "Haseeb Raza" on CV and LinkedIn URL) |
| Bio | MERN stack developer, React and React Native, CS student at FAST NUCES, DSA and system design, AI/ML interest |
| Public repositories | 41 |
| Profile README headline | Software Developer, Problem Solver, System Thinker |
| README featured projects | AI chatbot with custom personality (Python); Tic-Tac-Toe AI using minimax with alpha-beta pruning; networking toolkit with socket-based client/server |
| Popular repositories | Sudoku-in-C- (C++), -Dynamic-Word-Search-A-2D-Word-Guess-Game (C++), -Hasseb-s-Portfolio-Website-html-css-and-java (HTML), PING-PONG-GAME-in-Assembly-Language (Assembly), shopease-ecommerce (CSS), student-activity-portal-2026 (HTML, Bootstrap 5 portal for FAST-NU CFD campus) |
| Not verifiable | Repositories for EYEON, RAG Document Assistant, AI Code Reviewer / AI GitHub Project Reviewer, DevQuantum Technologies. Their repository names, visibility and state are [NEEDS CONFIRMATION]. |

### 1.3 Inconsistencies found across owner sources

These must be resolved before launch (tracked as CONF items in [README.md](./README.md)).

1. **Name.** GitHub shows "Haseeb Zahid"; CV and LinkedIn show "Haseeb Raza". Recruiters cross-check. Pick one public name, or add "Haseeb Zahid" to the GitHub display name as "Haseeb Raza (Zahid)" [NEEDS CONFIRMATION].
2. **Email on CV is malformed:** `haseebzahid4998@gmail@gmail.com`. The correct address is probably `haseebzahid4998@gmail.com` [NEEDS CONFIRMATION]. Fix the CV too.
3. **Role label.** Existing site says "Frontend Developer"; GitHub says "MERN Stack Developer"; CV objective says "Frontend Developer"; most recent internship is backend. The new site positions him as a full-stack developer with backend and applied-AI interest (see PRD section 7) [NEEDS CONFIRMATION].
4. **Projects in the brief vs the CV.** EYEON, RAG Document Assistant and DevQuantum Technologies are not on the CV. "AI Code Reviewer" probably refers to the CV's "AI GitHub Project Reviewer" [NEEDS CONFIRMATION].
5. **CV typo:** "Recruitment Management System)" has a stray parenthesis.
6. **Repository naming.** Several repositories start with a hyphen or contain typos ("Hasseb-s-Portfolio"). Any repository linked from the portfolio should be renamed and given a description and README before launch.

---

## 2. Portfolio and studio websites studied

Ten sites were opened. Eight are scored in the comparison table (section 3). Notes describe what was observed, not what is claimed elsewhere.

| # | Site | URL | Type |
|---|---|---|---|
| R1 | Brittany Chiang | https://brittanychiang.com/ | Frontend engineer portfolio |
| R2 | Lee Robinson | https://leerob.com/ | Engineer / writer homepage |
| R3 | Rauno Freiberg | https://rauno.me/ | Interaction designer / design engineer |
| R4 | Emil Kowalski | https://emilkowal.ski/ | Design engineer |
| R5 | Josh W. Comeau | https://www.joshwcomeau.com/ | Educator / frontend engineer |
| R6 | Eugene Yan | https://eugeneyan.com/ | ML / AI engineer |
| R7 | Paco Coursey | https://paco.me/ | Design engineer |
| R8 | Simon Willison | https://simonwillison.net/ | Independent developer, AI tooling |
| R9 | Delba de Oliveira | https://delba.dev/ | Developer educator |
| R10 | basement.studio | https://basement.studio/ | Software and design studio |

### What each one teaches

**R1 Brittany Chiang.** Single page with name, role and a one-line statement, then About, Experience, Projects, Writing. Experience items each carry a date range, linked title and company, a short description and a list of technologies. Projects show a screenshot, a description and a tech list, with a link to a full archive. A "View Full Résumé" link sits inside Experience. Footer credits the stack and typeface.
*Adapt:* the experience entry structure (dates, role, org, two-line description, technology list) and placing the résumé link where a recruiter is already reading experience.
*Do not copy:* the overall layout (sticky left identity column with right-hand scroll). It is one of the most cloned portfolio layouts (its v4 repository is a common template, see section 4), so using it would make the site look templated.

**R2 Lee Robinson.** A short bio paragraph and dated lists of writing. No project cards at all.
*Adapt:* confidence in plain text; dates on everything.
*Do not copy:* the absence of project evidence. It works for someone with a public track record. An early-career developer needs case studies.

**R3 Rauno Freiberg.** Almost no body content on the home page; navigation is the content. The email link copies the address and shows a "Copied" state. Earlier versions of the site are archived by year.
*Adapt:* copy-to-clipboard email with visible confirmation; versioned archive idea (optional, P2).
*Do not copy:* the minimalism. It depends on an existing reputation.

**R4 Emil Kowalski.** Name, title, a short "today" status line, then Projects and Writing as plain stacked link lists, each with a one-line description.
*Adapt:* a dated "Currently" status line that tells visitors what he is doing now.
*Do not copy:* projects without images or context.

**R5 Josh W. Comeau.** Content site with categories, a "show more" list, theme toggle, sound toggle and search in the footer.
*Adapt:* nothing structural. Useful as a counter-example: personality comes from content, not chrome.
*Do not copy:* sound effects, heavy whimsy, promotional banners.

**R6 Eugene Yan.** Skip link, compact nav, theme toggle, keyboard search. Every section is a heading, an "All N" link and five items, each a title with a one-line description. A chat widget answers questions about his writing and shows an AI disclaimer.
*Adapt:* the consistent "heading + short list + see all" section pattern; the idea of an assistant grounded in the site's own content, with a visible disclaimer (relevant to the optional assistant, PRD F-14).
*Do not copy:* density of sections; reader-count and word-count stats (Haseeb does not have such numbers and must not invent them).

**R7 Paco Coursey.** Name, short tagline, then Building, Projects, Writing, Now, Connect, all as text lists. White theme.
*Adapt:* a "Now" section written in first person, short and dated.
*Do not copy:* the italic single-word tagline treatment (listed as an AI-generated tell in the Anthropic frontend-design skill, section 4).

**R8 Simon Willison.** Dense, reverse-chronological blog with tags carrying counts, typed entries (long posts, links, quotes, releases) and permalinks.
*Adapt:* typed content entries are a good model for case-study sections (a section has a type and its own rendering).
*Do not copy:* density and sponsor blocks.

**R9 Delba de Oliveira.** Opens with what she is looking for and a single "Let's talk" link, then Work, Personal, About.
*Adapt:* stating availability up front. For Haseeb: "Looking for internships and junior roles from [TBD]" [NEEDS CONFIRMATION].

**R10 basement.studio.** Dark, bold, informal studio site with client logo strip, featured case studies with category tags linking to `/showcase/[slug]`, capability blocks and a menu overlay closed with Escape.
*Adapt:* case studies with their own slugs and category tags that filter the index.
*Do not copy:* client-logo strips, crude copy, dark theme. A student portfolio has no client logos and must not imply any.

---

## 3. Competitor comparison table

Scores are the author's judgement from the observed pages (1 = weak, 5 = strong) for the purpose of this product. "n/o" means not observable from the fetched content.

| Criterion | R1 Chiang | R2 Robinson | R3 Rauno | R4 Kowalski | R6 Yan | R7 Coursey | R8 Willison | R10 basement |
|---|---|---|---|---|---|---|---|---|
| Visual identity | 4 (recognisable, widely copied) | 2 | 4 | 3 | 2 | 3 | 2 | 5 |
| Hero section | Name, role, one line | Name and bio | Name and role statement | Name, title, status | Greeting and bio | Name and tagline | Site title only | Large statement + logos |
| Navigation | In-page anchors + socials | Inline links | Text rows + icon links | None | Top nav + search | None | Top menu + tabs | Top bar + overlay |
| Content hierarchy | 5 | 3 | 2 | 4 | 4 | 4 | 3 | 4 |
| Project presentation | 4 (image + tech + archive) | 1 | 1 | 2 | 2 | 2 | n/a | 5 (case-study pages) |
| About section | 4 | 3 | 1 | 2 | 3 | 3 | n/o | n/a |
| Experience section | 5 | 1 | 1 | 2 | 2 | 1 | n/a | n/a |
| Typography | 4 (Inter, stated in footer) | n/o | n/o | n/o | n/o | n/o | n/o | n/o |
| Colour system | Dark slate theme colour | Dark theme colour | n/o | n/o | Light/dark toggle | White theme colour | n/o | Dark |
| Interaction design | Anchor nav, small easter egg | Minimal | Copy-email with feedback | Minimal | Search, theme toggle, chat | Minimal | Minimal | Menu overlay, Escape to close |
| Mobile experience | n/o | n/o | n/o | n/o | n/o | n/o | n/o | n/o |
| Accessibility signals | Skip link present | n/o | Viewport disables zoom (negative) | n/o | Skip link present | n/o | n/o | n/o |
| Strengths | Recruiter-friendly structure | Voice, restraint | Craft, memorability | Clarity | Grounded assistant, consistency | Calm, "Now" section | Depth, permalinks | Case-study system |
| Weaknesses | Templated by imitation | No project proof | Needs reputation | No visuals | Dense, stats-led | Thin project info | Dense | Logos, tone, dark-only |

**Limits of this research.** The fetch tool returns text and metadata, not rendered pixels, so colour, font and mobile observations are incomplete (marked n/o). Before Phase 2 of the roadmap, Haseeb should open each reference on a phone and a laptop and add notes to this table.

### Findings that shaped the product

1. The strongest engineer portfolios put **dates, roles and real links** on everything; the weakest rely on adjectives.
2. **Case-study pages with their own URLs** (R10) are the clearest way to show depth. Text-list portfolios (R2, R4, R7) only work for people with an existing public record.
3. **Plain, specific first-person copy** outperforms slogans in every example studied.
4. **A grounded site assistant** exists in the wild (R6) and is presented with a disclaimer. It is a supporting feature, never the main content.
5. Skip links and keyboard-reachable navigation appear on the better engineering sites; one design-led site disables zoom, which this product must not do.

---

## 4. GitHub repositories: UI/UX skills, guidelines, libraries

All repositories below were cloned and read on 30 November 2026. "Last commit" is the date of the latest commit on the default branch at that time.

| Name | URL | Last commit | What it provides | Why relevant | Adapt | Do not copy |
|---|---|---|---|---|---|---|
| anthropics/skills, `frontend-design` | https://github.com/anthropics/skills/tree/main/skills/frontend-design | 2026-11-16 | Skill for Claude Code on producing distinctive, non-templated UI: ground design in the subject, one memorable element, restrained motion, list of current AI-design tells, two-pass plan-then-critique process, UX writing rules | Directly addresses the "must not look AI-generated" requirement | The list of tells is turned into explicit design restrictions (UI_UX §16); the plan → review → build → critique loop is in the roadmap | Its calibration notes are about defaults, not rules; follow the brief where it is explicit |
| anthropics/skills, `webapp-testing` | https://github.com/anthropics/skills/tree/main/skills/webapp-testing | 2026-11-16 | Playwright-based skill for testing local web apps | E2E testing in Phase 8 | Use for agent-driven E2E checks | n/a |
| vercel-labs/web-interface-guidelines | https://github.com/vercel-labs/web-interface-guidelines | 2026-10-05 | MUST/SHOULD/NEVER rules for keyboard, focus, forms, animation, layout, content, performance | Concrete, testable UI rules | Adopted as acceptance rules (NFR-ACC, UI_UX §15 quality checklist): visible focus, ≥24px targets (44px mobile), 16px mobile inputs, inline errors with focus on first error, URL reflects filter state, no `transition: all`, honour reduced motion, `…` character, tabular numbers | Its React-specific advice is applied only where the stack matches |
| vercel-labs/agent-skills | https://github.com/vercel-labs/agent-skills | 2026-11-20 | Skills: web-design-guidelines (reviews against the above), react-best-practices, composition-patterns, writing-guidelines, deploy-to-vercel | Useful for automated review during build | Run `web-design-guidelines` review at the end of Phases 3, 4 and 5 | n/a |
| emilkowalski/skill | https://github.com/emilkowalski/skill | 2026-11-29 | Design-engineering and animation skills: when to animate by frequency, easing curves, durations, review format | Motion rules for a restrained site | Motion rules in UI_UX §12: no animation for frequent or keyboard actions; ease-out for entering; UI transitions under 300 ms; custom curves | "Delight" animations; this product needs very few |
| nextlevelbuilder/ui-ux-pro-max-skill | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | 2026-11-29 | Searchable database of UI styles, palettes, font pairings and reasoning rules, packaged as a CLI and skill | Popular design-intelligence skill | Use only as a checklist source for accessibility and pre-delivery checks | Its style catalogue: choosing a "style" from a menu is exactly how templated sites happen |
| Dammyjay93/interface-design | https://github.com/Dammyjay93/interface-design | 2026-06-20 | Skill that records design decisions in `.interface-design/system.md` so spacing and component sizes stay consistent across agent sessions; explicitly for dashboards and admin panels, not marketing sites | The admin dashboard will be built over many Claude Code sessions | Keep a `design-system.md` decisions file in the repository (roadmap Phase 1) | Do not apply it to public pages |
| addyosmani/web-quality-skills | https://github.com/addyosmani/web-quality-skills | 2026-08-24 | Audit skills for performance, Core Web Vitals, accessibility, SEO, best practices; evidence-led, Lighthouse 13 aware | Phases 7 and 8 | Use `web-quality-audit` before launch; keep measured findings apart from code guesses | Treating a Lighthouse score as proof of quality |
| shadcn-ui/ui | https://github.com/shadcn-ui/ui | 2026-11-25 | Copy-in React components on Radix/Base UI primitives; includes its own agent skill | Accessible primitives for admin forms, dialogs, tables | Admin UI built from shadcn components; public site uses only the primitives (dialog, popover) restyled to the design system | Default shadcn look on public pages (it is recognisable) |
| satnaing/shadcn-admin | https://github.com/satnaing/shadcn-admin | 2026-11-29 | Admin dashboard template built with shadcn (features: auth, dashboard, tasks, users, settings, chats) | Reference for admin layout and table patterns | Sidebar + data-table + sheet-form patterns | Its feature set; the admin here is much smaller |
| bchiang7/v4 | https://github.com/bchiang7/v4 | 2023-04-25 (not maintained) | Source of R1's earlier portfolio, Gatsby-based, sections: hero, about, jobs, featured, projects, contact | Shows why a famous template becomes generic | Nothing structural | The layout, colours or code |

### Component and motion libraries considered

| Library | URL | Decision |
|---|---|---|
| Radix / Base UI primitives (via shadcn) | https://ui.shadcn.com/ | Use for dialog, popover, dropdown, tabs in admin; restyle on public site |
| Motion (formerly Framer Motion) | https://motion.dev/ | Optional. CSS transitions cover the whole public site; add Motion only if the case-study gallery needs gesture handling (P1) |
| Tailwind CSS | https://tailwindcss.com/ | Use; design tokens defined as CSS variables mapped into the Tailwind theme |

---

## 5. Official documentation used for technical decisions

| Topic | Source | Fact used |
|---|---|---|
| Next.js versions | https://nextjs.org/support-policy , https://nextjs.org/blog | 16.x is the Active LTS major (released 21 Oct 2025); 15.x is Maintenance LTS; monthly security releases are published through 2026 (latest seen: November 2026 security release). Pin a 16.x minor and track security releases. |
| GitHub REST rate limits | https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api | Unauthenticated: 60 requests/hour per IP. Authenticated: 5,000 requests/hour. Drives the server-side, token-authenticated, cached design (SYSTEM_ARCHITECTURE §9). |
| GitHub GraphQL users schema | https://docs.github.com/en/graphql/reference/users | Contribution calendar and collections exist but require authentication; contribution data for private repos needs extra scope. Basis for rejecting a contribution heatmap. |
| Supabase Free plan | https://supabase.com/pricing , https://supabase.com/kb/faqs/platform/free-project-pausing | 500 MB database per project, 1 GB file storage, 2 active free projects, no automatic backups on Free, projects paused after a week of low activity. Drives the keep-alive, backup and cache-first decisions. |
| Resend limits | https://resend.com/docs/knowledge-base/resend-sending-limits | Free: 100 emails/day, 3,000/month; sending pauses at the cap. Adequate for owner notifications. |
| Cloudflare Turnstile | https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ | Tokens must be verified server-side via Siteverify; the widget alone gives no protection; tokens are single-use. |
| Vercel Web Analytics | https://vercel.com/docs/analytics , https://vercel.com/docs/analytics/privacy-policy | Cookie-free, visitors identified by a request hash; available on all plans with an event cap on Hobby; custom events require Pro. Drives the minimal analytics decision. |
| Upstash Ratelimit | https://upstash.com/docs/redis/sdks/ratelimit-ts/gettingstarted | HTTP-based limiter designed for serverless. Kept as the alternative if the Postgres limiter proves insufficient. |
| WAI-ARIA Authoring Practices | https://www.w3.org/WAI/ARIA/apg/patterns/ | Keyboard patterns for dialog, tabs, disclosure, listbox used in admin and assistant panel. |
| WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | Target conformance level AA. |

---

## 6. Design trend assessment

Each approach named in the brief was judged against usability, identity, professionalism and readability.

| Approach | Verdict | Reason |
|---|---|---|
| Editorial layouts | Use, selectively | Large confident type and generous measure improve reading of case studies. Avoid newspaper columns and hairline-rule overload (a listed AI tell). |
| Minimal software-studio sites | Borrow the case-study system only | Studio tone (logos, bravado) does not suit a student. |
| Swiss-inspired grid | Use | A visible 12-column grid with asymmetric placement creates order without decoration. |
| Typography-focused design | Use | Type is the cheapest, most durable source of identity. |
| Asymmetric layouts | Use on home and case studies | Breaks the "centred column of cards" look. Keep the reading column predictable. |
| Light theme | Primary | Requested; also prints well and reads well on mid-range phones. |
| Warm neutral palettes | Avoid the common version | The warm cream plus terracotta combination is now a recognised generated-design default (frontend-design skill). The selected palette uses a neutral off-white page, near-black ink and a royal blue accent instead (UI_UX §7.1). |
| Technical visualisations | Use, but real | Architecture diagrams of his own projects are the signature visual. No decorative code or fake terminals. |
| Image-led project presentation | Use where real screenshots exist | No mock devices, no stock imagery; if no screenshot exists, the diagram leads. |
| Subtle motion | Use one moment | One page-load sequence on the home page; everything else is response to input. |
| Microinteractions | Use for feedback only | Copy email, form submit, filter change. |
| Scroll-driven effects | Avoid | Hurts reading and reduced-motion users; no value for this content. |
| Sticky navigation | Use, compact | Small header that hides on scroll down and returns on scroll up on mobile only. |
| Case-study storytelling | Core | Problem → decisions → result reads like an engineering design review, which is what interviewers want. |
