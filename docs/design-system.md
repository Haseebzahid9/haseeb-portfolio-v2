# Design system record

Running record of design decisions so later sessions do not drift (roadmap Phase 1). The contract is
`docs/product-specification/UI_UX_SPECIFICATION.md`; this file records how it was applied.

## Tokens

All values are in `src/styles/tokens.css` as Tailwind v4 `@theme` variables. Components use utilities generated from them.

| Spec | Utility names | Notes |
|---|---|---|
| Colour 7.1 | `bg-paper`, `text-ink`, `text-ink-2`, `border-control`, `bg-accent`, `text-note` and so on | No dark theme (P2) |
| Spacing 6.4 | `p-s1` to `p-s10`, `gap-s*`, `mt-s*`, `w-s*` | Section spacing uses only s8, s9, s10 |
| Type 7.2 | `text-display`, `text-title`, `text-heading`, `text-subheading`, `text-lead`, `text-body-long`, `text-body`, `text-small`, `text-label` | Fluid with clamp between 360 and 1280 px |
| Radius 7.3 | `rounded-control` (6), `rounded-plate` (2), `rounded-popover` (10), `rounded-panel` (8) | |
| Shadow 7.4 | `shadow-float` | Floating layers only |
| Motion 12 | `--dur-1` to `--dur-hero`, `ease-out` | Transform and opacity only |
| Layout 6 | `.container-page`, `max-w-reading`, `max-w-form`, `min-h-target`, `min-h-field` | |

## Decisions made while building Phase 1

- Palette (owner decision, 2026-12-02): the neutral paper and royal blue tokens in `tokens.css` are kept. UI_UX 7.1 and 7.4 were amended to match; the earlier Harbour blue proposal is dropped.

- Fonts: Schibsted Grotesk and JetBrains Mono via `next/font/google`. UD-01 (compare with Hanken Grotesk) is still open.
- Mobile menu uses a native modal `dialog`: focus trap, Escape and focus return come from the browser (FR-012).
- Header hides on scroll down only below `md`, never while focus is inside it, never with reduced motion.
- Lucide v1 has no brand icons, so GitHub and LinkedIn are text links with the external-link icon.
- `DiagramPlate` shows annotation notes as a list below the image at every width. Marker popovers are added in Phase 4.
- Footer year is computed inside a `use cache` component (Cache Components makes `new Date()` dynamic otherwise).
- `/dev/tokens` lives in `page.dev.tsx`; `pageExtensions` in next.config.ts leaves it out of production builds.
- Site name and footer line come from `src/lib/site.ts` until the settings service exists. CONF-01 (public name) is open.

## Checks run for Phase 1

Lint, typecheck, 16 unit tests, 16 Playwright tests (axe on `/` and `/dev/tokens`, skip link, menu keyboard flow, no horizontal scroll at 320 and 360 px, desktop and mobile). Greps for raw hex, uppercase, middle dots, arrows, gradients and `transition: all` find nothing outside comments.

## Owner decision, 2026-12-03: CV projects published without covers

The four CV projects are seeded as published with CV wording only. Status, period, role, team size and links are
empty and render as `[TBD]` (`projects.status` is now nullable). FR-069 still applies to publishing from the admin,
so a project unpublished later needs a cover image before it can be published again.

## Decisions made while building Phase 3

- Unconfirmed facts render through `Tbd` (dashed outline, `[TBD]` prefix). Nothing is invented to fill a gap.
- Selected work stays on the home page, marked `[TBD]`, while nothing is published, so "View work" has a target. UI_UX 8.4 omits the empty section; restore that once a project is published.
- Public reads go through `src/server/content.ts` (`use cache` with the tags in SYSTEM_ARCHITECTURE 12). Without a database, or with `CONTENT_FALLBACK=empty`, pages render their `[TBD]` state.
- `/work` renders every published project on the server and filters in the browser from the URL.
- Bio and descriptions render as plain paragraphs until the Phase 4 Markdown pipeline exists (FR-025 is partial).
- Project visuals are marked placeholders until uploads exist (Phase 5).
- Mobile filter rows scroll horizontally without the fade-out edge in UI_UX 9.1, because a fade needs a gradient (section 16).
- Tabular numerals are opt-in per spec-block row: this font also widens commas with them.

