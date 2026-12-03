# Product Requirements Document

| Field | Value |
|---|---|
| Document | PRD.md |
| Product | Haseeb Raza engineering portfolio |
| Owner | Haseeb Raza |
| Version | 1.0 (specification phase, no implementation started) |
| Date | 30 November 2026 |
| Status | Draft for owner review |
| Related | [SRS.md](./SRS.md) (requirement IDs), [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md), [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md), [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md), [RESEARCH_REFERENCES.md](./RESEARCH_REFERENCES.md) |

**Labels used in this document**

- **[VERIFIED]** fact taken from the CV or GitHub profile (see RESEARCH_REFERENCES §1).
- **[DECISION]** a choice made in this specification, with its reason.
- **[ASSUMPTION]** treated as true for planning; wrong assumptions change scope.
- **[NEEDS CONFIRMATION]** personal or project fact Haseeb must confirm.
- **[TBD]** open item without enough information to decide.

---

## 1. Executive summary

Haseeb Raza is a Computer Science student at FAST-NUCES (2023–2027), based in Lahore [VERIFIED] with two completed internships, one in React frontend work and one in Node.js backend work [VERIFIED]. His current site at haseebraza.vercel.app presents him as a "Frontend Developer" [VERIFIED], which no longer matches his experience.

This product replaces it with a portfolio that is also a working full-stack application. Visitors get a fast, light-themed, typographically led site with real project case studies. Haseeb gets a secure admin dashboard to publish and edit everything without touching code. The site itself becomes evidence: a database-backed Next.js application with authentication, validated APIs, file storage, email notification and spam protection, all of which he can explain in an interview.

The MVP is deliberately small: home, work index, case studies, about, contact, resume, and an admin panel for that content. GitHub data, analytics and an AI assistant are later phases, and the assistant is optional.

## 2. Product vision

A portfolio that a recruiter can scan in under a minute and a senior engineer can read for ten, and that both leave believing the same thing: this person builds real software carefully and tells the truth about it.

## 3. Product purpose

1. Present Haseeb's professional identity accurately as an early-career developer.
2. Show depth through technical case studies, not lists of technologies.
3. Act as a real, maintained full-stack product that demonstrates planning, security and engineering judgement.

## 4. Objectives and goals

| ID | Objective | Measurable goal |
|---|---|---|
| O-1 | Make his current profile clear immediately | The home page first screen states name, current status, focus and two actions (see work, contact) on a 360 px wide phone without scrolling |
| O-2 | Provide project evidence | At least 3 published case studies at launch, each with problem, approach, his role, stack and at least one real diagram or screenshot |
| O-3 | Make contact effortless | Contact possible from any page in at most 2 actions; form submission stored and emailed in under 10 s in normal conditions |
| O-4 | Remove code edits from content updates | Every public text, project, experience, education, skill, social link and resume is editable in the admin panel |
| O-5 | Demonstrate engineering quality | Lighthouse (mobile, lab) Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95 on home and one case study at launch (NFR-001, NFR-010) |
| O-6 | Stay honest | Zero unverified claims at launch: every [NEEDS CONFIRMATION] item in this spec resolved or removed |

### Business and personal-branding goals

- Win internship and junior software engineering interviews (primary).
- Be findable for "Haseeb Raza developer Lahore" and his name with FAST-NUCES (SEO goal; ranking cannot be guaranteed).
- Create a professional channel for small freelance enquiries (secondary) [NEEDS CONFIRMATION: does he accept freelance work?].
- Consolidate one public name and one role line across CV, GitHub, LinkedIn and site.

## 5. Non-goals

- Not a blog or CMS for long-form writing at launch (notes may come later, P2).
- Not a multi-user system. One administrator only.
- Not a showcase of visual effects (no 3D, no WebGL, no scroll-jacking).
- Not a place for testimonials, client logos, awards or statistics that do not exist.
- No dark theme at launch (P2; the light theme is the identity).
- No internationalisation at launch; English only.
- No payment, booking or scheduling features.

## 6. Target audience and personas

Personas are illustrative composites for design decisions, not real people.

