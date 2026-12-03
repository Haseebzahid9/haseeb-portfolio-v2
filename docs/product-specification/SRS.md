# Software Requirements Specification

| Field | Value |
|---|---|
| Document | SRS.md |
| Product | Haseeb Raza engineering portfolio |
| Version | 1.0 |
| Date | 30 November 2026 |
| Structure | Adapted from IEEE 29148 / IEEE 830 for a small modern web product |
| Related | [PRD.md](./PRD.md), [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md), [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md), [API_SPECIFICATION.md](./API_SPECIFICATION.md), [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md) |

---

## 1. Introduction

### 1.1 Purpose

This document states what the system must do (functional requirements, FR-xxx) and how well (non-functional requirements, NFR-xxx), precisely enough for a developer or AI coding agent to build and test it without guessing intent. Product reasoning lives in the PRD; this document does not repeat it.

### 1.2 Scope

In scope: public portfolio website, admin dashboard for a single owner, REST API, Postgres database, file storage for images and resumes, contact pipeline with email notification, SEO, and (P1/P2) GitHub integration, analytics and an optional grounded assistant.

Out of scope: multiple users or roles beyond owner, blog engine, payments, i18n, native apps.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Owner / Admin | Haseeb Raza, the only authenticated user with write access |
| Visitor | Any unauthenticated person using the public site |
| Project | A unit of work shown on `/projects`; may have a case study |
| Case study | The ordered set of sections rendered on `/projects/[slug]` |
| Section | One typed block of case-study content (e.g. Problem, Decisions) |
| Media | An uploaded image belonging to a project (cover, gallery, diagram, inline) |
| Published | Visible to visitors. Draft and archived items are not |
| Featured | Published project that also appears on the home page |
| Revalidation | Next.js on-demand cache invalidation after a content change |
| Turnstile | Cloudflare's privacy-preserving challenge used on public forms |
| RLS | Postgres row-level security |
| P0 / P1 / P2 | Priority: launch-blocking / next / optional |

### 1.4 Conventions

- "shall" = mandatory for the stated priority. "should" = recommended.
- Every FR has a priority tag. Requirements without a tag are P0.
- IDs are stable. New requirements get new IDs; removed ones are marked "Withdrawn", never reused.

---

## 2. Overall description

### 2.1 System overview

A Next.js (App Router, TypeScript) application deployed on Vercel. Public pages are statically rendered and revalidated on demand when the owner publishes. The admin area is dynamically rendered and protected by Supabase Auth plus a server-side allow-list. Data lives in Supabase Postgres, accessed from the server only through Drizzle ORM. Images and resumes live in Supabase Storage. Resend sends owner notifications. Turnstile protects the contact form. Detail: SYSTEM_ARCHITECTURE.md.

### 2.2 User roles and permissions

| Capability | Visitor | Owner (authenticated, allow-listed) | Authenticated but not allow-listed |
|---|---|---|---|
| View published pages | Yes | Yes | Yes |
| View drafts / preview | No | Yes | No |
| Submit contact form | Yes | Yes | Yes |
| Download current resume | Yes | Yes | Yes |
| Use assistant (P2) | Yes, rate-limited | Yes | Yes, rate-limited |
| Any `/admin/*` page | Redirect to login | Yes | 403 and sign-out |
| Any `/api/v1/admin/*` endpoint | 401 | Yes | 403 |
| Read messages | No | Yes | No |

There is no self-registration. The owner account is created once in the Supabase dashboard and its user ID is inserted into `admin_users`.

### 2.3 Constraints

- Solo developer, part-time, using Claude Code.
- Free or near-free tiers at launch: Vercel Hobby, Supabase Free, Resend Free (100 emails/day), Cloudflare Turnstile (free). Vercel Hobby terms restrict commercial use [NEEDS CONFIRMATION if freelance enquiries count; Pro plan may be required].
- Supabase Free pauses inactive projects and has no automatic backups (RESEARCH_REFERENCES §5).
- Single region; target audience mainly Pakistan and remote employers.

### 2.4 Assumptions and dependencies

| ID | Assumption / dependency |
|---|---|
| A-1 | Haseeb supplies all project facts and assets (CONF list in README.md) |
| A-2 | A custom domain will be purchased [TBD name]; until then `*.vercel.app` is used |
| A-3 | Traffic stays under a few thousand visits/month in year one; no scaling work is planned beyond caching |
| A-4 | GitHub repositories linked from case studies are public |
| D-1 | Vercel, Supabase, Resend, Cloudflare Turnstile, GitHub REST API; (P2) one LLM provider |

---

## 3. Information architecture and routes

### 3.1 Public vs protected

