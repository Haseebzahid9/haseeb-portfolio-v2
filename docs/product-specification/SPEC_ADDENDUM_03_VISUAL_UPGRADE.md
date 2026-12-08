# Spec Addendum 03: Visual upgrade (8 December 2026)

| Field | Value |
|---|---|
| Status | Approved by owner. **Overrides Addendum 02 and all earlier documents where they differ.** |
| Why | The v2 build is too plain: grey monochrome icons, letter-box fallbacks, table-like project rows with no images, flat sections with no depth, little motion, a weak colour palette and slow pages. The owner wants a richer, more visual site, with a projects section like the reference https://salma-zahid.netlify.app/ (Projects section). |

---

## 1. Problems seen in the v2 build (owner screenshots, 8 Dec)

1. **Projects:** rendered as a table of rows (number, title, category, tiny icons). No screenshots, no description, no cards. This is the biggest problem.
2. **Fake-looking icons:** two-letter boxes ("YO", "MM", "BS", "AE", "SQ", "RA", "NS", "AL", "FN", "ED", "UG") appear wherever a logo was missing. They look like broken images.
3. **Icon colour:** every technology logo is the same grey, so icons carry no meaning.
4. **Hero:**
   - the name appears twice (header and above the headline);
   - the counts line is cut off at the fold;
   - the serif display face reads heavy and old-fashioned against the rest.
5. **Logo:** sits in a pure black circle, which is outside the palette.
6. **Header:** "Home" shows both a focus box and an underline on page load.
7. **Uniform sections:** about, experience, education and certificates are all plain text on the same background, with no cards and no visual hierarchy.
8. **Next.js error overlay:** "1 Issue" is shown; there is a runtime or hydration error to fix.
9. **Slow pages:** likely causes are dev-mode cold compiles, pages forced to dynamic rendering (for example, reading headers or cookies in a layout for tracking), unoptimised images or fonts, and too many database queries per request. Must be measured on a production build.

## 2. Rules changed from Addendum 02 §2

| Addendum 02 rule | Now |
|---|---|
| Radius 0 / 2 px only | Cards and panels 12 px, images inside cards 8 px, buttons and inputs 8 px, chips fully rounded (pill) |
| No shadows | One soft elevation token allowed on cards: `0 1px 2px rgba(27,43,75,.06), 0 8px 24px -12px rgba(27,43,75,.18)`; a stronger one on hover. No glow, no coloured shadows |
| Hover changes colour only | Cards may lift 4 px with the stronger shadow on hover (200 ms ease-out); images inside may scale to 1.03. Still no wiggling arrows |
| Monochrome logos | **Full-colour technology logos** (brand colours) in chips and skill cards |
| No bento | A visual card grid is allowed for "More projects" and skills (equal-height cards in a regular grid, not a bento mosaic) |
| Counts as one sentence | Real counts may be shown as a stat row in the hero (computed from the database only) |
| Ticker not mentioned | A technology marquee strip is allowed (slow, pauses on hover and focus, static with reduced motion) |

**Still forbidden:**
- invented numbers, metrics, users or testimonials;
- emojis;
- gradient blobs or orbs;
- neon colours, or purple and black;
- glassmorphism;
- fake terminals;
- Lucide icons;
- em dashes in copy;
- pure white page background;
- letter-box icon fallbacks.

## 3. Colour usage (same palette, used with more contrast)

Palette stays Harbour blue. Use it more boldly:

- **Page:** `paper` `#E9EFF7`.
- **Cards:** `surface` `#F6F9FC` with a 1 px border `#C6D2E2` and the soft shadow.
- **Navy bands** `#1B2B4B`, for:
  - the hero stats panel;
  - the "Now at" card;
  - the featured-project media backgrounds;
  - the contact section and footer.
- **Accent** `#1F6F8B`, for:
  - primary buttons;
  - links;
  - active tabs;
  - chip borders on hover;
  - small section labels.
- **Accent wash** `#D3E6EE`: tag backgrounds and highlighted metric callouts.
- **Status colours**, each a dot plus text:
  - In production / Shipped: `#1D6A43` on `#DDEFE5`;
  - Prototype: `#8A4B00` on `#F6E8D5`;
  - In progress: `#1F6F8B` on `#D3E6EE`;
  - Coursework: `#46597A` on `#DCE4EF`.
- **On navy:**
  - text `#E9EFF7`;
  - secondary `#B9C7DC`;
  - accent `#6CC3DB`.