| Persona | Context | Primary need | Time on site | What makes them leave |
|---|---|---|---|---|
| P1 Technical recruiter at a Lahore or remote software company | Screening dozens of junior candidates on a laptop or phone | Role fit, availability, location, resume, how to contact | 30–90 s | Vague headline, no resume, broken links, no dates |
| P2 Hiring manager / technical interviewer | Preparing for an interview or deciding to shortlist | Evidence of reasoning: problems, trade-offs, what he built himself, code links | 5–15 min | Buzzwords, inflated claims, no repo or demo, generic case studies |
| P3 Developer peer | Arrived from GitHub or LinkedIn | Stack, code quality, interesting decisions | 2–5 min | Fake terminals, decorative code, slow site |
| P4 Potential small client | Needs a website or small web app | Past work, reliability, clear way to ask | 1–3 min | Jargon, no examples of delivered sites |
| P5 Haseeb (owner/admin) | Updating content between classes, often from a phone | Fast edits, safe publish, see messages | Few minutes | Complicated forms, losing drafts, fear of breaking the site |

### User needs and pain points

| Need | Pain point in typical student portfolios | Product response |
|---|---|---|
| Know who he is in seconds | Slogan headlines ("Passionate developer…") | Factual headline and status line (UI_UX §8.2) |
| Judge real ability | Skill bars and 40-logo grids | Grouped skills tied to projects where used (FR-028) |
| Verify claims | Projects without links or roles | Each case study states role, team size, status and links, or says why a link is absent (FR-016) |
| Get the resume | Hidden or outdated PDF | Stable `/resume` URL that always serves the current version (FR-041) |
| Contact without friction | Only an email in the footer | Form plus copyable email plus LinkedIn on every page (FR-031–FR-040) |
| Update content (owner) | Hard-coded content, redeploy for every change | Admin panel with drafts, preview, publish (FR-059–FR-092) |

## 7. Positioning

[DECISION] Position Haseeb as **an early-career full-stack developer who leans toward backend and data, and is building practical experience with AI features** (RAG, LLM integration, computer vision). Reasons: his most recent internship is backend [VERIFIED]; his strongest projects combine an API, a database and an AI integration [VERIFIED: AI GitHub Project Reviewer, Recruitment Management System]; the "Frontend Developer" label undersells this.

What the site must convey, in this order:

1. Student, graduating 2027, based in Lahore, open to internships and junior roles [NEEDS CONFIRMATION: availability dates, remote/on-site preference].
2. Has shipped work in two professional settings (two internships).
3. Builds complete applications: schema, API, auth, interface.
4. Curious about AI applied to real software problems, and honest about what is experimental.

What it must not convey: seniority, "expert" in anything, production scale he has not run, AI research credentials.

### Value proposition

For recruiters and engineers evaluating junior candidates, this portfolio shows how Haseeb thinks through a software problem from data model to interface, with real code and honest status, so they can judge him on evidence rather than adjectives.

### Differentiation

| Typical student portfolio | This product |
|---|---|
| Template layout (often the R1 v4 clone) | Original layout built around annotated architecture diagrams (UI_UX §5) |
| Static, hard-coded | Database-backed, admin-managed, documented with a public colophon page section explaining how the site is built |
| Skill percentages | Skills grouped by use and linked to the projects that used them |
| "Completed" on everything | Explicit status per project: Shipped, In progress, Prototype, Archived, Coursework |
| Slogan headline | Plain statement of what he builds and where he is now |

## 8. Competitive research summary

Ten reference sites and eleven repositories were studied (full notes and URLs in RESEARCH_REFERENCES §2–§4). The decisions they drove:

- Dated, linked, role-specific entries beat adjectives (R1, R2).
- Case studies with their own URLs and category filters are the clearest depth signal (R10).
- A short dated "Currently" line keeps the site feeling alive (R4, R7).
- A grounded assistant can work if it is secondary and labelled (R6), which supports keeping it optional.
- The R1 layout is widely copied; avoid it.
- The anthropics/skills frontend-design skill lists current generated-design tells (warm cream + terracotta, all-caps eyebrows, middle-dot meta strings, arrow-suffixed links, identical rounded cards). These become explicit restrictions (UI_UX §16).