Public: `/`, `/projects`, `/projects/[slug]`, `/about`, `/contact`, `/resume`, `/admin/login`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image` routes, `/api/v1/public/*`.
Protected: all other `/admin/*` routes and `/api/v1/admin/*`.

### 3.2 Route specifications

| Route | Purpose | Target visitor | Main content | Functional behaviour | Navigation | SEO | Mobile |
|---|---|---|---|---|---|---|---|
| `/` | First impression and routing | All | Hero, selected work (3–4), short intro, currently exploring, experience summary, contact block | Static; revalidated on publish | Header, footer; anchors to `#projects`, `#contact` | Title "Haseeb Raza, software developer"; Person JSON-LD | Single column; hero fits 360×740 |
| `/projects` | Browse all published projects | P2, P3, P4 | Filter bar, project list, "Other work" list | Filters via URL query (`tech`, `category`, `status`); static page with client-side filtering of a pre-rendered list | "Work" active | ItemList JSON-LD; canonical without query string | Filters collapse into a horizontally scrollable chip row |
| `/projects/[slug]` | Explain one project in depth | P2, P3 | Header block, sections, media, related projects | Static per slug; 404 for unpublished; draft mode for owner preview | Back to work; previous/next project | Per-project title, description, OG image; CreativeWork JSON-LD | Sidenotes become inline notes; diagrams scroll horizontally if wider than viewport |
| `/about` | Background in full | P1, P2 | Bio, experience, education, skills, certifications, currently exploring, colophon | Static | "About" active | ProfilePage + Person JSON-LD | Single column |
| `/contact` | Dedicated contact page (linked from resume and email signatures) | P1, P4 | Direct channels, form | Form posts to `/api/v1/public/contact` | "Contact" CTA active | Indexable; short description | Form full width; inputs 16 px+ |
| `/resume` | Stable resume link | P1 | None (redirect) | 302 to signed or public URL of the current PDF; 404 page if none | n/a | `noindex` on the redirect; PDF itself indexable (FR-096) | n/a |
| `/admin/login` | Owner sign-in | Owner | Email, password, (P1) TOTP | Rate-limited; redirects to `/admin` on success | None | `noindex, nofollow` | Usable on phone |
| `/admin` | Dashboard | Owner | Counts, unread messages, drafts, quick actions, (P1) activity | Dynamic, auth-required | Admin sidebar | `noindex` | Sidebar becomes a top menu sheet |
| `/admin/projects…` | Manage projects | Owner | Table, editor with tabs (Details, Sections, Media, SEO) | CRUD, reorder, publish | Sidebar | `noindex` | Editor tabs stack; drag handles replaced by Move up/down buttons |
| `/admin/experience`, `/admin/education`, `/admin/skills` | Manage entries | Owner | List + sheet form | CRUD, reorder, visibility | Sidebar | `noindex` | Same pattern |
| `/admin/messages…` | Inbox | Owner | List with filters, detail view | Read/unread, archive, delete, search | Sidebar with unread count | `noindex` | List then detail as separate screens |
| `/admin/settings` | Site-wide content | Owner | Grouped forms | Save per group; triggers revalidation | Sidebar | `noindex` | Groups as accordion |

Not-found and error routes: a custom 404 (`not-found.tsx`) and error boundary (`error.tsx`) with links to `/`, `/projects` and `/contact`.

---

## 4. Functional requirements

### 4.1 Public: navigation and home (F-01)

- **FR-001** The system shall render a site header on every public page containing the wordmark (link to `/`), links to Work, About, Resume, and a Contact action.
- **FR-002** The home page shall display, in its first viewport on a 360×740 screen, the owner's name, the role statement, the status line, and two actions: "View work" (to `#projects`) and "Contact" (to `/contact`).
- **FR-003** The status line shall be composed from settings: current study (programme, institution, expected graduation), location, and availability text; the availability part shall be omitted when availability is "Not looking".
- **FR-004** The home page shall list featured projects (published and `is_featured = true`) ordered by `featured_order`, showing at most 4; if fewer than 1 is featured, it shall show the 3 most recent published projects.
- **FR-005** Each featured project entry shall show title, one-line summary, category, status label, period (year or year range), up to 4 primary technologies, and a cover visual; the entire entry title shall link to its case study.
- **FR-006** The home page shall include a short introduction (owner-edited, max 600 characters) with a link to `/about`.
- **FR-007** The home page shall show the "Currently exploring" block when at least one item exists in settings, with its last-updated month.
- **FR-008** The home page shall show an experience summary: the two most recent experience entries (role, organisation, period) and a link to `/about#experience`.
- **FR-009** The home page shall end with a contact block containing the public email (with copy-to-clipboard), LinkedIn and GitHub links, and a link to `/contact`.
- **FR-010** The copy-to-clipboard control shall announce "Email address copied" via a polite live region and show a visible confirmation for at least 2 seconds; if the Clipboard API is unavailable it shall fall back to selecting the address text.
- **FR-011** The site footer shall appear on every public page with: name, one-line description, links (Work, About, Contact, Resume, GitHub, LinkedIn), copyright year computed at build time, and a "How this site is built" link to `/about#colophon`.
- **FR-012** On viewports under 768 px the header shall collapse navigation into a menu button that opens a full-height panel; the panel shall trap focus, close on Escape and on link activation, and return focus to the menu button.

### 4.2 Public: work index (F-02, F-19)

- **FR-013** `/projects` shall list all published projects, ordered by `sort_order` ascending then `period_start` descending.
- **FR-014** `/projects` shall provide filters for technology, category and status. Selecting a filter shall update the URL query (`?tech=slug&category=slug&status=value`), update the list without a full reload, and persist on reload and when shared. Multiple values within one group combine with OR (comma-separated in the query, e.g. `?tech=nodejs,react`); groups combine with AND. When no project matches, the page shall show "No projects match these filters" and a "Clear filters" button.
- **FR-015** (P2) `/projects` shall provide a text search over title, summary and technology names, reflected in the URL as `?q=`.

### 4.3 Public: case studies (F-03, F-18)

- **FR-016** `/projects/[slug]` shall render a header block containing: title, summary, category, status, period, the owner's role, team size (if set), technologies, and links (repository, live demo, other) when present.
- **FR-017** Status shall be one of: Shipped, In progress, Prototype, Coursework, Archived; it shall be shown as text (not colour alone).
- **FR-018** When a repository or demo link is absent, its control shall not render; if the owner set `links_note` (e.g. "Code is private, written under NDA"), that note shall be shown in its place.
- **FR-019** The case study shall render the project's published sections in `sort_order`. Supported section types: overview, problem, motivation, objectives, solution, features, architecture, process, challenges, decisions, results, lessons, future, gallery, custom. Each section has an optional heading override.
- **FR-020** Section body content shall be authored in Markdown (CommonMark + GFM tables, task lists off) and rendered to sanitised HTML on the server; raw HTML in Markdown shall be stripped.
- **FR-021** A section may include sidenotes using a dedicated syntax `[^n]`-style footnotes; on ≥ 1024 px they render in the right margin aligned to their reference, below that they render inline after the paragraph.
- **FR-022** Sections may reference project media by ID; images render with their alt text, caption and intrinsic dimensions (no layout shift).
- **FR-023** (P1) Images of kind `diagram` shall open in a full-screen viewer on activation with zoom (buttons and pinch), pan, and Escape to close; the viewer shall show the image's long description when present.
- **FR-024** The case study shall end with up to 2 related projects (manually selected, else same category) and previous/next links following `/projects` order.

### 4.4 Public: about (F-04)

- **FR-025** `/about` shall render the bio (Markdown, owner-edited) and, if configured, a portrait image with alt text.
- **FR-026** `/about#experience` shall list visible experience entries showing role, organisation (linked if URL set), employment type, location, start month and end month or "Present", description, and technologies; default order is `sort_order`, falling back to start date descending.
- **FR-027** `/about#education` shall list visible education entries with degree, field, institution, start and end year (or expected), coursework list, and optional description.
- **FR-028** `/about#skills` shall render visible skills grouped by category in category order. Each skill may list the published projects it is linked to; no proficiency percentage, bar or rating shall be rendered.
- **FR-029** `/about#certifications` shall list certifications (name, issuer, year if set, link if set) stored in settings.
- **FR-030** `/about#colophon` shall render an owner-edited paragraph about how the site is built.

### 4.5 Public: contact (F-05)

- **FR-031** The contact form shall have fields: name (required, 2–100 chars), email (required, valid format, ≤ 254 chars), enquiry type (optional: job, freelance, collaboration, other), company (optional, ≤ 120), message (required, 10–4,000 chars), a hidden honeypot field, and a Turnstile widget.
- **FR-032** The form shall validate on submit and on blur after first submit; errors shall appear inline beneath each field, focus shall move to the first invalid field, and entered values shall be preserved.
- **FR-033** The server shall re-validate all fields with the same schema and reject invalid input with 422 and field-level errors.
- **FR-034** The server shall verify the Turnstile token with Cloudflare Siteverify before storing; failure returns 400 with a retry message.
- **FR-035** If the honeypot field is non-empty, the server shall respond with the normal success response (201, same body) and discard the submission.
- **FR-036** A valid submission shall be stored in `messages` with status `unread`, then trigger an email notification to the owner's notification address containing name, email, type, company, message and a link to the message in the admin; reply-to shall be set to the sender's email.
- **FR-037** If email sending fails, the message shall remain stored, `notification_status` shall be set to `failed`, and the visitor shall still receive success.
- **FR-038** The contact endpoint shall be rate-limited to 5 submissions per IP per hour and 20 per day; exceeding returns 429 with a human message and `Retry-After`.
- **FR-039** While submitting, the submit button shall show a spinner, keep its label ("Send message" → "Sending…"), and be disabled; on success the form is replaced by a confirmation with the reply-time statement and a "Send another message" action.
- **FR-040** On network or server error, the form shall show a non-field error explaining what happened and offering the email address as an alternative, without clearing input.

### 4.6 Public: resume (F-06)

- **FR-041** `GET /resume` shall respond with a 302 redirect to the URL of the resume version marked current.
- **FR-042** The served PDF shall have a `Content-Disposition` filename set from settings (default `Haseeb-Raza-Resume.pdf`).
- **FR-043** If no current resume exists, `/resume` shall return the 404 page.
- **FR-044** Resume links on the site shall point to `/resume`, never to a storage URL.

### 4.7 GitHub integration (F-13, P1)

- **FR-045** (P1) The server shall fetch, for each project with `github_repo` set (format `owner/name`), the repository's description, primary language, stargazer count, fork status, archived status, `pushed_at` and HTML URL using an authenticated server-side token.
- **FR-046** (P1) The case-study header shall show primary language and "Last updated [Month YYYY]" from `pushed_at`; it shall show stars only when the count is ≥ 5 and shall show "Archived on GitHub" when archived.
- **FR-047** (P1) `/projects` shall include an "On GitHub" list of up to 6 owner-selected repositories (from settings) that are not already case studies, each with name, description, language and last updated.
- **FR-048** (P1) GitHub data shall be cached for 6 hours and persisted to `github_repo_cache` after each successful fetch.
- **FR-049** (P1) If a fetch fails or is rate-limited, the system shall use the last persisted snapshot; if none exists, GitHub-derived fields shall be omitted silently (no visitor-facing error).
- **FR-050** (P1) The admin shall be able to trigger a manual refresh of GitHub data from the dashboard, limited to once per 5 minutes.

### 4.8 Admin: authentication and access (F-07, F-20)

- **FR-051** `/admin/login` shall authenticate with email and password via Supabase Auth.
- **FR-052** On success the system shall set the session in HttpOnly, Secure, SameSite=Lax cookies and redirect to the originally requested admin path or `/admin`.
- **FR-053** Every admin page render and every admin API request shall verify, on the server, that the session is valid and the user ID exists in `admin_users`; otherwise pages redirect to `/admin/login` (no session) or return 403 and end the session (session but not allow-listed).
- **FR-054** Login errors shall show one generic message ("Email or password is incorrect") regardless of which part failed.
- **FR-055** Login shall be rate-limited to 5 failed attempts per IP per 15 minutes and 20 per account per day.
- **FR-056** The admin shall be able to sign out from any admin page; sign-out invalidates the session server-side and clears cookies.
- **FR-057** Admin sessions shall expire after 7 days of inactivity and require re-authentication [DECISION].
- **FR-058** (P1) The admin shall be able to enrol a TOTP factor; once enrolled, login requires the TOTP code.

### 4.9 Admin: projects and case studies (F-08, F-11, F-17)

- **FR-059** The admin shall view all projects in a table with title, status, published state, featured flag, updated date; sortable by updated date and filterable by published state.
- **FR-060** The admin shall create a project with required title and slug (auto-generated from title, editable, unique, lowercase kebab-case, ≤ 80 chars); new projects default to `draft`.
- **FR-061** The admin shall edit project details: summary (≤ 200 chars), category, status, role, team size, period start/end, technologies (multi-select from skills), repository URL, `github_repo`, demo URL, other links (label + URL, ≤ 4), `links_note`, related projects (≤ 2), SEO title (≤ 60), SEO description (≤ 160), OG image (media).
- **FR-062** The admin shall add, edit, delete and set visibility of case-study sections, choosing a type from FR-019, with Markdown editor and live preview.
- **FR-063** The admin shall reorder sections and projects by drag-and-drop and by keyboard-accessible Move up/Move down buttons; order persists on save.
- **FR-064** The admin shall upload images (JPEG, PNG, WebP, AVIF; ≤ 8 MB; ≤ 6000 px on the longest side); the server shall verify MIME by file signature, strip metadata (EXIF/GPS), and generate WebP derivatives at 640, 1280 and 1920 px widths. SVG and other types shall be rejected.
- **FR-065** Each image shall require alt text (≤ 250 chars) unless marked decorative; images of kind `diagram` may also have a long description (Markdown, ≤ 4,000 chars).
- **FR-066** Projects shall have publication states `draft`, `published`, `archived`. Only `published` projects are publicly reachable; others return 404.
- **FR-067** The admin shall preview any project in its public layout via Next.js draft mode, with a fixed "Draft preview" bar showing "Exit preview" and "Publish".
- **FR-068** Publishing, unpublishing, editing a published project, or changing featured status shall revalidate the affected pages (`/`, `/projects`, `/projects/[slug]`, related projects, sitemap) so that changes are public within 60 seconds.
- **FR-069** Publishing shall be blocked with listed reasons if: summary is empty, no section is visible, cover media missing, or any image lacks alt text.
- **FR-070** The admin shall toggle featured status and set featured order; at most 4 projects can be featured at once.
- **FR-071** Deleting a project shall require typing its title to confirm; deletion removes its sections, media records and storage objects, and revalidates affected pages.
- **FR-072** (P1) The system shall record admin create/update/delete/publish actions in `activity_log` (actor, action, entity type, entity ID, timestamp, summary) and show the latest 10 on the dashboard.

### 4.10 Admin: experience, education, skills (F-08)

- **FR-073** The admin shall create, edit, delete, reorder and hide experience entries with fields: role, organisation, organisation URL, employment type (internship, part-time, full-time, freelance, volunteer), location, location type (on-site, remote, hybrid), start month, end month or current flag, description (Markdown ≤ 1,500), technologies.
- **FR-074** Setting "current role" shall clear and disable end month.
- **FR-075** The admin shall create, edit, delete, reorder and hide education entries: degree, field, institution, institution URL, start year, end year, expected flag, coursework (list of strings), description.
- **FR-076** The admin shall create, edit, delete, reorder and hide skill categories (name, order).
- **FR-077** The admin shall create, edit, delete, reorder and hide skills: name, slug, category, optional URL; a skill cannot be deleted while linked to projects or experience unless the admin confirms unlinking.
- **FR-078** Changes in FR-073–FR-077 shall revalidate `/`, `/about` and `/projects`.

### 4.11 Admin: messages (F-09)

- **FR-079** The dashboard shall show the count of unread messages and the 5 most recent unread.
- **FR-080** `/admin/messages` shall list messages newest first with sender, type, first 120 chars of message, received time and status; filters: Unread, Read, Archived, All; type filter; text search over name, email, company and message.
- **FR-081** Opening a message shall mark it read; the admin can mark it unread again.
- **FR-082** The admin shall archive and unarchive messages individually and in bulk (selected rows).
- **FR-083** The admin shall delete messages individually and in bulk after confirmation; deletion is permanent.
- **FR-084** The message view shall provide "Reply by email" (mailto with subject "Re: your message via haseebraza.dev [TBD domain]") and show notification status; failed notifications show "Resend notification".
- **FR-085** Messages older than 18 months shall be deleted automatically by a scheduled job unless archived with "keep" flag [DECISION: data minimisation].

### 4.12 Admin: settings (F-10, F-06)

- **FR-086** The admin shall edit, in grouped forms: identity (display name, role statement, status fields, location, short intro, bio, portrait), contact (public email, notification email, reply-time text), social links (GitHub, LinkedIn, others ≤ 4), SEO defaults (site title template, default description, default OG image), colophon text, certifications list, GitHub showcase repositories (P1).
- **FR-087** The admin shall set availability: one of `Open to internships`, `Open to junior roles`, `Open to freelance`, `Not looking`, with optional detail text (≤ 80 chars) and optional "available from" month.
- **FR-088** The admin shall manage "Currently exploring" items (2–5 items, each ≤ 120 chars, optional link); saving updates `currently_updated_at`.
- **FR-089** Every settings save shall validate against its group schema and revalidate all public pages.
- **FR-090** The admin shall upload resume PDFs (MIME `application/pdf` verified by signature, ≤ 5 MB) with a version label; the list shows label, upload date, size and current flag.
- **FR-091** The admin shall mark exactly one resume as current; marking another unmarks the previous one atomically.
- **FR-092** The admin shall delete non-current resume versions; the current version cannot be deleted until another is current.

### 4.13 SEO (F-12)

- **FR-093** Each public page shall output a unique `<title>`, meta description, canonical URL, Open Graph (title, description, type, url, image 1200×630) and Twitter card tags, using page-specific values or settings defaults.
- **FR-094** The system shall generate `/sitemap.xml` listing all public pages and published case studies with `lastmod` from `updated_at`, and `/robots.txt` allowing public routes and disallowing `/admin` and `/api`.
- **FR-095** The system shall output JSON-LD: `Person` (home, about), `ProfilePage` (about), `CreativeWork` or `SoftwareSourceCode` (case studies, with `codeRepository` when public), `BreadcrumbList` (case studies).
- **FR-096** The system shall generate an Open Graph image per case study (title, category, name on the design-system background) when the owner has not uploaded one.

### 4.14 Analytics (F-15, P1)

- **FR-097** (P1) The system shall record page views using a cookie-free analytics service (Vercel Web Analytics) without custom identifiers.
- **FR-098** (P1) Each `/resume` request shall increment a daily counter (`resume_downloads_daily`: date, count) without storing IP, user agent or referrer.
- **FR-099** (P1) The dashboard shall show resume downloads for the last 30 days and link to the analytics provider.

### 4.15 Portfolio assistant (F-14, P2, optional)

- **FR-100** (P2) When enabled in settings, a "Ask about my work" control shall open a side panel on public pages (not on mobile home first viewport).
- **FR-101** (P2) The panel shall show a short notice: answers are generated from the site's published content and may be wrong; for anything important, contact Haseeb.
- **FR-102** (P2) Visitors shall be able to send questions of 1–500 characters; up to 6 prior turns are sent as history.
- **FR-103** (P2) The server shall build context exclusively from published content (settings identity, about, experience, education, skills, published projects and sections) serialised as structured text with source labels.
- **FR-104** (P2) Answers shall cite the source pages used (links to `/projects/[slug]` or `/about#…`).
- **FR-105** (P2) When the context does not contain the answer, the assistant shall say so and suggest the contact page; it shall not speculate about personal details (age, salary, religion, relationships, address, phone).
- **FR-106** (P2) The endpoint shall be rate-limited to 10 requests per IP per 10 minutes and 50 per IP per day, and globally capped per day by a configurable budget; when the cap is reached the panel shows that the assistant is unavailable today and offers contact.
- **FR-107** (P2) Responses shall be streamed; a request shall time out after 20 seconds with a retry option.
- **FR-108** (P2) The system shall log question length, latency, token counts, refusal flag and error code; question text shall be stored only if the owner enables "Store questions for 30 days".
- **FR-109** (P2) The admin shall enable/disable the assistant and set the daily budget in settings.
- **FR-110** (P2) Provider calls shall go through an internal interface (`generateAnswer(context, history, question)`) so the LLM provider can be changed by configuration.

---

## 5. Non-functional requirements

### 5.1 Performance

- **NFR-001** Lighthouse mobile (lab, default throttling) Performance score ≥ 90 for `/`, `/projects`, one `/projects/[slug]` and `/about` at launch.
- **NFR-002** Largest Contentful Paint ≤ 2.5 s, Cumulative Layout Shift ≤ 0.1, Interaction to Next Paint ≤ 200 ms at the 75th percentile (field data once available; lab proxies before).
- **NFR-003** Public pages shall not wait on any third-party API at request time; GitHub, analytics and assistant calls are cached or deferred.
- **NFR-004** JavaScript shipped to `/` shall be ≤ 120 KB gzipped (excluding Turnstile, which loads only on contact forms when they enter the viewport).
- **NFR-005** Fonts shall be self-hosted via `next/font`, subset to Latin, using `font-display: swap`, at most 2 families and 4 font files on public pages.
- **NFR-006** Images shall be served in WebP/AVIF at responsive widths with explicit width and height.
- **NFR-007** Admin list pages shall return within 1 s server time for up to 1,000 rows.
- **NFR-008** The contact endpoint shall respond within 3 s at p95 excluding email delivery (email sent after response or with a 5 s timeout).

### 5.2 SEO and best practices

- **NFR-009** Every public page shall return HTTP 200 with server-rendered content readable without JavaScript.
- **NFR-010** Lighthouse SEO ≥ 95 and Best Practices ≥ 95 on the pages in NFR-001.
- **NFR-011** No broken internal links (automated link check in CI).
- **NFR-012** URLs are lowercase, hyphenated, without trailing slash; one canonical host (redirect `www` or apex consistently [TBD]).

### 5.3 Responsiveness

- **NFR-013** Layouts shall work without horizontal page scroll from 320 px to 2560 px width.
- **NFR-014** Defined breakpoints: 640, 768, 1024, 1280 px (UI_UX §6).
- **NFR-015** Touch targets ≥ 44×44 px on coarse pointers; ≥ 24×24 px elsewhere.
- **NFR-016** Text inputs use ≥ 16 px font size on mobile.

### 5.4 Browser compatibility

- **NFR-017** Support the last 2 versions of Chrome, Edge, Firefox, Safari (macOS and iOS) and Samsung Internet.
- **NFR-018** Core content (text, links, images) works when JavaScript fails; interactive enhancements degrade gracefully.
- **NFR-019** No reliance on features without support in those browsers unless behind `@supports` with fallback.

### 5.5 Accessibility

- **NFR-020** Conform to WCAG 2.2 level AA.
- **NFR-021** All interactive controls are keyboard operable in logical order with a visible focus indicator (2 px outline, ≥ 3:1 contrast against adjacent colours).
- **NFR-022** Text contrast ≥ 4.5:1 (≥ 3:1 for text ≥ 24 px or ≥ 19 px bold); UI component boundaries ≥ 3:1.
- **NFR-023** A "Skip to content" link is the first focusable element on every page.
- **NFR-024** Headings form a correct hierarchy with one `h1` per page.
- **NFR-025** All images have appropriate alt text or are marked decorative; diagrams have a text description.
- **NFR-026** Motion respects `prefers-reduced-motion: reduce` by removing non-essential animation.
- **NFR-027** Form errors are announced (live region) and associated with fields (`aria-describedby`).
- **NFR-028** Dialogs, menus and the assistant panel follow WAI-ARIA APG patterns (focus trap, Escape, return focus).
- **NFR-029** Zoom to 200% and text spacing overrides do not cause loss of content or function; zoom is never disabled.

### 5.6 Security (detail in §9)

- **NFR-030** All traffic over HTTPS with HSTS (max-age ≥ 1 year after launch stabilises).
- **NFR-031** Admin operations require server-side authorisation on every request (no client-only checks).
- **NFR-032** No secret is exposed to the browser; only variables prefixed `NEXT_PUBLIC_` reach the client and none of them are secrets.
- **NFR-033** All inputs validated with shared Zod schemas on the server.
- **NFR-034** Security headers: Content-Security-Policy (nonce-based scripts), X-Content-Type-Options, Referrer-Policy `strict-origin-when-cross-origin`, Permissions-Policy (camera, microphone, geolocation disabled), frame-ancestors `none`.
- **NFR-035** Dependencies scanned in CI (`npm audit --audit-level=high` and GitHub Dependabot); Next.js security releases applied within 7 days.
- **NFR-036** Error responses never include stack traces, SQL or internal identifiers beyond a request ID.

### 5.7 Privacy

- **NFR-040** No advertising or cross-site tracking cookies; the public site sets no cookies except those required by Turnstile when the form loads.
- **NFR-041** Personal data collected is limited to what a visitor types into the contact form; IP addresses are used transiently for rate limiting and stored only as salted hashes with 24-hour expiry.
- **NFR-042** A short privacy note on `/contact` states what is stored, why, for how long (FR-085), and how to ask for deletion.
- **NFR-043** The owner's phone number shall not be published on the site [DECISION].
- **NFR-044** Assistant logs follow FR-108; no question text stored by default.

### 5.8 Reliability and availability

- **NFR-045** Public pages remain available (from the static cache) if the database is unavailable; only the contact form and admin are affected.
- **NFR-046** If the contact API cannot reach the database, the form shows the error from FR-040 with the email alternative.
- **NFR-047** Database backed up daily; backups retained 30 days; restore tested before launch and monthly after (SYSTEM_ARCHITECTURE §14).
- **NFR-048** Target availability follows Vercel and Supabase service levels; no custom SLA [DECISION].
- **NFR-049** A daily scheduled job keeps the Supabase Free project active while on the Free plan.

### 5.9 Maintainability and code quality

- **NFR-050** TypeScript `strict` mode; no `any` without an explanatory comment.
- **NFR-051** ESLint and Prettier run in CI; CI blocks merge on lint, type or test failure.
- **NFR-052** Database changes only through versioned Drizzle migrations committed to the repository.
- **NFR-053** Domain logic (validation, services) lives in `src/server/` modules independent of route handlers, unit-tested.
- **NFR-054** Design tokens defined once as CSS variables; no raw hex values in components.
- **NFR-055** README documents setup, environment variables and deployment in under 15 steps.
- **NFR-056** Test coverage ≥ 80% lines for `src/server/` services and validation schemas; UI coverage via E2E flows (§13).
- **NFR-057** Each content type can be added or changed by editing one schema file, one migration, one service and one admin form.

### 5.10 Scalability

- **NFR-058** Static rendering and CDN caching shall allow traffic spikes (e.g. a shared LinkedIn post) without database load proportional to visits.
- **NFR-059** The schema supports at least 200 projects, 5,000 messages and 2,000 media items without redesign.

### 5.11 Usability

- **NFR-060** A first-time visitor can reach any case study from `/` in ≤ 2 clicks and the contact form in ≤ 1.
- **NFR-061** The owner can complete the publish flow (US-11) without documentation.
- **NFR-062** Admin forms warn before leaving with unsaved changes.
- **NFR-063** Admin destructive actions require confirmation; bulk deletes show the count.
- **NFR-064** Copy follows the content style rules (PRD §17); no emojis in UI.

---

## 6. User flows

### 6.1 Visitor flow

```mermaid
flowchart TD
  L[Land on / from LinkedIn, GitHub or search] --> H[Read hero and status line]
  H --> W{Interested?}
  W -- no --> X[Leave]
  W -- yes --> F[Scan featured projects]
  F --> C[Open case study]
  C --> R[Read header block and sections]
  R --> G{Wants code or demo?}
  G -- yes --> GH[Open repository or demo in new tab]
  G -- no --> N[Next project or back to Work]
  GH --> CT[Contact block at end of case study]
  N --> CT
  CT --> CF[Contact form or copy email]
```

### 6.2 Recruiter flow

1. Lands on `/` → reads role statement and availability.
2. Scrolls to selected work → opens one case study header, skims stack and role.
3. Opens `/about#experience` from header nav → checks dates and organisations.
4. Selects "Resume" in header → PDF opens via `/resume`.
5. Uses "Contact" → submits form with type "Job or internship" → sees confirmation.

### 6.3 Admin publish flow

```mermaid
flowchart TD
  A[/admin/login/] --> B[Dashboard]
  B --> C[New project]
  C --> D[Details: title, slug, summary, role, stack, links]
  D --> E[Save draft]
  E --> F[Media: upload cover and diagrams with alt text]
  F --> G[Sections: add, write Markdown, reorder]
  G --> H[Preview in draft mode]
  H --> I{Ready?}
  I -- no --> G
  I -- yes --> J[Publish]
  J --> K{Publish checks pass? FR-069}
  K -- no --> L[Show blocking reasons] --> G
  K -- yes --> M[Status published, revalidate pages]
  M --> N[Open public URL to verify]
```

### 6.4 Contact flow

```mermaid
sequenceDiagram
  participant V as Visitor browser
  participant T as Turnstile
  participant A as /api/v1/public/contact
  participant DB as Postgres
  participant R as Resend
  V->>T: Widget challenge (on form view)
  T-->>V: Token
  V->>V: Client validation (Zod)
  V->>A: POST form + token
  A->>A: Rate limit check by hashed IP
  A->>A: Honeypot check, schema validation
  A->>T: Siteverify(token)
  T-->>A: success
  A->>DB: INSERT messages (unread)
  A-->>V: 201 Created
  A->>R: Send owner notification (after response)
  R-->>A: id or error
  A->>DB: UPDATE notification_status
```

### 6.5 Portfolio assistant flow (P2)

```mermaid
flowchart LR
  Q[Visitor question] --> V[Validate length, rate limit, budget]
  V -->|rejected| E[Show limit message and contact link]
  V --> C[Load cached context bundle of published content]
  C --> P[Build prompt: rules + context + history + question]
  P --> M[LLM provider via adapter]
  M --> S[Stream answer with source links]
  S --> Lg[Log metadata only]
```

---

## 7. Database requirements

Full schema in DATABASE_SCHEMA.md. Requirements:

- **DB-01** PostgreSQL 15+ (Supabase-managed).
- **DB-02** Tables: `admin_users`, `projects`, `project_sections`, `project_media`, `project_related`, `skill_categories`, `skills`, `project_skills`, `experience`, `experience_skills`, `education`, `messages`, `site_settings`, `resumes`, `rate_limit_buckets`, `system_heartbeat`; P1: `github_repo_cache`, `activity_log`, `resume_downloads_daily`; P2: `assistant_requests`.
- **DB-03** RLS enabled on every table; no policies granting the `anon` or `authenticated` roles direct access, because all access goes through the server using a privileged connection (defence in depth if a key leaks).
- **DB-04** Timestamps stored as `timestamptz` in UTC; displayed in the visitor's locale, admin displays Asia/Karachi.
- **DB-05** Foreign keys enforce ownership: deleting a project cascades to sections, media and joins.

## 8. API requirements

Full contract in API_SPECIFICATION.md. Requirements:

- **API-01** REST over HTTPS under `/api/v1`, JSON bodies, except multipart for uploads.
- **API-02** Public read endpoints return only published, visible data.
- **API-03** Admin endpoints require a valid allow-listed session (FR-053) and same-origin requests (Origin header check) for all non-GET methods.
- **API-04** Uniform error envelope `{ "error": { "code", "message", "fields?", "requestId" } }`.
- **API-05** Every request body and query validated by Zod schemas shared with the admin forms.

## 9. Security requirements

Realistic for a single-owner personal site. Each item names the threat it addresses.

| ID | Requirement | Threat |
|---|---|---|
| SEC-01 | Supabase Auth email/password; password ≥ 14 chars, generated by a password manager | Credential guessing |
| SEC-02 | Allow-list check in `admin_users` on every admin request (FR-053) | Any Supabase user reaching admin |
| SEC-03 | Disable public sign-ups in Supabase Auth settings | Account creation by strangers |
| SEC-04 | Session cookies HttpOnly, Secure, SameSite=Lax; refreshed by Supabase SSR helpers in middleware | Session theft via XSS, CSRF |
| SEC-05 | Origin/Host match check on all state-changing admin requests; reject missing Origin | CSRF |
| SEC-06 | Login and contact rate limits (FR-038, FR-055) using hashed IP buckets in Postgres | Brute force, spam |
| SEC-07 | Zod validation of every input; length limits on all strings | Injection, resource abuse |
| SEC-08 | Drizzle parameterised queries only; raw SQL forbidden except in migrations | SQL injection |
| SEC-09 | Markdown rendered with raw HTML disabled and output sanitised (allow-list of tags/attributes; links get `rel="noopener noreferrer"` when external) | Stored XSS |
| SEC-10 | CSP with nonces; no `unsafe-inline` scripts; Turnstile and analytics domains allow-listed | XSS impact reduction |
| SEC-11 | Uploads: signature-based MIME check, size limits, re-encode images (strips EXIF and any embedded payload), reject SVG/HTML, random object names, storage bucket write access only via server | Malicious files, metadata leaks |
| SEC-12 | Resume bucket private, served only through `/resume` with a 10-minute signed URL; processed images stored under random UUID paths that are not listed or linked anywhere public until the project is published (SYSTEM_ARCHITECTURE §8) | Leaking unpublished work or old resumes |
| SEC-13 | Secrets only in Vercel environment variables (Production/Preview separated); `.env*` git-ignored; service-role key never in client bundles (enforced with `server-only` imports) | Secret leakage |
| SEC-14 | Errors logged server-side with request ID; visitors see generic messages | Information disclosure |
| SEC-15 | Admin pages send `X-Robots-Tag: noindex` and `Cache-Control: no-store` | Indexing / caching private pages |
| SEC-16 | (P2) Assistant: system rules placed outside user content, user text delimited and treated as data, no tools or URLs fetched, output rendered as plain text with link allow-list to own domain | Prompt injection, data exfiltration |
| SEC-17 | (P2) Assistant budget cap and per-IP limits (FR-106) | Cost abuse |
| SEC-18 | Daily encrypted backups (NFR-047); backup storage access limited to the owner | Data loss |
| SEC-19 | (P1) TOTP MFA for admin (FR-058) | Stolen password |
| SEC-20 | Dependabot and `npm audit` in CI; lockfile committed | Supply-chain vulnerabilities |

Not included, with reason: WAF rules beyond Vercel defaults (no meaningful attack surface beyond forms); SSO/SAML (single user); field-level encryption (contact messages are low sensitivity and RLS + server-only access suffices); penetration test (cost; replaced by checklist in §13.7).

## 10. Integration requirements

| Integration | Direction | Requirement | Failure behaviour |
|---|---|---|---|
| Supabase Auth | Server ↔ Supabase | SSR cookie session via `@supabase/ssr` | Admin unavailable; public site unaffected |
| Supabase Postgres | Server → DB | Pooled connection (transaction pooler) for serverless | Public pages served from cache (NFR-045) |
| Supabase Storage | Server → Storage | Upload via service role; public URLs for published media | Upload fails with message; no partial records (transaction + cleanup) |
| Resend | Server → Resend | Verified sending domain [TBD]; 5 s timeout | FR-037 |
| Cloudflare Turnstile | Browser + server | Managed widget; server Siteverify | Form shows "Verification failed, try again" |
| GitHub REST (P1) | Server → GitHub | Fine-grained token with public repository read only | FR-049 |
| Vercel Web Analytics (P1) | Browser → Vercel | Script loaded after interaction-ready | Silent |
| LLM provider (P2) | Server → provider | Adapter (FR-110); 20 s timeout | FR-107 message |

## 11. Validation requirements

| Field | Rule |
|---|---|
| Slug | `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 3–80 chars, unique per table |
| URLs | `https://` only (allow `http://` for localhost in dev), ≤ 2,048 chars |
| `github_repo` | `^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$` |
| Email | RFC 5322 practical subset via Zod `email()`, ≤ 254, lowercased for storage |
| Month fields | `YYYY-MM`, end ≥ start |
| Markdown | ≤ 20,000 chars per section |
| Text | Trimmed; control characters removed; Unicode normalised NFC |
| Images | FR-064 |
| PDF | FR-090 |
| Arrays | Technologies ≤ 12 per project; coursework ≤ 15; links ≤ 4 |

## 12. Error handling

| Situation | Visitor sees | Owner sees | Logged |
|---|---|---|---|
| Unknown route / unpublished slug | 404 page with links | Same | No |
| Server error on public page | Error page with retry and links | Same + request ID | Yes, error level |
| Contact validation error | Inline field errors | — | No |
| Contact rate limit | "You've sent several messages recently. Try again in about an hour, or email me directly at …" | — | Yes, info |
| Turnstile failure | "Verification didn't complete. Please try again." | — | Yes, warn |
| DB unavailable on contact | FR-040 | — | Yes, error |
| Admin save conflict (stale `updated_at`) | — | "This item changed since you opened it. Reload to see the latest version." | Yes, info |
| Admin upload rejected | — | Specific reason (type, size, dimensions) | Yes, info |
| GitHub failure | Nothing visible | Dashboard shows last refresh time and error | Yes, warn |

## 13. Testing requirements

### 13.1 Unit (Vitest)

Zod schemas (valid and invalid cases for every field in §11); slug generation; Markdown renderer sanitisation (script tags, `javascript:` URLs, event handlers stripped); status line composer (FR-003); featured fallback (FR-004); publish checks (FR-069); rate-limit bucket logic; resume current-flag swap; GitHub mapper and fallback (P1); assistant context builder and refusal rules (P2).

### 13.2 Integration (Vitest + local Supabase via Docker)

Services against a real Postgres: project CRUD with cascade delete; reorder persistence; publish revalidation calls (mocked `revalidateTag`); message lifecycle; settings group save; resume swap atomicity; migrations apply cleanly from empty.

### 13.3 API

For each endpoint in API_SPECIFICATION: success, validation failure (422), unauthenticated (401), non-allow-listed (403), cross-origin mutation (403), not found (404), rate limited (429). Contract tests compare responses to Zod response schemas.

### 13.4 End-to-end (Playwright)

| ID | Flow |
|---|---|
| E2E-01 | Visitor: home → featured project → case study → contact submit (Turnstile test keys) → confirmation |
| E2E-02 | Recruiter: home → about experience → resume download returns PDF |
| E2E-03 | Work filters: select tech, URL updates, reload persists, clear resets |
| E2E-04 | Admin: login → create draft → upload image → add 2 sections → preview → publish → public page visible |
| E2E-05 | Admin: unpublish → public page 404 |
| E2E-06 | Admin: message read/unread/archive/delete |
| E2E-07 | Auth: unauthenticated `/admin/projects` redirects to login; non-allow-listed account gets 403 |
| E2E-08 | Mobile viewport 360×740 runs E2E-01 and E2E-02 |
| E2E-09 | Keyboard-only run of E2E-01 (no mouse events) |

### 13.5 Accessibility

axe-core via Playwright on all public pages and admin key screens (zero serious/critical); manual screen-reader pass with NVDA + Firefox and VoiceOver + Safari iOS on home, case study, contact; reduced-motion check; 200% zoom check.

### 13.6 Responsive and cross-browser

Visual review at 320, 360, 390, 768, 1024, 1280, 1440, 1920 px; Playwright projects for Chromium, Firefox, WebKit; one real-device check on a mid-range Android phone.

### 13.7 Security

Checklist run before launch: auth bypass attempts on every admin endpoint; CSRF attempt from another origin; XSS payloads in every text field and Markdown; upload of SVG, HTML renamed to `.png`, oversized file, polyglot JPEG; rate-limit verification; secret scan of client bundle (`grep` for key prefixes in `.next/static`); headers checked with securityheaders.com; dependency audit clean of high/critical.

### 13.8 Performance

Lighthouse CI on preview deployments for NFR-001/NFR-010 pages, failing the check below thresholds; bundle size check for NFR-004.

### 13.9 Deployment verification

After each production deploy: smoke test (home 200, a case study 200, `/resume` 302, contact test message in a designated test mode, admin login page 200), sitemap reachable, no console errors on home.

## 14. Deployment requirements

- **DEP-01** Git-based deploys on Vercel: `main` → production; pull requests → preview deployments with a separate Supabase project (or branch) and Turnstile test keys.
- **DEP-02** Migrations run in CI against preview DB on PR and against production on merge, before the Vercel deploy is promoted.
- **DEP-03** Environment variables per SYSTEM_ARCHITECTURE §13; validated at boot with Zod, failing the build if missing.
- **DEP-04** Rollback = promote previous Vercel deployment; migrations are written forward-compatible (expand, then contract in a later release).
- **DEP-05** Scheduled jobs (Vercel Cron, daily): Supabase keep-alive, message retention (FR-085), rate-limit bucket cleanup; GitHub Actions (daily): database backup.

## 15. Acceptance criteria (release level)

The MVP is accepted when:

1. All P0 FRs pass their tests in §13.
2. NFR-001, NFR-010, NFR-020–NFR-029 verified and recorded.
3. Security checklist §13.7 completed with no open high-severity items.
4. Content checklist (PRD §17) complete; all CONF items for published content resolved.
5. Backup restore performed once successfully.
6. Owner completes US-11 unaided on production.

## 16. Traceability summary

| Feature | FR range | Key NFR | Tests |
|---|---|---|---|
| F-01 Home | FR-001–012 | NFR-001–006, 020–029 | E2E-01, 08, 09 |
| F-02 Work | FR-013–015 | NFR-060 | E2E-03 |
| F-03 Case study | FR-016–024 | NFR-006, 025 | E2E-01 |
| F-04 About | FR-025–030 | NFR-024 | E2E-02 |
| F-05 Contact | FR-031–040 | NFR-008, 041, 042 | E2E-01, API |
| F-06 Resume | FR-041–044, 090–092 | — | E2E-02 |
| F-07 Auth | FR-051–058 | NFR-030–036 | E2E-07, §13.7 |
| F-08 Content admin | FR-059–078 | NFR-061–063 | E2E-04, 05 |
| F-09 Messages | FR-079–085 | NFR-041 | E2E-06 |
| F-10 Settings | FR-086–089 | — | Integration |
| F-12 SEO | FR-093–096 | NFR-009–012 | Lighthouse |
| F-13 GitHub (P1) | FR-045–050 | NFR-003 | Unit, integration |
| F-15 Analytics (P1) | FR-097–099 | NFR-040 | Integration |
| F-14 Assistant (P2) | FR-100–110 | NFR-044, SEC-16–17 | Unit, eval set |
