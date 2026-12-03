# UI/UX Specification

| Field | Value |
|---|---|
| Document | UI_UX_SPECIFICATION.md |
| Product | Haseeb Raza engineering portfolio |
| Version | 1.0 |
| Date | 30 November 2026 |
| Related | [RESEARCH_REFERENCES.md](./RESEARCH_REFERENCES.md) (sources), [SRS.md](./SRS.md) (FR/NFR IDs), [PRD.md](./PRD.md) (content rules) |

This is the design contract. Values are specific so that the builder does not have to choose them. Where a value is a recommendation that should be validated in the browser, it says so.

---

## 1. Research findings that drive the design

Summary of RESEARCH_REFERENCES §2–§6:

1. Engineer portfolios that work rely on dated, linked, specific entries. Decoration adds little.
2. Depth comes from case-study pages, which most student portfolios lack.
3. The most cloned layout (sticky left identity column, R1) now reads as a template.
4. Current generated-design tells, as catalogued by the anthropics/skills `frontend-design` skill: warm cream background with serif display and terracotta accent; near-black with acid accent; broadsheet hairlines everywhere; identical rounded cards with the same soft shadow; all-caps tracked eyebrow labels; meta strings joined with middle dots; arrows appended to links; monospace for small data labels; one word italicised or coloured in the headline.
5. Rules from vercel-labs/web-interface-guidelines and emilkowalski/skill give testable interaction and motion behaviour (adopted in §12, §15).

## 2. Reference websites

Studied: R1 brittanychiang.com, R2 leerob.com, R3 rauno.me, R4 emilkowal.ski, R5 joshwcomeau.com, R6 eugeneyan.com, R7 paco.me, R8 simonwillison.net, R9 delba.dev, R10 basement.studio. Full notes, URLs and the comparison table are in RESEARCH_REFERENCES §2–§3 and are not repeated here.

## 3. Competitor analysis: design takeaways

| Take | Leave |
|---|---|
| Dates and roles on every entry (R1) | R1's sticky split layout |
| Case studies with slugs and category filters (R10) | Client-logo strips, bravado copy (R10) |
| Dated "Currently" line (R4, R7) | Italic one-word taglines (R7) |
| Copy-email with visible confirmation (R3) | Disabling zoom (R3) |
| Consistent "heading + few items + see all" sections (R6) | Stats lines, reader counts (R6) |
| Availability stated first (R9) | Text-only project lists (R2, R4, R7) for a student who needs proof |

---

## 4. Design direction alternatives

Three genuinely different directions were explored. Each was sketched as a home-page wireframe.

### Direction A: Editorial portfolio

Magazine logic. Very large display type, image-led project spreads, each project a full-width "feature" with a big screenshot and a pull quote.

```
+--------------------------------------------------------------+
| Haseeb Raza                                  Work About  [Contact]
|                                                              |
|  BIG TWO-LINE STATEMENT ACROSS THE WHOLE PAGE                |
|  set at 96px                                                 |
|                                                              |
| [ full-bleed screenshot of project 1 .......................]|
|  Project title            "pull quote from the case study"   |
| [ full-bleed screenshot of project 2 .......................]|
+--------------------------------------------------------------+
```

### Direction B: Software studio

Product-company logic. Dense 12-column grid, small type, many screenshots in a gallery grid, capability blocks, crisp UI chrome.

```
+--------------------------------------------------------------+
| HR  Work  Capabilities  About                 [Get in touch] |
| Statement (32px)          | Availability panel               |
| +--------+ +--------+ +--------+ +--------+                  |
| | shot   | | shot   | | shot   | | shot   |                  |
| | title  | | title  | | title  | | title  |                  |
| +--------+ +--------+ +--------+ +--------+                  |
| Capabilities: Frontend | Backend | Data | AI                 |
+--------------------------------------------------------------+
```

### Direction C: Annotated engineering (working drawings)

Engineering-document logic. A strict, visible grid; a large plain statement; each project introduced by its own architecture or data-model diagram with margin notes that explain decisions; specification blocks (Role, Team, Period, Stack, Status) set as aligned definition lists. Reads like a well-made design review.

```
+--------------------------------------------------------------+
| Haseeb Raza                       Work  About  Resume [Contact]
|                                                              |
| I build web applications                     | Status        |
| from the database up.                        | FAST-NUCES,   |
|                                              | class of 2027 |
| [View work]  [Contact]                       | Lahore        |
|--------------------------------------------------------------|
| Selected work                                                |
| +-----------------------------+  AI GitHub Project Reviewer  |
| | architecture diagram        |  one-line summary            |
| |   (real, with 2 notes)  (1)-+- note: why SQLite            |
| +-----------------------------+  Role  Solo [NC]             |
|                                  Stack FastAPI, React, Gemini|
+--------------------------------------------------------------+
```

## 5. Evaluation matrix

Scores 1–5, judged against this audience and the owner's real content. Weights reflect the brief's priorities (quality, authenticity, case studies, UX first).

