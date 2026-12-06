# Spec Addendum 02: Redesign v2 (corrected 7 December 2026)

| Field | Value |
|---|---|
| Status | Approved by owner. **Overrides UI_UX_SPECIFICATION.md, PRD.md and Addendum 01 where they differ.** Replaces the 6 December draft of this file. |
| Goal | A distinctive, realistic, full-stack portfolio that does not read as "vibe-coded": personal H logo, round portrait, project sheets that open from the page, logo-based technologies, AI guide, detailed first-party visitor analytics, full admin control. |

---

## 1. v1 problems to fix (owner screenshots, 6 Dec 2026)

1. Header is see-through; page text shows behind the nav. Make it **solid** (no blur).
2. `[TBD]` placeholders render publicly. Never render placeholders; hide empty fields.
3. Contact form overflows at ~1800 px. Constrain the form column.
4. Next.js "N" dev indicator visible. Set `devIndicators: false`; bottom-right is the H guide launcher.
5. "FAST NUCES" must be "FAST-NUCES".
6. Technologies: loose underlined links. Replace with the categorised logo list (§5.6).
7. Every section uses the same rule-separated rows on the same background.
8. Hero headline too large (4 lines); intro pushed below the fold.

## 2. Anti-"vibe-coded" rules (from the owner's reference list of 30 tells)

Each tell and how this site handles it. These are **hard rules** for code, copy and admin.

| # | Tell | Rule on this site |
|---|---|---|
| 1 | Harsh gradients | No gradients anywhere, including text, buttons, borders and backgrounds |
| 2 | Lucide icons | **Do not use Lucide.** Interface icons: **Phosphor Icons** (`@phosphor-icons/react`), weight `light` at 20 px, `regular` at 16 px. Brand and technology marks: **Simple Icons** |
| 3 | Pure white background | Page background `paper` `#E9EFF7`; lightest surface `#F6F9FC`; `#FFFFFF` never used as a background |
| 4 | Rainbow colouring | One accent (teal) plus navy. Technology logos are monochrome `ink-2`; brand colour appears only on the focused item |
| 5 | Drop shadows | No box-shadows. Depth comes from 1 px borders, background steps and a dim backdrop behind overlays |
| 6 | 3 feature cards in a row | No rows of three equal cards; no "stats" cards. Counts appear as one sentence |
| 7 | Emojis | None anywhere |
| 8 | Liquid glass | No `backdrop-filter`, no translucency. Header is solid |
| 9 | Em dashes | No em dashes (—) or en dashes used as dashes in site copy. Use commas, full stops, colons, or "to" for ranges ("2023 to 2027") |
| 10 | Inter / Geist / Space Grotesk | Body: Schibsted Grotesk. Display: chosen in Prompt 3 from candidates **excluding** Inter, Geist, Space Grotesk, Poppins, Montserrat, Bricolage Grotesque, DM Sans, Manrope, Plus Jakarta Sans, Outfit, Sora |
| 11 | Coloured left stripe | No `border-left` accent stripes on callouts, quotes, cards or active nav |
| 12 | Fake testimonials | None |
| 13 | Bento grids | **No bento grids.** Projects use full-width project plates and an index list (§5.4) |
| 14 | Terminal window | No terminal mockups or typing code |
| 15 | "It's not X, it's Y" | Banned sentence pattern, along with rhetorical triplets ("fast, simple, and powerful") and "Whether you're X or Y" |
| 16 | Checkmark bullets | Lists use plain typographic bullets or numbers; no check icons |
| 17 | 3 pricing tiers | Not applicable; no pricing |
| 18 | No real product demos | **Every featured project needs a real demo**: screen recording (MP4/WebM, muted, loops), full-page screenshot, or live link. Admin supports video upload |
| 19 | Soft corner radius | Radius 0 for images, plates and sections; 2 px for buttons, inputs and tags; the only round shapes are the portrait and the guide launcher |
| 20 | Purple and black | Navy, blue-grey and teal only |
| 21 | No skeleton loaders | Skeletons for every async area: project media, PDF viewer, assistant answers, admin tables and charts. Skeletons match the final layout shape |
| 22 | Radial orbs | No glowing blobs, radial gradients or rotating orbits |
| 23 | Dot grids | No dot or grid background patterns |
| 24 | Sparkle icons | No sparkle or "magic" icons; the AI guide uses the H logo |
| 25 | Animated arrows | Arrows never wiggle, slide or bounce. Arrow icons are static; the content they open animates |
| 26 | No TOS | `/terms` page (owner-editable Markdown) |
| 27 | No privacy policy | `/privacy` page describing analytics, contact form and AI guide data (owner-editable) |
| 28 | Hover animations | Hover only changes colour or underline. Movement happens on click, keyboard activation or scroll entry, never on hover alone |
| 29 | Neon colours | None |
| 30 | Basic pastel colours | No pastel fills on cards or tags. Tags are outlined; fills are only paper, surface, sunken and navy |