All pairs must be checked for WCAG AA.

## 4. Typography

- **Headings:** use a sans display face, not the current serif. Candidates to render and compare:
  - the current body font (Schibsted Grotesk) at 700–800 weight with tight tracking;
  - Familjen Grotesk;
  - Hanken Grotesk;
  - Instrument Sans.

  Still excluded: Inter, Geist, Space Grotesk, Poppins, Montserrat, Bricolage Grotesque, DM Sans, Manrope, Plus Jakarta Sans, Outfit and Sora.
- **Body:** Schibsted Grotesk 17–18 px, line height 1.6.
- **Mono:** JetBrains Mono only for metric numbers, dates and URL bars in browser frames.
- **Hero:**
  - name once (H1, around 64 px desktop);
  - tagline (around 28 px);
  - intro (18 px);
  - all of it fits above the fold at 1440 × 900 and 390 × 844.

## 5. Icon system (no letter boxes ever)

1. **Technologies:** full-colour icons from **Devicon** (`devicon` package, SVG files) first, then **Simple Icons** with the brand hex colour. Add an explicit mapping file `src/lib/tech-icons.ts` from skill slug to icon source.
2. **Concepts without a brand** (RESTful APIs, SQL, AES, DES, RSA, SHA-256, Authentication, Access control, Object detection, Action recognition, K-Means, ANN, CSP, Embeddings, Prompt engineering, TF-IDF, LLM integration): a **Phosphor icon chosen by meaning**, in the accent colour on an accent-wash rounded square. Examples:
   - `ShieldCheck` for security concepts;
   - `Key` for encryption;
   - `Database` for SQL;
   - `PlugsConnected` for APIs;
   - `Eye` for computer vision;
   - `Graph` for ML algorithms;
   - `ChatCircleText` for LLM and prompting;
   - `MagnifyingGlass` for retrieval;
   - `TreeStructure` for TF-IDF and data science.
3. **Companies, university, certificate issuers:** use uploaded logos. If there is none, use a Phosphor icon by type (`Buildings` for company, `GraduationCap` for university, `Certificate` for certificates) on accent wash. Never initials.
4. **Interface icons:** Phosphor, weight `regular` at 20 px (not `light`, which looks faint).
5. **Brand links:** GitHub and LinkedIn in their own Simple Icons marks; LinkedIn in brand blue on hover.
6. **Logo:** the H mark on a navy `#1B2B4B` rounded square, or plain navy strokes. Never a black circle.

## 6. Projects section (modelled on the reference site's Projects section)

Intro line above the section, owner-editable, for example "Production work, research prototypes and coursework. These are the ones I'm proudest of."

### 6.1 Featured projects (3, admin-chosen)

Large horizontal cards, one per row, **alternating media left and right** on desktop; stacked (media first) on mobile.

- **Media side (about 55%):**
  - a **browser-style frame**: a thin top bar with three small neutral dots and a mono URL text such as `eyeon.local/dashboard` or `github.com/Haseebzahid9/...`;
  - inside it, the real screenshot, or the muted looping demo video;
  - optional second screenshot (light and dark pair, or two screens), offset behind the first;
  - background: a navy panel with 24 px padding.
- **Text side:**
  - label chip (Flagship project, In production, Prototype, Full-stack, ML, Coursework);
  - title;
  - one-line subtitle;
  - 1 to 2 sentence description;
  - up to 3 short bullets;
  - **metric callouts:** up to 3, real and measured only, shown as a bold mono number with a short label (for example "18 database tables", "11/11 tests pass"). Hidden when no real metric exists;
  - tech chips with full-colour icons;
  - buttons: **Show details** (opens the project sheet from Addendum 02 §5.4), **View code** (GitHub, if public), **Live demo** (if any).
- **Motion:** card fades and rises in on scroll; on hover the card lifts and the screenshot scales to 1.03.

### 6.2 More projects

Heading "More projects". A regular grid (3 columns desktop, 2 tablet, 1 mobile) of medium cards, each with:

- a browser-framed thumbnail (16:10);
- label chip;
- title;
- one line;
- up to 4 tech chips;
- Show details and View code.

When no screenshot exists, the thumbnail shows an **illustration panel** built from real project data, labelled "Illustration" in small text. Examples:

- a simple architecture diagram of the project's stack;
- for ML projects, a chart frame with axes and a legend.