| Criterion | Weight | A Editorial | B Studio | C Annotated |
|---|---|---|---|---|
| Uniqueness | 2 | 3 | 2 | 5 |
| Professionalism | 2 | 4 | 5 | 5 |
| Recruiter usability (scan in 60 s) | 3 | 3 | 4 | 4 |
| Developer appeal | 2 | 3 | 3 | 5 |
| Readability | 2 | 4 | 3 | 5 |
| Project showcase quality | 3 | 4 (needs strong screenshots) | 3 | 5 (works with diagrams when screenshots are weak) |
| Mobile usability | 2 | 3 (huge type wraps badly) | 3 (dense grid collapses) | 4 |
| Long-term maintainability | 2 | 3 (every project needs art direction) | 4 | 4 |
| **Weighted total (max 90)** | | **61** | **62** | **82** |

### Selected direction: C, Annotated engineering

Rationale:

- It is built from content Haseeb actually has. Several of his projects are backend- or database-heavy (Banking Management System, Recruitment System, AI Reviewer) where a screenshot says little but a schema or request-flow diagram says a lot.
- It communicates the positioning in PRD §7 ("from the database up") visually, without slogans.
- It is not a recognisable template, and it avoids the listed generated-design tells because its structure comes from the subject (engineering documents), not from a style catalogue.
- It degrades well: when a project has no diagram yet, the layout still works with a screenshot or with text alone.

What is deliberately not taken from A and B: full-bleed image spreads (A) and capability blocks (B). Mixing them would blur the identity.

**The one bold element.** Following the "spend boldness in one place" principle from the frontend-design skill, the boldness is the annotated diagram treatment on featured projects and case studies. Everything around it (type, colour, navigation) stays quiet.

---

## 6. Layout foundations

### 6.1 Breakpoints

| Token | Min width | Columns | Side margin | Gutter |
|---|---|---|---|---|
| `base` | 0 | 4 | 20 px | 16 px |
| `sm` | 640 px | 4 | 24 px | 16 px |
| `md` | 768 px | 8 | 32 px | 24 px |
| `lg` | 1024 px | 12 | 40 px | 24 px |
| `xl` | 1280 px | 12 | auto (container centred) | 24 px |

### 6.2 Containers

| Container | Max width | Use |
|---|---|---|
| `page` | 1240 px content (1320 px with margins) | Header, home, work index, case-study header and diagrams |
| `reading` | 680 px (≈ 68 characters at body size) | Case-study prose, bio, privacy note |
| `form` | 560 px | Contact form |
| `admin` | fluid, sidebar 248 px | Admin |

### 6.3 Grid usage

- The 12-column grid is real, not decorative: content edges align to column lines on `lg+`.
- Text is left-aligned everywhere. Nothing is centred except the 404 message and empty states.
- Asymmetry: primary content starts at column 1; secondary information (status, notes, metadata) occupies columns 10–12 on `lg+`.
- Optional development aid: a `?grid=1` overlay showing columns, available in non-production builds only.

### 6.4 Spacing scale (4 px base)

| Token | px | Typical use |
|---|---|---|
| `space-1` | 4 | Icon-to-text gap |
| `space-2` | 8 | Tight stacks (label to value) |
| `space-3` | 12 | Form field internal spacing |
| `space-4` | 16 | Paragraph spacing in UI, list item gap |
| `space-5` | 24 | Between related blocks |
| `space-6` | 32 | Between entries in a list |
| `space-7` | 48 | Between subsections |
| `space-8` | 64 | Between home sections on mobile |
| `space-9` | 96 | Between home sections on desktop |
| `space-10` | 128 | Above the first section after the hero on `xl` |

Rule: section spacing uses only `space-8`/`space-9`/`space-10`; nothing in between, so rhythm stays consistent.

---

## 7. Design system tokens

### 7.1 Colour

Selected palette: **Harbour blue**. A pale blue-grey page, deep navy ink and a teal accent. It is light and formal without being black on white or off-white, and the blue-grey paper keeps it clear of the warm-cream default. Contrast ratios were computed with the WCAG 2 formula.

| Token | Hex | Role | Contrast on `paper` | on `surface` |
|---|---|---|---|---|
| `paper` | `#E9EFF7` | Page background (pale blue-grey) | n/a | n/a |
| `surface` | `#F6F9FC` | Diagram plates, form fields, admin panels | n/a | n/a |
| `sunken` | `#DCE4EF` | Image mats, code blocks, table header rows | n/a | n/a |
| `ink` | `#1B2B4B` | Primary text, headings (deep navy, not black) | 12.15:1 | 13.31:1 |
| `ink-2` | `#46597A` | Secondary text, metadata values | 6.11:1 | 6.69:1 |
| `ink-3` | `#56677F` | Tertiary text, captions, placeholders | 4.98:1 | 5.46:1 |
| `rule` | `#C6D2E2` | Dividers, entry separators (decorative) | 1.32:1 | 1.45:1 |
| `control` | `#72829C` | Input and button outlines (must meet 3:1) | 3.37:1 | 3.69:1 |
| `accent` | `#1F6F8B` | Links, primary button fill, diagram highlights, focus ring (teal) | 4.90:1 | 5.36:1 |
| `accent-strong` | `#165A72` | Link hover, pressed button, accent text on `sunken` and `accent-wash` | 6.63:1 | 7.25:1 |
| `accent-wash` | `#D3E6EE` | Selected filter background, highlighted table row | n/a | n/a |
| `note` | `#8A4B00` | Annotation numbers and leader lines in diagrams (amber pencil) | 5.88:1 | 6.44:1 |
| `success` | `#1D6A43` | Form success text, "Shipped" marker | 5.68:1 | 6.22:1 |
| `danger` | `#A8261D` | Errors, destructive buttons | 6.13:1 | 6.71:1 |
| `on-accent` | `#FFFFFF` | Text on `accent` | 5.67:1 against accent | |