## Owner decision, 2026-12-06: hybrid Content-Security-Policy (deviates from NFR-034)

NFR-034 asks for a nonce-based CSP. In Next.js 16 a nonce forces every page to render per request and turns off
static caching and partial prerendering, which would cost NFR-001. The owner chose a hybrid:

- Public pages (`next.config.ts`, `src/lib/csp.ts`): static policy. Scripts from the site itself plus inline scripts
  (Next.js needs those without a nonce), `'wasm-unsafe-eval'` for pdf.js, and Turnstile. Everything else is strict:
  `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, images and connections
  limited to the site and Supabase.
- Admin pages (`src/proxy.ts`): per-request nonce with `'strict-dynamic'` and the sha256 of the hero script, no
  `'unsafe-inline'` for scripts. The admin root layout awaits `connection()` with `instant = false`, so no admin
  shell is prerendered without the nonce. Checked in a production build: zero CSP violations on public and admin
  pages, sign-in works.
- All responses: nosniff, `strict-origin-when-cross-origin`, Permissions-Policy, `X-Frame-Options: DENY`, COOP, and
  HSTS in production. `upgrade-insecure-requests` is sent only when the site URL is https.

## Decisions made in Phase 7

- Page titles follow ROADMAP section 3 and are absolute (no "| Haseeb Raza" suffix twice). A case-study title
  drops the "case study by" suffix when it would pass 60 characters.
- Sharing images are generated with the image renderer's default font, because it cannot read the WOFF2 files
  `next/font` serves. Their colours live in `src/lib/og-palette.ts`, mirroring `tokens.css`.
- JSON-LD names only facts from the settings; `jobTitle` is left out until the owner confirms one.
- The site header marks the active link inside a Suspense boundary, so prerendered shells (case studies) build.


## Design system v2 (Task 5, 2026-12)

Supersedes the radius, shadow, colour-count and icon notes above. Contract: SPEC_ADDENDUM_02 sections 2 and 3.

- Colour: the Harbour blue set stays; navy band tokens added (`navy`, `on-navy`, `on-navy-2`, `teal-on-navy`, `navy-rule`). `ink-3` darkened to #526278 so it passes 4.5:1 on `sunken`. `npm run contrast` prints every text and background pair and fails on a miss (30 of 30 pass).
- Radius: `rounded-plate` is 0 (images, plates, panels, sections), `rounded-control` is 2 px (buttons, inputs, tags), `rounded-full` only for the portrait and the guide launcher. The 6, 8 and 10 px radii are gone.
- Shadows: none. `shadow-float` removed; floating layers use a 1 px border and a background step.
- Fonts: Newsreader (display, opsz axis) for headings on the public site through `.display-headings` on main, Schibsted Grotesk for body, JetBrains Mono for code and plate numbers. The admin stays in the sans face.
- Icons: lucide-react removed. `@phosphor-icons/react` through `components/ui/Icon.tsx` (light 20 px for controls, regular 16 px inline; import from `/dist/ssr`). Brand and technology marks from Simple Icons through `components/ui/TechLogo.tsx` (monochrome, monogram fallback, optional uploaded logo). New marks are added in `components/ui/tech-icons.ts`.
- Motion: the `motion` library for `TabSwitch` (opacity cross-fade) and the shared-layout helpers for the project sheet. `Reveal` is CSS only and hydration-safe. Values in `components/motion/timing.ts` mirror the CSS tokens. All of it is off with reduced motion.
- Components (`components/ui`): Icon, Skeleton, SkeletonText, Tag, Tabs, Dialog (dialog and sheet on the native element), Lightbox, Tooltip, TechLogo. `components/public`: Button (variants primary, outline, text, danger; `tone="on-navy"`), Section (`tone` paper, surface, navy).
- Button variants renamed: secondary is now outline, quiet is now text.
- The `emil-design-eng` and `animate` skills named in the build prompt are not installed; curves and timings follow ease-out for entrances and presses, ease-in-out for movement, 100 to 320 ms.