## 9. Sitemap

[DECISION] Final route set. `/education`, `/skills` and `/experience` are not separate public pages: they are sections of `/about`, because each would hold too little content alone.

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Identity, status, selected work, short about, contact |
| `/projects` | Public | Index of all published projects with filters |
| `/projects/[slug]` | Public | Case study |
| `/about` | Public | Background, experience, education, skills, currently exploring, colophon |
| `/contact` | Public | Contact form and direct channels (also reachable as a home section) |
| `/resume` | Public | Redirects to the current resume PDF |
| `/admin/login` | Public (login form only) | Owner sign-in |
| `/admin` | Protected | Dashboard |
| `/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]` | Protected | Project and case-study management |
| `/admin/experience` | Protected | Experience entries |
| `/admin/education` | Protected | Education entries |
| `/admin/skills` | Protected | Skills and categories |
| `/admin/messages`, `/admin/messages/[id]` | Protected | Contact inbox |
| `/admin/settings` | Protected | Site content, social links, resume, SEO defaults, availability, currently exploring |

Route behaviour, SEO and mobile details are in SRS §3.2 and UI_UX §9.

## 10. Feature overview

| ID | Feature | Priority | MoSCoW | Requirements |
|---|---|---|---|---|
| F-01 | Home page | P0 | Must | FR-001–FR-012 |
| F-02 | Work index with technology and category filters | P0 | Must | FR-013–FR-015 |
| F-03 | Flexible case-study pages | P0 | Must | FR-016–FR-024 |
| F-04 | About page (bio, experience, education, skills, currently exploring) | P0 | Must | FR-025–FR-030 |
| F-05 | Contact form with spam protection, storage, email notification | P0 | Must | FR-031–FR-040 |
| F-06 | Resume at stable URL, versioned uploads | P0 | Must | FR-041–FR-044, FR-090–FR-092 |
| F-07 | Admin authentication and route protection | P0 | Must | FR-051–FR-058 |
| F-08 | Admin CRUD for projects, sections, media, experience, education, skills | P0 | Must | FR-059–FR-078 |
| F-09 | Admin messages inbox | P0 | Must | FR-079–FR-085 |
| F-10 | Admin site settings | P0 | Must | FR-086–FR-089 |
| F-11 | Draft preview and publish with cache revalidation | P0 | Must | FR-066–FR-069 |
| F-12 | SEO metadata, sitemap, Open Graph images, structured data | P0 | Must | FR-093–FR-096 |
| F-13 | GitHub repository facts on case studies and an "On GitHub" list | P1 | Should | FR-045–FR-050 |
| F-15 | Privacy-friendly analytics and resume download count | P1 | Should | FR-097–FR-099 |
| F-17 | Admin activity log on dashboard | P1 | Should | FR-072 |
| F-18 | Diagram viewer (full-screen zoom for architecture images) | P1 | Should | FR-023 |
| F-20 | Admin TOTP multi-factor authentication | P1 | Should | FR-058 |
| F-14 | Portfolio assistant (grounded Q&A) | P2 | Could | FR-100–FR-110 |
| F-19 | Text search on work index | P2 | Could | FR-015 (search clause) |
| F-21 | Notes / short technical writing | P2 | Could | [TBD] |
| F-22 | Dark theme | P2 | Could | [TBD] |
| — | Contribution heatmap, visitor counters, guestbook, 3D hero | — | Won't | Rejected, see §13 |

## 11. MVP scope (P0)

Launch is blocked until all of the following are true:

1. Public routes `/`, `/projects`, `/projects/[slug]`, `/about`, `/contact`, `/resume` live and responsive from 320 px to 1920 px.
2. At least three published case studies with verified content (§16 lists candidates).
3. Admin login with a single allow-listed account; all admin routes and admin API endpoints reject unauthenticated access.
4. Admin can create, edit, reorder, feature, draft, preview, publish, unpublish and delete projects; manage sections and images; manage experience, education, skills, settings, resume; read and triage messages.
5. Contact form validated client- and server-side, protected by Turnstile and rate limiting, stored in Postgres, emailed via Resend.
6. Metadata, sitemap, robots, canonical URLs and Open Graph images on every public page.
7. Accessibility checks pass (NFR-020–NFR-029) and Lighthouse targets met (O-5).
8. Daily database backup job running and one restore tested.