Rules:

- `accent` is for interactive things and diagram highlights only. It is never a section background or a decorative shape.
- On `sunken` and `accent-wash` backgrounds, accent-coloured text uses `accent-strong` (plain `accent` falls to 4.42:1 on `sunken`).
- `note` appears only inside annotated diagrams and sidenote markers; it gives the "pencil mark" quality of the direction.
- No pure black (`#000`) or pure white page backgrounds anywhere; `surface` is the lightest colour used.
- No gradients, no glows, no transparency effects over content.
- Status never relies on colour alone (§7.8).
- Dark theme is P2; tokens are named by role so it can be added later.

### 7.2 Typography

| Role | Family | Why |
|---|---|---|
| All UI and text | **Schibsted Grotesk** (variable, Google Fonts, self-hosted via `next/font`) | A grotesk drawn for a news organisation's interface: sturdy at small sizes, firm character at display sizes, and far less common in portfolios than Inter or Geist. One family keeps the identity disciplined. |
| Code only | **JetBrains Mono** (variable) | Used only inside code blocks and inline `code` in case studies. Never for labels, metadata or decoration. |

[Recommendation to validate] Render the hero and a case-study paragraph in Schibsted Grotesk and in one alternative (Hanken Grotesk) at real sizes before Phase 2 closes; keep Schibsted unless the alternative is clearly better at 17 px body size.

Global settings: `font-feature-settings: "ss01" off; font-variant-numeric: tabular-nums` on dates, tables and spec blocks only; `text-wrap: balance` on headings; `text-wrap: pretty` on paragraphs; hanging punctuation where supported.

#### Type scale

Fluid between 360 px and 1280 px viewports using `clamp()`. Values are min → max.

| Token | Size | Line height | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `display` | 40 → 68 px | 1.04 | 600 | -0.025em | Home hero statement only |
| `title` | 32 → 48 px | 1.08 | 600 | -0.02em | Page titles (`h1`) on inner pages, case-study title |
| `heading` | 24 → 32 px | 1.18 | 600 | -0.012em | Section headings (`h2`) |
| `subheading` | 19 → 22 px | 1.3 | 600 | -0.005em | Entry titles (`h3`) |
| `lead` | 18 → 21 px | 1.5 | 400 | 0 | Case-study summary, intro paragraph |
| `body-long` | 17 → 19 px | 1.62 | 400 | 0 | Case-study prose, bio |
| `body` | 16 → 17 px | 1.55 | 400 | 0 | General text, lists |
| `small` | 15 px | 1.45 | 400 | 0.002em | Metadata values, captions under 1 line |
| `label` | 14 px | 1.35 | 500 | 0.01em | Spec-block terms, form labels, filter chips (sentence case, never all caps) |
| `code` | 15 px | 1.55 | 400 | 0 | Code blocks |

Rules: headings use weight 600; bold inside body text uses 600, never 800. No italic emphasis inside headings. Line length for prose ≤ 72 characters.

### 7.3 Borders and radius

Radius follows hierarchy rather than one value on everything.

| Element | Radius |
|---|---|
| Buttons, inputs, filter chips | 6 px |
| Diagram plates, image mats | 2 px |
| Popovers, menus, assistant panel | 10 px |
| Admin panels and tables | 8 px |
| Avatars / portrait | 2 px (rectangular portrait, not a circle) |

Borders: 1 px `rule` for separators; 1 px `control` for inputs and secondary buttons; 1 px `ink` for the diagram plate frame on case studies (the "drawing border").

### 7.4 Elevation

The public site is flat. Shadows are used only where something floats over content:

| Token | Value | Use |
|---|---|---|
| `shadow-float` | `0 1px 2px rgba(27,43,75,.08), 0 8px 24px rgba(27,43,75,.12)` | Menus, popovers, mobile nav panel, assistant panel |
| `shadow-none` | none | Everything else |

### 7.5 Icons

- Library: Lucide, 20 px default, stroke width 1.5, `currentColor`.
- Icons only where they carry meaning: external link, copy, check (copied), menu, close, chevrons in admin, GitHub and LinkedIn marks in the footer and contact block (with visible text labels beside them).
- No decorative icon per skill or section. No technology logos.

### 7.6 Buttons

| Variant | Appearance | Use |
|---|---|---|
| Primary | `accent` fill, `on-accent` text, 44 px height (40 px on `lg+` pointer:fine), 16 px horizontal padding, `label` size at 15 px/500 | One per view: "View work", "Send message", "Publish" |
| Secondary | Transparent, 1 px `control` border, `ink` text | "Contact", "Preview", "Cancel" |
| Quiet | Text only with underline on hover | Inline actions ("Copy email", "Clear filters") |
| Danger | `danger` fill, white text | Delete confirmations only |

States: hover darkens (`accent-strong`); active `transform: scale(0.98)` for 100 ms; focus-visible 2 px `accent` outline with 2 px offset; disabled 50% opacity with `cursor: not-allowed` and remains in tab order only when it explains why (tooltip). Loading keeps the label and adds a 16 px spinner before it ("Sending…").

Button text never ends with an arrow character. External links use the external-link icon after the text, sized 14 px, with `aria-label` suffix "(opens in new tab)".

### 7.7 Links