Charts use sample shapes only, captioned "Illustrative, not real results". Never numbers that look like results.

### 6.3 Ordering

1. Production.
2. Prototypes.
3. Coursework.
4. Admin-controlled order within each group.

### 6.4 Project sheet

Keep Addendum 02 §5.4 for **Show details**: the sheet rises from the card, the URL changes, and Back or Escape closes it. Inside the sheet, use the same browser frames, metric callouts and chips.

## 7. Other sections

- **Hero:**
  - **Left:**
    - availability badge (green dot, "Open to internships, junior roles and freelance work");
    - name (H1);
    - tagline;
    - intro;
    - buttons See my projects (primary) and Download CV (secondary);
    - GitHub and LinkedIn icon links.
  - **Right:**
    - round portrait with the technical-drawing ring (kept, the owner likes it);
    - a navy **"Now" card** overlapping its lower edge: "Most recently: Backend Web Developer Intern at NexAppra", plus 3 real stats (projects, technologies, internships) as mono numbers.
  - **Below the hero:** a technology marquee strip of full-colour logos with names.
- **About:**
  - two-column card: text on the left;
  - quick facts card on the right: location, degree, graduation, languages (English, Urdu, Punjabi), availability.
- **Skills:**
  - category cards in a grid (Frontend, Backend, Databases, AI and ML, Computer vision, Security, Data science, Languages, Tools);
  - each card has a Phosphor category icon in its header and colour icon chips for every skill;
  - a chip popover or tooltip shows "Used in: project names".
- **Experience:**
  - timeline with real company logos or `Buildings` icons;
  - each entry a card with role, company, type chip, dates, location, bullets, colour tech chips;
  - current or most recent entry highlighted with an accent left border on the card.

    A coloured left border was banned in Addendum 02 and is allowed here only on the active timeline card.
- **Education:**
  - one card with the university logo or `GraduationCap` icon;
  - coursework as chips with small Phosphor icons.
- **Certificates:**
  - cards in a 2 or 3 column grid;
  - issuer logo or `Certificate` icon, name, issuer, year;
  - View (lightbox) and Verify buttons.
- **Contact:** unchanged structure, with the visual tokens upgraded.
- **Footer:**
  - heading "Let's build something together";
  - copy-email;
  - location;
  - back to top.

## 8. Motion (use the `motion` package and the emil-design-eng skill)

- Section reveals (fade + 16 px rise, staggered children 60 ms, once).
- Card hover lift.
- Hero entrance sequence once per session.
- Stat numbers count up once when visible.
- Marquee.
- Project sheet.
- Tab and filter layout animations.

All animations use only `transform` and `opacity`, ease-out, 200–500 ms, and turn off with reduced motion.

## 9. Performance targets (production build, measured)

- Lighthouse mobile: Performance ≥ 90, LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 200 ms on `/`.
- **Rendering:**
  - Public pages statically rendered or ISR. Nothing in the root layout may read headers or cookies.
  - Tracking runs client-side only.
- **Images and video:**
  - Images through `next/image` with explicit sizes and AVIF/WebP.
  - Only the hero portrait gets priority.
  - Demo videos load lazily, with `preload="none"` and a poster.
- **Fonts:** at most 3 font files on public pages, subset, `display: swap`.
- **JavaScript:**
  - Lazy-load the assistant widget, lightbox, PDF viewer and project sheet code.
  - Icons imported individually: no full icon library bundle on the client.

  ## 10. Admin login visual exception

  The owner approved a page-specific exception for `/admin/login` to match the supplied login reference. This does not change the visual rules for any other route.

  - Use the existing Harbour palette through the login-specific CSS tokens.
  - The branding panel may use a subtle navy gradient and blue lighting. Email and password controls and the sign-in button may use pill corners.
  - The portrait frame and sign-in button may use a restrained animated gradient and soft glow. The portrait may float gently in place; hover and pointer parallax must not tilt or displace it. Keep parallax limited to background decoration.
  - Keep motion to transform and opacity where possible, and disable non-essential animation and pointer parallax for reduced-motion preferences.
  - Use the owner-supplied profile photo and existing site logo. Plus Jakarta Sans is allowed for the branding panel only; it must not change typography on other routes or in the login form. Do not add a font or animation dependency.
  - Preserve the Supabase email/password flow, API endpoint, safe redirect, validation, and error handling (FR-051, FR-052, FR-054). Do not add registration, social login, or password reset controls.