## 12. Future scope

- **P1 (after launch, in order):** GitHub repository facts (F-13); minimal analytics and resume download count (F-15); TOTP for admin (F-20); activity log (F-17); diagram zoom viewer (F-18).
- **P2 (only if time and value justify):** portfolio assistant (F-14); work-index search (F-19); notes (F-21); dark theme (F-22); yearly archived snapshots of the site (inspired by R3).

## 13. Features removed or simplified, with reasons

| Idea from brief | Decision | Reason |
|---|---|---|
| RAG pipeline for the assistant | Replaced by structured-context prompting | All published content fits in one prompt (estimated well under 20k tokens). Embeddings, a vector store and chunking add cost and failure modes with no accuracy gain at this size. Revisit only if content exceeds ~50k tokens (SYSTEM_ARCHITECTURE §11). |
| Contribution activity heatmap | Rejected | Measures volume, not quality; university and private work is invisible; easy to misread. |
| Stars and forks prominently | De-emphasised | Low numbers for a student invite unfavourable comparison. Show language and last-updated; stars only when ≥ 5 [DECISION]. |
| Separate `/experience`, `/education`, `/skills` pages | Merged into `/about` | Too little content to justify separate pages. |
| Interactive architecture diagrams | Replaced with static, accessible diagrams plus zoom (P1) | Interactive diagram tooling is expensive to build and maintain; static SVG/PNG with text descriptions carries the same information. |
| Resume version management UI | Simplified | Keep uploaded versions and mark one current; no diffing or history UI beyond a list. |
| Admin "recent activity" | Moved to P1 | Useful but not needed to publish content. |
| Full analytics events table | Rejected for MVP | Vercel Web Analytics page views plus one resume-download counter answer the useful questions without storing visitor data. |
| shadcn/ui across the public site | Admin only | Its default look is recognisable; public UI is custom on the same accessible primitives. |
| Motion library everywhere | Optional | CSS handles the single page-load sequence and all feedback transitions. |

## 14. Success metrics

No targets below depend on traffic Haseeb does not yet have.

| Metric | How measured | Target |
|---|---|---|
| Launch quality | Lighthouse mobile lab run on `/` and one `/projects/[slug]` | O-5 thresholds |
| Accessibility | axe-core automated scan, zero serious or critical issues; manual keyboard walkthrough | Pass |
| Content completeness | Content checklist (§17) | 100% of launch items done |
| Owner efficiency | Time to publish a new project with 3 sections and 2 images, timed once | Under 20 minutes |
| Contact reliability | Test submissions in staging and production; Resend delivery log | 100% of 20 test submissions stored and notified |
| Interviews and replies (outcome, tracked privately by Haseeb) | Messages in inbox labelled by type; interviews where the portfolio was mentioned | Tracked, no numeric target |
| Resume interest (P1) | Count of `/resume` redirects per week | Tracked, no numeric target |
| Freshness | "Currently" line and newest project date | Updated at least once a month [ASSUMPTION] |

## 15. User stories and acceptance criteria

Stories are numbered US-xx. Each lists the related requirements.

### Recruiter (P1)

**US-01** As a recruiter, I want to see who Haseeb is, what he does and whether he is available on the first screen, so that I can decide quickly whether to keep reading.
- Given a 360×740 viewport, when `/` loads, then the name, a one-sentence role statement, the status line (studies, graduation year, availability) and the "View work" and "Contact" actions are visible without scrolling. (FR-002, FR-003)
- Given availability is set to "Not looking" in settings, when `/` loads, then no availability badge is shown. (FR-087)

