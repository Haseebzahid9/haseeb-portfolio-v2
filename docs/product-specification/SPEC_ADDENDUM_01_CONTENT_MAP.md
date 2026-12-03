# Spec Addendum 01: Full content map (frontend + admin)

| Field | Value |
|---|---|
| Document | SPEC_ADDENDUM_01_CONTENT_MAP.md |
| Date | 2 December 2026 |
| Status | Approved by owner. **Overrides the other documents where they differ.** |
| Adds | FR-111 to FR-125, table `certifications`, settings keys `home_sections`, `footer`, `navigation` |

Owner requests in this addendum:
1. The main navigation and pages use the word **Projects** (route `/projects`), not "Work".
2. The site shows: name, home, about, real projects, internships, education, certificates, technologies, and the CV displayed properly on its own page.
3. The page ends with a contact section (name, email, message form) and a footer with name, email and icons.
4. **Everything shown on the frontend is editable in the admin**, without code changes.

---

## 1. Changes to earlier documents

| Earlier spec | Now |
|---|---|
| Route `/work`, `/work/[slug]`, anchor `#work`, nav label "Work" | Route `/projects`, `/projects/[slug]`, anchor `#projects`, nav label "Projects". `/work` and `/work/*` permanently redirect (308) to the new paths. |
| `/resume` = redirect to PDF (FR-041) | `/resume` = a real page that displays the CV (FR-116). The file itself is served at `/resume/download` (old FR-041 behaviour moves there). |
| Skills only on `/about` (UI_UX §8 decision) | A compact **Technologies** section is added to the home page (FR-113), still grouped text with no bars, percentages or logo walls. |
| Experience summary on home shows 2 entries in one line each | Home shows full **Internships / experience** entries (FR-114). |
| Certifications stored in `site_settings` | Stored in a new `certifications` table with optional certificate image (FR-117, FR-124). |
| Contact block on home links to `/contact` | Home contact section contains the actual form (FR-119). `/contact` remains as a standalone page with the same form. |
| Footer: text links | Footer adds labelled icons for GitHub, LinkedIn and Email (FR-120). |
| Icons: Lucide only | Lucide for interface icons; **Simple Icons** (`simple-icons` package, monochrome) for the GitHub and LinkedIn brand marks, because Lucide does not ship brand logos. |

---

## 2. Navigation (FR-111)

**FR-111** The header shall show the wordmark "Haseeb Raza" (link to `/`) and these items, in this order, each editable in admin (label, visibility, order):

| Label | Target | Notes |
|---|---|---|
| Home | `/` | |
| About | `/about` | |
| Projects | `/projects` | |
| Experience | `/#experience` | Scrolls to section on home |
| Certificates | `/#certificates` | Scrolls to section on home |
| Resume | `/resume` | CV page |
| Contact | `/#contact` | Shown as the secondary button |

Desktop (≥ 1024 px): all items inline. 768–1023 px: Home, About, Projects, Resume, Contact inline; Experience and Certificates move into a "More" menu. < 768 px: menu sheet with all items. Active state: `aria-current` and underline for page routes; on `/`, the section in view is marked as active (IntersectionObserver), without animation.

---

## 3. Home page: final section list and content

Order is the default; the admin can hide sections and change order (FR-121). Each section heading and short intro line is editable.

| # | Section (anchor) | What it shows | Data source (admin screen) |
|---|---|---|---|
| 1 | Hero (`#top`) | Name; hero statement "I build web applications from the database up."; one-paragraph intro; status column: Studying (BS Computer Science, FAST-NUCES), Graduating (2027), Based in (Lahore, Pakistan), Availability (internships, junior roles, freelance); buttons **View projects** and **Contact**; small text links to GitHub, LinkedIn and Download CV with icons | Settings → Identity, Availability, Social |
| 2 | Projects (`#projects`) | Up to 4 featured **real** projects: lead entry + row entries; each with title, summary, category, status (shape + text), period, my role, 4 main technologies, cover diagram or screenshot, links to GitHub and live demo with icons, "Read case study"; then "All projects (N)" link | Projects |
| 3 | About (`#about`) | Short intro (≤ 600 chars), portrait (optional here, required on `/about`), link "More about me" | Settings → Identity |
| 4 | Experience (`#experience`) | All visible experience entries, newest first: role, organisation (linked), type (Internship), location, dates, 2–3 bullet points of what I did, technologies used as plain text | Experience |
| 5 | Education (`#education`) | BS Computer Science, FAST-NUCES, 2023–2027, relevant coursework list | Education |
| 6 | Technologies (`#technologies`) | Skills grouped by category (Languages, Frontend, Backend, Databases, AI/ML, Tools); each item plain text; items used in a published project show a small "used in N projects" link on hover/focus | Skills |
| 7 | Certificates (`#certificates`) | Each certificate: name, issuer, year, optional credential ID, "View certificate" link (opens image in viewer or external credential URL) | Certificates |
| 8 | Currently exploring (`#now`) | 2–5 lines + "Updated Month YYYY" | Settings → Currently |
| 9 | Contact (`#contact`) | Heading, one sentence, email with Copy button, icons + labels for Email, LinkedIn, GitHub, and the **contact form: Name, Email, Message** (+ optional enquiry type and company), Turnstile, Send message | Settings → Contact, Social; messages go to Messages |
| 10 | Footer | See §6 | Settings → Footer, Social, Navigation |