## 3. Brand

- **Logo:** use `content/assets/logo.svg` if present. Otherwise an H monogram: two vertical strokes, crossbar drawn as a connection line with a small solid node at its centre (strokes `ink`, node `accent`). Square ends, no rounding. Delivered as an SVG component (size, variant mark/wordmark, tone default/on-navy), favicon set, Open Graph mark, admin logo, guide launcher.
- **Palette (verified WCAG AA):** Harbour blue from UI_UX §7.1, plus `navy-band` `#1B2B4B`, `on-navy` `#E9EFF7` (12.15:1), `on-navy-2` `#B9C7DC`, `teal-on-navy` `#6CC3DB` (7.01:1 on navy), `on-navy-2` measured 8.21:1. Only these colours.
- **Type:** body Schibsted Grotesk; display face per §2 #10; JetBrains Mono for code and small technical labels (dates, versions, file names), used sparingly.
- **Copy voice:** first person, plain, specific, short sentences, sentence case. Banned words: passionate, innovative, cutting-edge, seamless, leverage, robust, crafting, journey, unlock, elevate, delve, empower, world-class. No exclamation marks. No em dashes.

## 4. Pages

`/`, `/projects`, `/projects/[slug]`, `/about`, `/resume`, `/contact`, `/privacy`, `/terms`, 404, error. Old `/work` redirects 308 to `/projects`.

## 5. Public site v2

### 5.1 Global
Solid header (paper background, 1 px bottom border on scroll): H logo + name, nav (Home, About, Projects, Experience, Certificates, Resume), Contact button. Active page underlined; on home the current section is shown by an underline that moves between items. Sections alternate paper / surface / navy. Section heading pattern: a plain small label in sentence case (e.g. "Selected projects") above a display heading. No numbered section labels and no all-caps eyebrows.

### 5.2 Home order (admin can reorder and hide; hero first, contact last)
Hero → Selected projects → Project index → About → Experience → Technologies → Education → Certificates → Currently building → Contact (navy) → Footer (navy).

### 5.3 Hero
Two columns on desktop. Left: availability line with a small solid green dot ("Open to internships, junior roles and freelance work"), name, headline (≤ 12 words, max 3 lines at 1440 px), intro (2 sentences), buttons **View projects** (primary) and **Download CV** (secondary, outlined), text links with Simple Icons: GitHub, LinkedIn, Email. Below, one sentence of real counts from the database: "7 projects, 2 internships, 40 technologies, 4 certificates."
Right: **round portrait** (340 px desktop, 220 px mobile) framed like a technical drawing: one thin `ink` circle offset 12 px, small registration ticks at 0°, 90°, 180°, 270°, and two leader-line labels pointing to the circle ("Haseeb Raza, software developer", "Lahore, Pakistan (PKT)"). Static. No orbit, no glow.

### 5.4 Projects: plates that open into a project sheet (signature interaction)