**US-02** As a recruiter, I want to download the current resume from anywhere on the site, so that I can attach it to my shortlist.
- Given a current resume exists, when I open `/resume`, then I receive the PDF with a filename like `Haseeb-Raza-Resume.pdf` within one redirect. (FR-041, FR-042)
- Given no resume is marked current, when I open `/resume`, then I see a 404 page with a link to `/contact`, not a broken file. (FR-043)

**US-03** As a recruiter, I want to see dates, organisations and roles for each experience, so that I can verify his background.
- Given published experience entries, when I open `/about`, then each entry shows role, organisation, location, start and end month, and is ordered most recent first unless manually reordered. (FR-026)

**US-04** As a recruiter, I want to contact him with a short message, so that I can start a conversation.
- Given valid name, email and message (10–4,000 characters), when I submit, then I see "Message sent. I usually reply within [TBD] days." and the message appears in the admin inbox. (FR-031–FR-036)
- Given I submit an invalid email, when I submit, then the email field shows an inline error, focus moves to it, and my other input is preserved. (FR-032)

### Technical visitor (P2, P3)

**US-05** As an interviewer, I want each case study to state the problem, Haseeb's role and the key decisions, so that I can prepare questions.
- Given a published project with sections, when I open `/projects/[slug]`, then I see the header block (title, summary, role, team size if set, period, status, stack, links) before any long text. (FR-016, FR-017)
- Given a project has no live demo, when I open it, then the demo link is absent and, if the owner wrote a reason, that reason is shown. (FR-018)

**US-06** As a developer, I want to filter projects by technology, so that I can find work relevant to my team.
- Given I select "Node.js" on `/projects`, then only projects tagged Node.js are listed, the URL becomes `/projects?tech=nodejs`, and reloading keeps the filter. (FR-014)
- Given a filter returns nothing, then a message explains no projects match and offers a "Clear filter" action. (FR-014)

**US-07** As a developer, I want to see repository facts next to a case study, so that I can judge whether the code is current. (P1)
- Given a project linked to a public repository and GitHub data cached, then the primary language and "Last updated [month year]" appear in the header. (FR-046)
- Given the GitHub API is unavailable, then the case study renders normally with the repository link and no error is shown to the visitor. (FR-049)

### Potential client (P4)

**US-08** As a small business owner, I want to see websites he has delivered, so that I can judge if he can build mine.
- Given I select the category "Websites" on `/projects`, then delivered websites (for example the NexAppra site) appear with their status. (FR-014)

**US-09** As a potential client, I want to say what kind of help I need, so that he can reply usefully.
- Given the contact form, then I can choose an optional enquiry type: Job or internship, Freelance project, Collaboration, Other. (FR-031)

### Owner / admin (P5)

**US-10** As the owner, I want to sign in securely, so that only I can change the site.
- Given correct credentials for the allow-listed email, when I sign in, then I land on `/admin`. (FR-051, FR-052)
- Given a different valid Supabase account, when it signs in, then access to `/admin` is denied with 403 and the session is ended. (FR-053)
- Given 5 failed attempts within 15 minutes from one IP, then further attempts are rejected with 429 for 15 minutes. (FR-055)

**US-11** As the owner, I want to create a project as a draft, preview it and then publish it, so that unfinished work is never public.
- Given a new project saved as draft, when a visitor requests its slug, then they get 404. (FR-060, FR-066)
- Given I click Preview, then I see the case study exactly as it will appear, with a visible "Draft preview" bar. (FR-067)
- Given I click Publish, then the public page, `/projects`, `/` (if featured) and the sitemap show it within 60 seconds. (FR-068)

**US-12** As the owner, I want to add, reorder and remove case-study sections, so that each project tells its own story.
- Given a project, when I add a section of type "Decisions and trade-offs" and drag it above "Results", then the public page renders it in that order after save. (FR-062, FR-063)

**US-13** As the owner, I want to upload images with alt text, so that screenshots and diagrams are accessible.
- Given I upload a 3 MB PNG, then it is accepted, converted to WebP variants and attached. (FR-064)
- Given I try to save an image without alt text and it is not marked decorative, then saving is blocked with an inline error. (FR-065)
- Given I upload a 12 MB file or an SVG, then it is rejected with the reason. (FR-064)