- In prose: `accent`, underline 1 px at 0.18em offset, thickness 0.06em; hover: `accent-strong`, underline thickens to 2 px. Visited links not differentiated (portfolio, not reference).
- Navigation links: `ink-2`, no underline; hover `ink`; current page `ink` with a 2 px `ink` underline beneath, plus `aria-current="page"`.

### 7.8 Status markers

Project status is shown as a small shape plus the word, so it never depends on colour:

| Status | Marker (12 px) | Colour |
|---|---|---|
| Shipped | Filled circle | `success` |
| In progress | Half-filled circle | `accent` |
| Prototype | Outlined circle | `ink-2` |
| Coursework | Outlined square | `ink-2` |
| Archived | Outlined circle with diagonal line | `ink-3` |

### 7.9 Forms

- Label above field (`label` token, `ink`), optional hint below label (`small`, `ink-3`), then field.
- Field: `surface` background, 1 px `control` border, 6 px radius, 48 px height (textarea min 160 px, vertical resize), 12 px horizontal padding, 16 px+ text.
- Focus: border `accent` and 2 px `accent` outer ring at 30% opacity plus the standard focus outline.
- Error: border `danger`, message below field in `danger` with a 16 px alert icon, linked by `aria-describedby`; the summary at the top lists errors as links to fields when more than 2 errors exist.
- Required fields marked "(required)" in the label text, not with an asterisk alone. Optional fields carry nothing.
- Placeholders show an example and end with an ellipsis character only where they indicate a pattern; they never replace labels.

### 7.10 Project entries (instead of cards)

Public pages do not use boxed, shadowed cards. A project appears as an **entry**: a visual (diagram plate or screenshot mat) and a text column, separated from the next entry by `space-6` and a 1 px `rule` line. Two entry layouts exist (§8.4), which avoids a wall of identical tiles.

### 7.11 Image treatment

- **Screenshots** sit on a `sunken` mat with 16 px padding (24 px on `lg+`), 2 px radius, no device frames, no perspective tilt, no drop shadow. Caption below in `small`/`ink-3`.
- **Diagrams** sit on a `surface` plate with a 1 px `ink` border, 2 px radius, 24 px inner padding. Annotation markers are 20 px circles with 1.5 px `note` stroke and a `note` numeral; leader lines 1 px `note`. Annotations are part of the HTML (positioned over the image), not baked into the image, so they are accessible and editable.
- Diagrams are exported by Haseeb from Excalidraw, draw.io or Figma as PNG/WebP at 2× (SVG upload is not allowed for security, SRS SEC-11). Line weights in exported diagrams should be about 1.5 px at 1× to match the interface.
- Portrait (if used): rectangular 4:5, desaturated 15% to sit with the palette [NEEDS CONFIRMATION: whether a photo is shown].
- No stock photography, no AI-generated illustration, no abstract blobs.

### 7.12 Code blocks

`sunken` background, 2 px radius, 16 px padding, JetBrains Mono `code`, horizontal scroll inside the block (never the page), a "Copy" quiet button top-right, syntax highlighting with a restrained light theme (keywords `accent-strong`, strings `success`, comments `ink-3`). Generated at build time (Shiki), no client highlighting.

---

## 8. Homepage, section by section

Order (top to bottom): Header → Hero → Selected work → Introduction → Currently exploring → Experience summary → Contact → Footer.

[DECISION] Skills and engineering approach are not home sections. Skills sit on `/about` where they can link to projects; a generic "my process" section is rejected (it is the corporate filler the brief warns against). Instead, each case study shows the process through its "Decisions" section.

### 8.1 Navigation (header)

| Aspect | Specification |
|---|---|
| Wordmark | "Haseeb Raza" set in `subheading` size, weight 600, `ink`. No logo mark or monogram [DECISION]. |
| Items | Work, About, Resume (link to `/resume`, opens PDF in same tab), Contact (secondary button style) |
| Desktop (`md+`) | Height 72 px. Wordmark at column 1; items right-aligned; 32 px between items. Background `paper` at 92% with a 1 px `rule` bottom border once scrolled > 8 px. |
| Sticky behaviour | Sticky on all sizes. On `base`–`sm` it hides when scrolling down more than 64 px and reappears on scroll up (transform only, 200 ms ease-out). Never hides while focus is inside it. Reduced motion: stays visible. |
| Mobile (`< md`) | Height 60 px; wordmark left; "Menu" button right (icon + visible word "Menu"). Panel: full-height sheet from top, `paper` background, links at `heading` size stacked with 24 px gap, Contact as primary button, social links at bottom. Focus trapped, Escape closes, scroll locked behind it. |
| Active state | Current section page gets `aria-current` and underline (§7.7). On `/`, nothing is marked active. |
| Skip link | "Skip to content", visually hidden until focused, then appears top-left on `surface` with focus ring. |

### 8.2 Hero

#### Five concepts considered

| # | Concept | Description | Verdict |
|---|---|---|---|
| H1 | Plain statement + status column | Large factual statement on columns 1–8; status column (study, graduation, location, availability) on 10–12; two actions | **Selected** |
| H2 | Index first | Name and a table-of-contents list of all projects with years as the hero | Strong for developers, weak for recruiters who need context first |
| H3 | Diagram first | A large annotated architecture diagram of the lead project as the hero image | Visually distinctive but makes the first impression about one project; poor on mobile |
| H4 | Live system | Hero shows this site's own architecture with live values (last deploy, last content update) | Clever but reads as a gimmick and adds runtime coupling; moved to the colophon as a static diagram |
| H5 | Letter | A first-person paragraph addressed to the reader, no headline | Warm but slow to scan; hard to make formal |