Layout notes for the new or changed sections (design tokens and grid from UI_UX §6–§7):

- **Experience:** each entry is a row on `lg+`: dates columns 1–3 (`small`, tabular numerals), role + organisation + type/location columns 4–9, technologies columns 10–12; bullets beneath role at `body`. On mobile: stacked. Entries separated by `rule` lines. No timeline dots.
- **Education:** single entry block in the same row structure; coursework as an inline comma-separated list.
- **Technologies:** category name columns 1–3 (`label`, `ink-3`); items columns 4–12 as a wrapping list of text chips without borders (`body`, `ink`, 8 px gap). No logos, bars, levels or percentages (UI_UX §16 still applies).
- **Certificates:** a two-column list on `md+` (one on mobile). Each item: name (`subheading`), issuer and year (`small`, `ink-2`), credential link with external-link icon. If an image exists, a small 4:3 thumbnail (sunken mat, 96 px wide) sits left of the text and opens a full-size dialog viewer (Escape to close).
- **Contact:** on `lg+` two columns: left (cols 1–5) heading, sentence, email + copy, icon links; right (cols 7–12) the form. Mobile: stacked, form last.

---

## 4. Other public pages

| Page | Content | Admin source |
|---|---|---|
| `/about` | Full bio, portrait, experience (full), education, technologies (full), certificates (full), currently exploring, colophon ("How this site is built") | Identity, Experience, Education, Skills, Certificates, Currently, Colophon |
| `/projects` | All published projects with filters (technology, category, status), "Other work" list of smaller projects | Projects, Settings → Projects page |
| `/projects/[slug]` | Case study (unchanged from SRS FR-016–FR-024) | Projects → sections, media, SEO |
| `/resume` | CV page (§5) | Resume |
| `/contact` | Same contact section as home, plus privacy note | Contact, Privacy note |
| 404 / error | Short message + links | Settings → System messages |

---

## 5. CV page `/resume` (FR-116)

**FR-116** `/resume` shall be a public page that displays the current CV:

- Heading "Resume" (editable), "Last updated Month YYYY" (from upload date), and buttons **Download PDF** (to `/resume/download`) and **Open in new tab**.
- The PDF is rendered inside the page with **pdf.js** (`pdfjs-dist`, loaded only on this route): each page drawn at the content width (max 860 px), with page numbers ("Page 1 of 2"), and zoom controls (Fit width, +, −) on `md+`. Text layer enabled so the CV text is selectable and searchable.
- Mobile: pages render at full screen width, no zoom controls; pinch zoom works natively.
- Loading state: grey page-shaped placeholder with "Loading resume…"; failure state: message plus the Download button.
- Accessibility: the page also includes a visually hidden link "Download the resume as PDF"; the canvas pages have `role="img"` with `aria-label="Resume page N"`; the text layer is exposed to screen readers.
- SEO: `/resume` is indexable with title "Resume of Haseeb Raza"; `/resume/download` sends `X-Robots-Tag: noindex`.
- **FR-116a** `/resume/download` responds 302 to a 10-minute signed URL with filename `Haseeb-Raza-Resume.pdf` (former FR-041/042 behaviour). The viewer loads the PDF through the same signed URL obtained by the page at request time (dynamic route, no static caching of the URL).

---

## 6. Footer (FR-120)

**FR-120** The footer on every public page shall contain:

| Area | Content |
|---|---|
| Left | Name "Haseeb Raza", role line "Full-stack developer, leaning backend and data, building with AI", location "Lahore, Pakistan" |
| Middle | Navigation links (same items as header) |
| Right | **Email** `haseebzahid4998@gmail.com` (mailto link with mail icon), **GitHub** icon + "GitHub", **LinkedIn** icon + "LinkedIn", **Download CV** icon + label |
| Bottom row | "© 2026 Haseeb Raza" (year automatic), "How this site is built" link |

Icons: 20 px, `ink-2`, hover `accent`; every icon has a visible text label beside it (not icon-only), external links open in a new tab with "(opens in new tab)" for screen readers. Footer background: `sunken` (`#DCE4EF`) with a top `rule` border, so it reads as the page's end. All footer text and links editable (Settings → Footer, Social, Navigation).

The contact form is not repeated inside the footer; it sits in the Contact section directly above the footer on the home page and on `/contact`.

---

## 7. New functional requirements

- **FR-111** Navigation items as in §2, editable (label, visibility, order).
- **FR-112** `/work` and `/work/*` shall 308-redirect to `/projects` and `/projects/*`; all internal links, sitemap and JSON-LD use `/projects`.
- **FR-113** The home page shall include the Technologies section (§3 #6) from visible skills grouped by visible categories.
- **FR-114** The home page shall include the Experience section with all visible entries and their bullet points and technologies.
- **FR-115** The home page shall include the Education section with visible education entries and coursework.
- **FR-116** CV page as specified in §5 (with FR-116a download route).
- **FR-117** The home page and `/about` shall include the Certificates section from visible rows in `certifications`, ordered by `sort_order`.
- **FR-118** Certificate images shall open in an accessible dialog viewer (focus trap, Escape closes, alt text required).
- **FR-119** The home page Contact section shall contain the full contact form (FR-031–FR-040 apply unchanged).
- **FR-120** Footer as specified in §6.
- **FR-121** The admin shall manage home sections: for each section, visibility toggle, heading text (≤ 60), optional intro line (≤ 160), and order (drag and keyboard Move up/down). The hero always stays first and the contact section always stays last.
- **FR-122** The admin shall manage navigation items (label ≤ 20, visibility, order) and footer content (role line, location line, link list visibility).
- **FR-123** The admin shall manage social links with a fixed icon set: GitHub, LinkedIn, Email, Website, X, Other (Other uses a generic link icon).
- **FR-124** The admin shall create, edit, delete, reorder and hide certificates: name (≤ 120), issuer (≤ 120), issue month (optional), credential ID (optional, ≤ 80), credential URL (optional https), description (optional, ≤ 300), image (optional; same upload rules as FR-064; alt text required if image present).
- **FR-125** Every text, link, image and list visible on public pages shall be editable in the admin, except fixed interface labels (button verbs such as "Send message", "Download PDF", form field labels, error messages), which live in code. The content map in §8 is the acceptance checklist for this requirement.

All new requirements are **P0** (launch scope).

---

## 8. Admin: what edits what (acceptance checklist for FR-125)

| Frontend item | Admin location | Fields |
|---|---|---|
| Wordmark / name | Settings → Identity | Display name |
| Hero statement, intro paragraph | Settings → Identity | Role statement, intro |
| Status column | Settings → Identity, Availability | Programme, institution ("FAST-NUCES"), graduation year, location, availability state, detail, available-from |
| Hero links (GitHub, LinkedIn, CV) | Settings → Social; Resume | URLs, visibility |
| Navigation items | Settings → Navigation | Label, visibility, order |
| Home section headings, intros, visibility, order | Settings → Home sections | Per section |
| Projects (home + `/projects` + case studies) | Projects | All fields in FR-061, sections, media, featured, order, publish state, SEO |
| "Other work" list | Projects (category or "show in other work" flag) | Title, one line, repo URL, language, year |
| About intro, bio, portrait, colophon | Settings → Identity, Colophon | Text, image + alt |
| Experience / internships | Experience | Role, organisation, URL, type, location, dates, current, bullets (Markdown list), technologies, visibility, order |
| Education | Education | Degree, field, institution, years, coursework, description, visibility, order |
| Technologies | Skills | Categories (name, order, visibility), skills (name, category, URL, order, visibility) |
| Certificates | Certificates | FR-124 fields |
| Currently exploring | Settings → Currently | Items, links |
| CV page | Resume | Upload, label, set current, page heading, download filename |
| Contact section text, email, reply time | Settings → Contact | Heading, sentence, public email, notification email, reply-time text |
| Social icons and links | Settings → Social | Platform, URL, label, visibility, order |
| Privacy note on contact | Settings → Contact | Text |
| Footer | Settings → Footer | Role line, location line, which links show |
| SEO titles, descriptions, OG images | Settings → SEO; Projects → SEO | Templates, defaults, per page |
| 404 / error message text | Settings → System messages | Two short texts |
| Contact messages received | Messages | Read, unread, archive, delete, search, reply by email |

Admin sidebar becomes: Dashboard, Projects, Experience, Education, Skills, Certificates, Resume, Messages, Settings (Identity, Availability, Home sections, Navigation, Social, Contact, Currently, Footer, Colophon, SEO, System messages).

---

## 9. Data changes

### New table `certifications` (replaces `site_settings.certifications`)

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `name` | text | no | | ≤ 120 |
| `issuer` | text | no | | ≤ 120 |
| `issue_month` | date | yes | | first of month |
| `credential_id` | text | yes | | ≤ 80 |
| `credential_url` | text | yes | | https |
| `description` | text | yes | | ≤ 300 |
| `image_base` | text | yes | | storage path base in `media` bucket (`certificates/{id}/{uuid}`) |
| `image_width`, `image_height` | integer | yes | | required when `image_base` set |
| `image_alt` | text | yes | | CHECK `image_base is null or image_alt is not null` |
| `sort_order` | integer | no | 0 | |
| `is_visible` | boolean | no | true | |
| `created_at`, `updated_at` | timestamptz | no | now() | |

Seed with the four certificates from the CV (names and issuers only; years left null until confirmed).

### Other schema changes

- `experience.description_md` holds the bullet points as a Markdown list (no change in type; limit stays 1,500 chars).
- `projects`: add `show_in_other_work boolean not null default false` and `other_work_line text null (≤ 140)` for the "Other work" list.
- `site_settings.key` CHECK list: add `home_sections`, `navigation`, `footer`, `system_messages`, `privacy`; remove `certifications`.

```ts
home_sections: { order: SectionKey[], sections: Record<SectionKey, { visible: boolean, heading: string, intro?: string }> }
// SectionKey = 'projects'|'about'|'experience'|'education'|'technologies'|'certificates'|'currently' (hero first, contact last are fixed)
navigation: { items: { key: 'home'|'about'|'projects'|'experience'|'certificates'|'resume'|'contact', label: string, visible: boolean }[] }
footer: { roleLine: string, locationLine: string, showNav: boolean, showCvLink: boolean }
social: { items: { platform: 'github'|'linkedin'|'email'|'website'|'x'|'other', label: string, url: string, visible: boolean }[] }
system_messages: { notFound: string, error: string }
privacy: { contactNote: string }
```

## 10. API additions

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/public/certifications` | Visible certificates |
| GET | `/api/v1/public/resume` | `{ label, updatedAt, viewerUrl }` (signed URL, 10 min) for the CV page |
| GET | `/resume/download` | 302 to signed download URL (FR-116a) |
| GET/POST | `/api/v1/admin/certifications` | List / create |
| PATCH/DELETE | `/api/v1/admin/certifications/{id}` | Update / delete (removes image objects) |
| PUT | `/api/v1/admin/certifications/order` | Reorder |
| POST | `/api/v1/admin/certifications/{id}/image` | Finalise uploaded image (two-step upload as in API §7.5) |
| PUT | `/api/v1/admin/settings/{key}` | Now also accepts `home_sections`, `navigation`, `footer`, `system_messages`, `privacy` |

All admin rules (requireAdmin, Origin check, Zod, optimistic concurrency, revalidation of `/`, `/about`, `/resume` and the footer on every page via tag `settings`) apply. New cache tag: `certifications`.

## 11. Tests to add

- E2E-10: Home shows all sections in admin-defined order; hiding a section in admin removes it from home within 60 s.
- E2E-11: `/resume` renders page 1 of the CV on desktop and 360 px mobile; Download PDF returns a PDF.
- E2E-12: Certificates: add one with image in admin, it appears on home and `/about`, image opens in dialog and closes with Escape.
- E2E-13: `/work/some-slug` redirects 308 to `/projects/some-slug`.
- E2E-14: Footer shows name, email link and GitHub/LinkedIn/Email icons with visible labels on every public page.
- Content-map test: a script lists every public text node and checks it resolves to database content or an allow-listed interface label (FR-125).