**US-14** As the owner, I want to see new messages first and archive handled ones, so that I do not miss opportunities.
- Given unread messages, then the dashboard shows the unread count and the inbox lists them first, newest first. (FR-079, FR-080)
- Given I archive a message, then it leaves the default inbox view and appears under the Archived filter. (FR-082)

**US-15** As the owner, I want to replace my resume without changing links, so that old links keep working.
- Given I upload a new PDF and mark it current, then `/resume` serves the new file and previous versions remain listed but not public. (FR-090, FR-091)

**US-16** As the owner, I want to update the "Currently exploring" items and availability, so that the site stays accurate.
- Given I edit the items in settings and save, then `/` and `/about` show the new items and the "Updated [month year]" date within 60 seconds. (FR-088)

## 16. Project content inventory and accuracy

The brief lists four starting projects; the CV lists four others. Nothing below is invented. Each project needs Haseeb's answers before a case study is written.

| Project | Source | Known | Missing [NEEDS CONFIRMATION] | Launch candidate |
|---|---|---|---|---|
| AI GitHub Project Reviewer | CV | FastAPI, React, GitHub API, Gemini, SQLite, PDF reports, security/quality findings, overall score | Repository URL; demo; solo or team; dates; how the score is computed; which findings are reliable; limitations; is this the "AI Code Reviewer" from the brief? | Yes, lead project |
| Recruitment Management System | CV | React, Node, Express, MongoDB, Cloudinary, Gmail SMTP, RBAC for candidate/HR, CRUD API, dashboard | Course project or personal? Team size; repo; deployment; screenshots; dates | Yes |
| Banking Management System | CV | MySQL, stored procedures, triggers, normalized schema, audit logging, HTML/CSS/JS admin | Course context (DBMS?); repo; ER diagram availability; dates | Yes (shows database depth) |
| NexAppra Software House Website | CV | HTML/CSS/JS, responsive, services/projects/team/contact | Live URL; was it built during the internship; permission to show; his exact role | Yes if permission confirmed |
| EYEON | Brief only | Described as computer vision monitoring and detection experimentation | Everything: what it detects, models used (MediaPipe appears on CV), dataset, team, status, repo, results | Only if facts supplied |
| RAG Document Assistant | Brief only; RAG, LangChain, FAISS appear in CV skills | Retrieval-based Q&A over documents | Repo; document types; embedding model; LLM; evaluation; status | Only if facts supplied |
| DevQuantum Technologies | Brief only | "Software development and product-building initiative" | Is it a company, a brand, a team? Registered? Clients? His role? Public? | [TBD]: may belong in About rather than Work |
| Smaller GitHub projects (Sudoku C++, Assembly Ping Pong, Tic-Tac-Toe minimax, networking toolkit, student activity portal) | GitHub | Names, languages | Descriptions, dates | Not case studies; candidates for an "Other work" list on `/projects` |

Rules applied to every case study: no invented metrics, users, deployments or screenshots; status shown explicitly; "planned" items appear only under "Future improvements".

## 17. Content strategy

### What must be written by Haseeb (never AI-generated without his review)

Bio, role statement, availability, every project fact (role, team, dates, results, limitations), lessons learned, experience descriptions, the "Currently" items. AI tools may suggest edits to wording; they may not add facts.

### Writing style

Plain, specific, first person on About and case studies; third person nowhere. Sentence case for headings and buttons. No emojis anywhere in the interface, copy, alt text or commit-visible content. No exclamation marks in UI copy. Avoid: passionate, innovative, cutting-edge, seamless, leverage, robust, world-class, crafting, journey, unlock. Numbers only when measured and sourced.

### Launch content checklist