**Why H1:** it answers the recruiter's three questions (who, what, available?) in the first viewport (FR-002), is fast (text only, LCP is a text node), and leaves the bold visual moment to Selected work, which follows immediately. On `xl` screens, the top of the first project entry is visible above the fold, inviting the scroll.

#### Copy (proposed, all [NEEDS CONFIRMATION])

- Eyebrow: none (eyebrow labels are a template tell).
- Statement (`h1`, `display`): **"I build web applications from the database up."**
  - Alternative 1: "I write the schema, the API and the screen that uses them."
  - Alternative 2: "Full-stack developer in Lahore, finishing a CS degree and building with AI carefully."
- Supporting paragraph (`lead`, `ink-2`, max 2 sentences): "I'm Haseeb, a computer science student at FAST-NUCES. I've worked on React interfaces at Amrood Labs and on Node.js APIs at NexAppra, and I'm now learning how to make AI features dependable inside ordinary software."
- Status column (definition list, `label` terms in `ink-3`, values in `small`/`ink`):
  - Studying: BS Computer Science, FAST-NUCES
  - Graduating: 2027
  - Based in: Lahore, Pakistan (PKT, UTC+5)
  - Availability: Open to internships and junior roles [NEEDS CONFIRMATION]
- Actions: Primary "View work" (scrolls to `#projects`); Secondary "Contact" (`/contact`).
- Social links: not in hero (they are in header menu on mobile, contact block and footer). This keeps the hero to one message.

#### Layout

| | Desktop (`lg+`) | Tablet (`md`) | Mobile (`base`–`sm`) |
|---|---|---|---|
| Grid | Statement columns 1–8; status columns 10–12, top-aligned with statement's first baseline | Statement full 8 columns; status as a 2×2 definition grid below paragraph | Single column: statement, paragraph, actions, status list |
| Spacing | 128 px from header to statement; 32 px statement → paragraph; 40 px paragraph → actions; 128 px to next section | 96 / 24 / 32 / 96 | 48 / 20 / 28 / 64 |
| Statement width | max 15 words per line at 68 px, wraps to 2 lines | 2–3 lines | 3–4 lines at 40 px |
| Actions | Inline, 12 px gap | Inline | Full-width stacked if viewport < 380 px, else inline |
| Background | `paper` | same | same |

#### Interaction and motion

The only orchestrated motion on the site (§12): on first visit per session, statement, paragraph, actions and status fade from 0 to 1 opacity and translate 8 px up, staggered by 60 ms, each 360 ms with `--ease-out`. Total under 600 ms. Skipped entirely with reduced motion, and on subsequent visits within the session.

### 8.3 Introduction

Placed after Selected work [DECISION]: the work earns attention first; the person comes second.

- Content: heading "About" (`heading`), owner intro text ≤ 600 characters (FR-006), link "More about me" to `/about`.
- Desktop: heading columns 1–3; text columns 4–9 at `body-long`; columns 10–12 empty (breathing space, asymmetric). Tablet: heading above, text 8 columns. Mobile: stacked.
- No portrait here (it lives on `/about`).

### 8.4 Selected work (`#projects`)

- Count: 3–4 featured (FR-004). Order: owner-set; recommended order is AI GitHub Project Reviewer, Recruitment Management System, Banking Management System, then one website or EYEON if confirmed.
- Heading row: "Selected work" (`heading`) at column 1; "All projects" quiet link at columns 10–12 right-aligned, showing the published count, e.g. "All projects (7)".
- **Lead entry (first project).** Visual columns 1–7 (diagram plate with up to 3 annotations, or screenshot mat); text columns 9–12: title (`subheading`, link), summary (`body`), spec block (Role, Team, Period, Stack, Status) as a two-column definition list with `label` terms and `small` values, then "Read case study" quiet link.
- **Row entries (remaining).** Text columns 1–5 (title, summary, spec block condensed to Period, Stack, Status); visual columns 7–12 at 16:10 crop. Separated by `rule` lines.
- Tablet: all entries stack visual above text at 8 columns; spec block in 2 columns.
- Mobile: visual (16:10) then text; spec block single column; annotations collapse into a numbered list below the image (notes remain readable without positioning).
- Interaction: the whole title is the link target; the visual is also a link but `tabindex="-1"` to avoid duplicate tab stops; hover on the entry underlines the title (no lift, no shadow). Annotation markers are buttons on `lg+` that reveal their note in a small popover; notes are also present as visually hidden text for screen readers.
- Empty state (admin only, never public): if nothing is published, the section is omitted.

### 8.5 Currently exploring

[DECISION] Included, small and dynamic (managed in settings, FR-088), because a dated status line keeps the site honest about what he is learning without needing a blog.

- Content: heading "Currently", 2–5 short items (≤ 120 chars, e.g. "Evaluating retrieval quality in a small RAG prototype" [example only, NEEDS CONFIRMATION]), and "Updated [Month YYYY]" in `small`/`ink-3`.
- Desktop: heading columns 1–3, list columns 4–9 as a plain list with 12 px gap; tablet and mobile stacked.
- Update cadence: monthly target; if not updated for 4 months the admin dashboard shows a reminder (no public "stale" label).