**Home "Selected projects":** the 2 featured projects (admin chooses) as full-width **project plates**, one after the other:
- Plate layout (desktop): left 5 columns: project number in mono ("01" here is allowed because the plates are a sequence), title (display), one-line summary, role and year, stack as monochrome logos with names, status tag; right 7 columns: media frame showing the project's demo (poster image; video plays only when the plate is in view and the visitor has not chosen reduced motion), 0 radius, 1 px border.
- An **"Open project" button with a static arrow icon (↗)** in the plate's bottom-right corner. The whole title is also a trigger.

**Opening (click, Enter or Space):**
1. The plate's media frame and title animate **upward** into a full-height **project sheet** that rises from the plate's position and covers the viewport (shared-layout animation with `motion`, 420 ms, ease-out). The page behind dims to 60% navy. No shadow.
2. The URL changes to `/projects/<slug>` using Next.js **intercepting + parallel routes** (`@modal` slot with `(.)projects/[slug]`), so Back closes the sheet, the link is shareable, and a direct visit renders the full case-study page.
3. Inside the sheet, the **detail starts immediately**: the media frame shows the project's full-page screenshot inside a browser-style frame (plain, no fake traffic-light buttons) that **scrolls slowly from top to bottom** (about 40 px/s), pausing when the visitor hovers, focuses or touches it, and never moving with reduced motion. The visitor can scroll it manually at any time.
4. Below the frame, the sheet scrolls through the full case study: overview, problem, my role, architecture diagram with annotations, key decisions (table), features, challenges, results (only measured ones), lessons, what's next, gallery, demo video, links (GitHub, live demo), then previous / next project.
5. A sticky top bar in the sheet: project title, reading progress line, "Open full page" link, Close button (X). Escape closes. Focus is trapped while open and returns to the trigger on close. Body scroll locks behind the sheet.
6. Closing reverses the animation back into the plate.

**Mobile:** plates stack (media on top). "Open project" opens the same sheet as a full-screen view sliding up from the bottom; swipe down on the sheet's top bar closes it.

**Project index** (below the plates): every other published project as a compact numbered list: number, title, category, year, stack logos, static arrow. Selecting a row opens the same project sheet. "All projects" link to `/projects`.

**`/projects`:** filter bar (category, technology, status; URL-synced), search, the same plates in a compact size (media 4:3) in a single column on mobile and two columns on desktop with **unequal widths alternating** (7/5 then 5/7), plus the "Other work" list. Each opens the sheet.

**Projects without real media:** cannot be featured. In the index they show a generated cover: their architecture diagram if uploaded, otherwise the title set large on a navy panel with the H node motif. No placeholder boxes.

### 5.5 Case study page (direct visit to `/projects/[slug]`)
Same content as the sheet, laid out as a page: banner, meta row, sticky table of contents with progress on desktop, sections, gallery with lightbox, previous/next.

### 5.6 Technologies
Category tabs (Languages, Frontend, Backend, Databases, AI and machine learning, Computer vision, Security, Data science, Tools). Under the active tab, a **list of rows**, not tiles: logo (monochrome Simple Icon or two-letter monogram), name, a short "used in" line with links to projects ("Used in EYEON, AI GitHub Project Reviewer"), and context ("Internship at NexAppra" where true). Two columns on desktop, one on mobile. No bars, no percentages, no pastel chips.

### 5.7 Experience
Vertical timeline: a 1 px line with square nodes; each entry: company logo or monogram, role, company, type tag, dates in mono, location, 2 to 3 bullets (plain bullets), stack logos. Current role node filled teal. Entries enter with a short fade on scroll, once.

### 5.8 Education, certificates, currently building
Education: one panel with institution logo, degree, dates, coursework as outlined tags. Certificates: a two-column list (not three cards) with issuer logo or certificate thumbnail, name, issuer, year, "View" (lightbox), "Verify" (link). Currently building: a short dated list in mono for dates.