| Area | Required before launch | Optional |
|---|---|---|
| Home | Role statement, status line, 3–4 featured projects, short intro (≤ 60 words), currently items (2–4) | Location line |
| About | Bio (120–220 words), experience ×2, education ×1, coursework, skills grouped, certifications, portrait [NEEDS CONFIRMATION: photo yes/no] | Colophon paragraph |
| Projects | 3 case studies complete, cover image or diagram each, stack, role, status, links | "Other work" list |
| Case studies | Overview, problem, his role, approach/architecture, at least one decision with trade-off, outcome or current state, lessons | Screenshots gallery, future improvements |
| Experience | Two internships with 2–3 concrete responsibilities each, verified dates | Technologies per role |
| Education | Degree, institution, dates, coursework | None (CGPA not shown) |
| Skills | 4–6 categories, 4–8 items each, each item used in a listed project or role | — |
| Contact | Public email, LinkedIn, GitHub, form copy, reply-time statement | Time zone note (PKT, UTC+5) |
| Resume | Corrected PDF (email fixed, typo fixed, consistent name) | — |
| Footer | Name, short line, links, copyright year | Colophon link |

## 18. Risks

Full register with mitigation and contingency. Probability and impact: L/M/H. Severity = combined judgement.

| ID | Risk | Prob. | Impact | Severity | Mitigation | Contingency |
|---|---|---|---|---|---|---|
| RK-01 | Scope creep (assistant, analytics, extra pages) delays launch | H | H | High | P0 frozen in §11; P1/P2 only after launch | Cut P1 items; ship MVP |
| RK-02 | Over-engineering (RAG, microservices, many vendors) | M | M | Medium | Stack limited to Next.js + Supabase + Resend + Turnstile (§13) | Remove optional services |
| RK-03 | Weak or unverified project content | H | H | High | Content checklist and confirmation list are launch blockers | Launch with fewer, stronger case studies |
| RK-04 | Design drifts into generic AI look | M | H | High | UI_UX §16 restrictions; design review checkpoint in each frontend phase | Revert to the plain type-and-grid baseline |
| RK-05 | Poor mobile layout | M | H | High | Mobile-first build; device checks at 320/360/390/768 px | Simplify layouts to single column |
| RK-06 | Admin security flaw exposes data or allows defacement | L | H | High | Allow-list, server-side checks on every mutation, RLS, CSRF origin check, tests (SRS §9) | Revoke keys, restore from backup |
| RK-07 | Contact spam | H | L | Medium | Turnstile, honeypot, rate limit, length limits | Temporarily disable form, keep email link |
| RK-08 | GitHub API rate limit or outage | L | L | Low | Token, server-side cache, snapshot fallback | Hide GitHub facts |
| RK-09 | Supabase free project paused after a week of inactivity | M | M | Medium | Public pages statically cached; daily keep-alive cron; upgrade if needed | Restore project from dashboard; pages keep serving from cache |
| RK-10 | No automatic backups on Supabase Free | M | H | High | Daily `pg_dump` via scheduled GitHub Action to private storage; monthly restore test | Restore latest dump |
| RK-11 | Deployment or dependency breakage | M | M | Medium | Preview deployments, CI checks, pinned versions, security releases tracked | Roll back to previous Vercel deployment |
| RK-12 | AI assistant cost or abuse (P2) | M | M | Medium | Rate limits, token caps, monthly budget kill-switch, feature flag | Disable assistant |
| RK-13 | AI assistant states false facts (P2) | M | H | High | Answers only from supplied context; refusal rule; disclaimer; eval set | Disable assistant |
| RK-14 | Content goes stale | H | M | Medium | Monthly reminder; "Updated" dates visible | Remove stale "Currently" section |
| RK-15 | Name/role inconsistency across platforms confuses recruiters | H | M | Medium | Resolve CONF-01–CONF-03 before launch | Note both names on About |

## 19. Product roadmap (summary)

Detailed tasks are in [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md).

```mermaid
flowchart LR
  A[0 Content confirmation] --> B[1 Design system]
  B --> C[2 Data layer and auth]
  C --> D[3 Public site]
  C --> E[4 Admin dashboard]
  D --> F[5 Contact and resume]
  E --> F
  F --> G[6 SEO, QA, hardening]
  G --> H[Launch MVP]
  H --> I[7 P1: GitHub, analytics, MFA]
  I --> J[8 P2: optional assistant]
```

The roadmap moves the database and auth before the public frontend (unlike the brief's order) because every public page reads from the database; building pages on hard-coded data first would mean writing them twice.