### 8.6 Experience summary

- Content: heading "Experience"; two most recent entries (FR-008): role, organisation, period with tabular numerals, one-line description; link "Full experience and education" to `/about#experience`.
- Desktop: each entry is a row: period columns 1–3 (`small`, `ink-2`), role and organisation columns 4–9, location columns 10–12. Tablet: period above role. Mobile: stacked.
- No timeline line or dots (no decorative structure for a two-item list).

### 8.7 Contact block (`#contact`)

- Content: heading "Contact"; one sentence (owner-edited), e.g. "The quickest way to reach me is email. I reply within [TBD] days."; public email in `subheading` size with "Copy" quiet button (FR-009, FR-010); LinkedIn and GitHub as text links with icons; primary button "Write a message" to `/contact`.
- Desktop: heading columns 1–3; email and links columns 4–9. Mobile stacked; email may wrap with `overflow-wrap: anywhere`.
- Background: `paper`, separated from previous section by a full-width `rule` line.

### 8.8 Footer

- Two rows inside `page` container, 64 px top padding, 40 px bottom.
- Row 1: left "Haseeb Raza" and one line "Software developer in Lahore" (`small`); right: link list Work, About, Contact, Resume, GitHub, LinkedIn.
- Row 2 (`small`, `ink-3`): "© 2026 Haseeb Raza" (year from build) and "How this site is built" link.
- Mobile: rows stack; links become a two-column list.
- No newsletter, no "back to top" button (the header is sticky), no "made with love".

---

## 9. Page layouts

### 9.1 `/projects`

- `h1` "Work" (`title`), one-line description (owner-editable default: "Projects from internships, coursework and my own time, with notes on how they were built.").
- Filter bar: three groups, Technology, Category, Status, each a row of toggle chips (`label`, 36 px height, 6 px radius, 1 px `control` border; selected: `accent-wash` fill, `accent` border, check icon + text). Multiple selection within a group is OR; across groups is AND (FR-014). Chips show counts, e.g. "Node.js 3". Mobile: each group is one horizontally scrollable row with visible fade-out edge and a "Filters" disclosure to show all.
- Result count announced via polite live region: "4 projects".
- List: all published projects as row entries (§8.4) with compact visuals (4:3, columns 9–12) to keep the list scannable.
- "Other work" (optional): plain list of small projects (title, one line, language, year, repository link) for items like the Sudoku solver or Assembly Ping Pong.
- P1 "On GitHub" list follows (FR-047).

### 9.2 `/projects/[slug]` case study

```
lg+ grid (12 cols)
+--------------------------------------------------------------+
| Work / Project title (breadcrumb, small)                     |
| Project title (title)                     | Spec block       |
| Summary (lead, cols 1-8)                  | Role             |
|                                           | Team             |
| [Repository] [Live demo]                  | Period           |
|                                           | Stack            |
|                                           | Status           |
|--------------------------------------------------------------|
| [ cover: diagram plate or screenshot, cols 1-12 ...........] |
|--------------------------------------------------------------|
|     Section heading (cols 2-8)            | sidenote 1       |
|     prose at body-long (reading width)    | (cols 10-12)     |
|                                                              |
|  [ architecture diagram breaks out to cols 1-12 ] (1) (2)    |
|     notes listed below diagram                               |
|                                                              |
|     Decisions and trade-offs                                 |
|     Decision | Options considered | Why                       |
|--------------------------------------------------------------|
| Related work (2 row entries)         Previous / Next         |
| Contact line: "Questions about this project? Email me."      |
+--------------------------------------------------------------+
```

- Header block satisfies FR-016–FR-018. When `links_note` exists it appears where links would be, in `small`/`ink-2`.
- Section types render with light variations:
  - `decisions`: rendered as a three-column table (Decision, Options considered, Why) when authored as a Markdown table; otherwise prose.
  - `results`: if the owner provides measured numbers, they appear as plain sentences with the measurement method stated; there is no big-number stat styling [DECISION].
  - `future`: list labelled "Not built yet" to keep the line between done and planned visible.
  - `gallery`: grid of screenshot mats, 2 columns on `md+`, 1 on mobile; each opens the viewer (FR-023, P1).
- An in-page contents list (sticky, columns 10–12 on `xl` only) appears when there are 5+ sections; it highlights the section in view using IntersectionObserver without animation.
- Tablet: spec block moves below summary as a 2-column definition list; sidenotes inline. Mobile: single column; diagrams scroll horizontally inside their plate with a visible "Scroll to see full diagram" hint if wider than the viewport, plus the zoom viewer (P1).

### 9.3 `/about`