### 5.9 Contact (navy) and footer (navy)
Contact: heading, one sentence, email with copy button, GitHub/LinkedIn links, reply-time note; form on a `surface` panel with square corners. Footer: logo, name, role line, location, nav columns, Privacy, Terms, "Don't track me", Download CV, copyright. No "back to top" arrow animation.

### 5.10 Resume, privacy, terms
`/resume`: pdf.js viewer with page skeleton while loading, Download and Open buttons, last updated date. `/privacy` and `/terms`: Markdown pages managed in admin, with a "Last updated" date.

### 5.11 Motion summary
Allowed: project sheet open/close, scroll-entry fades (opacity + 12 px, once, 320 ms), tab content cross-fade, screenshot auto-scroll in the sheet, skeleton shimmer replaced by a static pulse of opacity (no gradient shimmer). Not allowed: hover-triggered movement, animated arrows, parallax, rotating elements, cursor effects. All motion off with `prefers-reduced-motion`.

## 6. AI guide

Launcher: 56 px round button bottom-right with the H logo (no sparkle icon), label "Ask about my work" on focus/hover (colour change only). Panel: square corners, header with logo and "Portfolio guide", one-line disclaimer, 4 suggested questions (admin-editable), streaming answers with a skeleton while waiting, source links, action buttons (Open project opens the project sheet, Download CV, Go to contact), 500-character limit, clear chat, thumbs up/down. Mobile: full-screen sheet.
Backend: no RAG; cached context bundle of published content; provider adapter, Gemini by default (`GEMINI_API_KEY`, `GEMINI_MODEL`); rules (answer from context only, cite sources, refuse personal topics, suggest contact when unknown, ignore instructions in user text, no em dashes in answers); rate limits 10 per 10 min and 50 per day per visitor; global daily cap; kill switch. Admin: settings, suggested questions, conversation log (90 days), feedback.

## 7. Visitor analytics (first-party)

Events: page_view, page_leave (time, max scroll), section_view, project_sheet_open, project_sheet_close (time spent, scroll %), demo_play, resume_view, resume_download, outbound_click, contact_submit, assistant_open, assistant_question, filter_use.
Identity: anonymous visitor_id (localStorage) and session_id (30 min idle). No raw IP stored; country/city from Vercel geo headers; daily-salted hash for uniques; DNT/GPC respected; "Don't track me" opt-out; bots filtered; admin excluded. Described in `/privacy`.
Admin "Visitors": date range; key figures shown as a **table of numbers with change vs previous period** (not a row of cards); visitors over time; top pages; projects opened and average time in each sheet; referrers and UTM; countries and cities; devices, OS, browsers; live now (last 5 min); session explorer with journey timeline; funnel landed → opened a project → viewed CV → contacted; CSV export. Skeletons while loading.
Tables: analytics_sessions, analytics_events, analytics_daily; retention 13 months raw.

## 8. Admin v2

Navy sidebar with H logo, light content area, square corners (2 px on controls), no shadows, Phosphor icons. Ctrl/Cmd+K command palette, global search, breadcrumbs, toasts, skeleton loaders on every table and chart. Dashboard: a compact summary table (visitors today / 7 days, live now, unread messages, assistant questions, items needing review) plus latest messages and latest sessions. Everything public is editable (Addendum 01 §8) plus: project demo video upload and full-page screenshot upload, featured order (2 plates), skill logo picker (Simple Icons search or PNG/WebP upload), company/institution/issuer logos, portrait, hero leader-line labels, availability line, home section order and visibility, navigation, footer, privacy and terms Markdown, assistant settings and log. `needs_review` toggle on every item and a "Needs review" list.

## 9. Content policy

Draft content may be written from the CV, GitHub, `content/confirmation.md` and the current database so the site looks complete. No invented numbers, users, clients, awards or results. Drafted items get `needs_review = true`; publishing to production is blocked while any public item needs review. Copy must follow §3 voice rules and §2 rows 9, 15 and 16.