Sections: Intro (title "About", bio at `body-long` on reading width, portrait 4:5 on columns 10–12 at `lg+`, above text on mobile) → Experience (full entries: period / role + org + type + location / description / technologies as plain comma-separated text) → Education (degree, institution, years, coursework as inline list) → Skills (category heading columns 1–3, skills columns 4–12 as wrapping list of text items; each item with linked projects shows a small count, e.g. "PostgreSQL (2 projects)" that expands to links) → Certifications (simple list) → Currently (same as home) → Colophon (paragraph and a static diagram of this site's architecture, reusing the diagram plate).

### 9.4 `/contact`

- Two columns on `lg+`: left (columns 1–5) title "Contact", short paragraph, email with copy, LinkedIn, GitHub, time zone note, privacy note (NFR-042); right (columns 7–12) the form at `form` width.
- Mobile: direct channels first, then form.
- Success state replaces the form in place with heading "Message sent", the reply-time sentence and "Send another message". Focus moves to the heading.

### 9.5 404 and error

Centred short message: "This page doesn't exist." / "Something went wrong on my side." with links to Home, Work, Contact. No illustration.

---

## 10. Admin dashboard UX

Built with shadcn/ui components restyled to the tokens (same font and colours, admin radius 8 px). Goal: fast, boring, safe.

### 10.1 Shell

- Left sidebar 248 px (`surface`, right `rule` border): Dashboard, Projects, Experience, Education, Skills, Messages (with unread count), Settings; bottom: "View site" (new tab), account email, Sign out.
- Top bar on each page: page title, primary action on the right ("New project").
- Mobile (< 1024 px): sidebar becomes a sheet from the left via a "Menu" button.

### 10.2 Dashboard

Panels in a 3-column grid on `xl`, 1 column on mobile: Unread messages (count + 5 latest, link each); Drafts (projects in draft with "Continue editing"); Content health (checks: projects missing alt text, featured count, "Currently" last updated, current resume date, GitHub last refresh P1); Quick actions (New project, Upload resume, Edit currently); P1: Recent activity (10 items) and resume downloads (30-day sparkline with numbers in a table for accessibility).

### 10.3 Lists

Data tables: column headers sortable where useful; row click opens editor; row actions in a menu (Edit, Duplicate (projects only), Publish/Unpublish, Delete…). Reorder mode toggled by a "Reorder" button that shows drag handles and Move up/down buttons, with a "Save order" action.

### 10.4 Project editor

Tabs: **Details** (fields from FR-061 with live slug preview `/projects/your-slug`), **Sections** (list of sections with type, heading, visibility toggle; selecting one opens a split editor: Markdown on the left, rendered preview on the right on `xl`, toggled on smaller screens; toolbar for headings, list, link, code, table, insert media), **Media** (upload drop zone, grid of media with kind, alt text status; edit alt text, caption, long description, annotation points for diagrams by clicking on the image to place numbered markers and typing their notes), **SEO** (title, description with character counters, OG image picker, search-result preview).

Footer bar (sticky): status pill (Draft / Published / Archived, as text), "Save" (primary), "Preview", "Publish" or "Unpublish". "Publish" runs FR-069 checks and shows blocking reasons in a dialog with links to fix each.

Unsaved changes: guarded on navigation (NFR-062). Optimistic locking via `updated_at` (SRS §12).

### 10.5 Messages

Split view on `xl` (list left 40%, message right); separate screens on mobile. Unread rows in weight 600 with a dot + "Unread" visually hidden text. Bulk select with checkboxes; bulk actions: Mark read, Archive, Delete.

### 10.6 Settings

Sections as cards on a single page with their own Save buttons: Identity, Availability, Currently exploring, Contact, Social links, Resume (upload, list, set current), SEO defaults, Certifications, Colophon, GitHub showcase (P1), Assistant (P2). Each save shows a toast "Settings saved. The public site updates within a minute."

### 10.7 Feedback patterns

Toasts (bottom-right, 4 s, pause on hover, polite live region) for saves; inline errors for validation; confirmation dialogs for destructive actions naming the item ("Delete 'Banking Management System'? This removes 6 sections and 4 images."). Wording uses the same verb across the flow: "Publish" → "Published".

---

## 11. Interactions

| Interaction | Behaviour |
|---|---|
| Copy email | Click → clipboard → button text changes to "Copied" with check icon for 2 s; live region announces (FR-010) |
| Filter chips | Toggle on click/Enter/Space; URL updates via `history.replaceState`; list updates without animation; focus stays on chip |
| Annotation markers (`lg+`) | Button opens popover anchored to marker; Escape or outside click closes; only one open at a time |
| Diagram viewer (P1) | Opens as modal dialog; zoom buttons (+, −, Fit) and pinch/trackpad; pan by drag and arrow keys; Escape closes; returns focus |
| Header on mobile | Hide on scroll down, show on scroll up (§8.1) |
| Form submit | FR-039; Enter submits from single-line fields; Ctrl/Cmd+Enter from textarea |
| Links to external sites | Open in a new tab only for repository and demo links, with icon and accessible suffix; all others same tab |
| Anchor links | Smooth scroll only if reduced motion is not requested; headings have `scroll-margin-top` equal to header height + 16 px |

## 12. Motion guidelines

Derived from the emilkowalski/skill framework and vercel-labs guidelines.

| Rule | Value |
|---|---|
| Easing tokens | `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`; `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` |
| Duration tokens | `--dur-1: 100ms` (press), `--dur-2: 160ms` (hover colour, chips), `--dur-3: 220ms` (popover, menu), `--dur-4: 320ms` (sheet, dialog), `--dur-hero: 360ms` |
| Properties | Animate `opacity` and `transform` only; never `transition: all`; never layout properties |
| Frequency rule | Nothing that happens many times per visit animates beyond a colour change (filters, nav hover, tab switches) |
| Entering elements | ease-out; start from `scale(0.97)` + opacity 0 for popovers (never from scale 0); popovers scale from their trigger |
| Page-load | Only the hero sequence (§8.2), once per session |
| Scroll | No scroll-triggered reveals, parallax or sticky scroll effects |
| Reduced motion | All transitions except opacity ≤ 100 ms removed; hero sequence skipped; smooth scroll disabled |
| Library | CSS by default; Motion library only if the P1 viewer needs gesture physics |

## 13. Accessibility specification

Requirements are NFR-020–NFR-029. Implementation specifics:

- Landmarks: `header`, `nav` (labelled "Main"), `main#content`, `footer`; admin adds `nav` "Admin".
- One `h1` per page; case-study sections are `h2`; entries within are `h3`.
- Spec blocks use `<dl>`; experience lists use `<ol>` (reverse chronology is meaningful).
- Status markers include visible text; marker shapes are `aria-hidden`.
- Diagrams: `alt` summarises purpose ("Request flow of the AI GitHub Project Reviewer from React client to FastAPI, GitHub API and Gemini"); long description rendered as a disclosure "Diagram description" below the image; annotations available as a numbered list.
- Focus order follows visual order; sticky header never covers focused elements (`scroll-padding-top`).
- Live regions: polite for copy confirmation, filter counts, form submission results; assertive only for submission failure.
- Colour: all text tokens on their backgrounds pass AA (table §7.1).
- Hit areas: chips 36 px tall on pointer:fine but expanded to 44 px on pointer:coarse.
- Language: `<html lang="en">`; proper names marked `translate="no"`.

## 14. Mobile behaviour summary

| Element | Mobile treatment |
|---|---|
| Header | 60 px, menu sheet, hide-on-scroll |
| Hero | Single column, statement 40 px, actions inline unless < 380 px |
| Project entries | Visual first, annotations as numbered list |
| Filters | Scrollable chip rows + "Filters" disclosure |
| Case study | Sidenotes inline; diagrams scroll inside plate; contents list hidden |
| Tables in case studies | Horizontal scroll inside a bordered wrapper with visible shadow edge cue; first column sticky |
| Forms | Full width, 16 px+ text, correct `inputmode`/`autocomplete` |
| Admin | Sheets and stacked screens; drag reordering replaced by Move buttons |

## 15. UX principles

1. **Facts before adjectives.** If a sentence could appear on anyone's portfolio, rewrite or delete it.
2. **Every element earns its place.** Structure (numbers, rules, labels) appears only where it encodes information.
3. **Recruiter in 60 seconds, engineer in 10 minutes.** The top of every page serves the scanner; depth sits below.
4. **Show status honestly.** Done, in progress and planned are visibly different.
5. **Quiet frame, loud evidence.** The interface stays calm so diagrams and screenshots carry the page.
6. **Respond to people, don't perform.** Motion only answers input, except one load moment.
7. **Same word, same action.** Vocabulary is consistent across public and admin.

## 16. Design restrictions

The site shall not include:

- Emojis anywhere (UI, copy, alt text, metadata, admin, commit-visible strings).
- Skill percentages, bars, stars, levels or "years of experience" counters.
- Technology logo walls or icon-per-skill grids.
- Fake terminals, typing animations, decorative code snippets, matrix effects.
- Gradients, glows, blurred colour blobs, glassmorphism, noise textures.
- 3D models, WebGL backgrounds, cursor followers, custom cursors.
- Scroll-jacking, parallax, scroll-triggered fade-ins on every section.
- Identical rounded shadowed cards in grids; one radius on everything.
- All-caps tracked eyebrow labels above headings.
- Meta strings joined with middle dots ("React · Node · 2025"); use separate labelled fields or commas.
- Arrows appended to link or button text.
- Monospace type for labels or metadata.
- Single highlighted word (italic, colour or bold) inside headlines.
- Numbered markers (01/02/03) on content that is not a sequence.
- Warm cream + terracotta palette; near-black + neon accent.
- Testimonials, client logos, awards, "trusted by", visitor counters, statistics without a source.
- AI-generated illustrations or portraits; stock photos; device mockups.
- Generic headlines ("Passionate developer…", "Transforming ideas…", "Crafting the future…").
- Disabled zoom, hidden focus outlines, colour-only status.

## 17. Visual quality checklist

Run before closing each frontend phase (roadmap checkpoints).

- [ ] Every page checked at 320, 360, 390, 768, 1024, 1280, 1440, 1920 px with no horizontal page scroll.
- [ ] Text edges align to grid columns at `lg+` (verified with `?grid=1`).
- [ ] Only tokens used; search for raw hex values in components returns nothing.
- [ ] Section spacing uses only `space-8/9/10`.
- [ ] Heading hierarchy correct; one `h1`.
- [ ] No item from §16 present (manual pass + grep for "·", "→", emoji ranges, `uppercase`).
- [ ] Every image has alt text or is decorative; diagrams have descriptions.
- [ ] Focus visible on every interactive element in a keyboard-only pass.
- [ ] Reduced-motion mode shows no movement.
- [ ] Hero first viewport on 360×740 contains name, statement, status, both actions.
- [ ] Long content resilience: 80-char project title, 4,000-char message, 12 technologies, empty optional fields.
- [ ] Copy read aloud once; anything that sounds like marketing is rewritten.
- [ ] Squint test: the eye lands first on the statement, then the lead diagram.
- [ ] Remove-one-thing pass: one decorative element removed if any remain.
- [ ] vercel-labs `web-design-guidelines` review run with no MUST violations.
