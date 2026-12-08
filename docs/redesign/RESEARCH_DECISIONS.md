# Research decisions (Prompt 1, 8 December 2026)

Inputs: `OWNER_DECISIONS_V4.md` (Amendment 1 first), the installed skills, four missing skills read from their upstream repositories, the reference site https://salma-zahid.netlify.app/ (captured at 1440 and 390 px), 13 ui-ux-pro-max searches and 5 google-fonts lookups. Nothing implemented. Patterns only: no branding, text, assets or colours were taken from the reference.

Where a skill disagrees with the owner decisions or Amendment 1, the owner wins; those cases are marked **Overridden**.

## 1. Skills

| Skill | Status | Source | Read for |
|---|---|---|---|
| ui-ux-pro-max | Installed | `.claude/skills/ui-ux-pro-max` | UX guideline search, landing patterns |
| google-fonts | Installed | `.claude/skills/google-fonts` | Font metadata, file budget |
| frontend-design | Installed | `.claude/skills/frontend-design` | Generated-design tells, restraint, copy |
| web-design-guidelines | Installed | `.claude/skills/web-design-guidelines` (vercel-labs, pinned commit `434b7f9`) | Accessibility, focus, animation, media, forms |
| web-quality-audit | Installed | `.claude/skills/web-quality-audit` | Performance and CWV targets |
| writing-guidelines | Installed | `.claude/skills/writing-guidelines` | Review workflow (fetches vercel-labs/writing-guidelines at use) |
| webapp-testing | Installed | `.claude/skills/webapp-testing` | Playwright workflow for later prompts |
| **interface-design** | **Missing** | https://github.com/Dammyjay93/interface-design (`.claude/skills/interface-design/SKILL.md`) | Read upstream for admin decisions |
| **emil-design-eng** | **Missing** | https://github.com/emilkowalski/skills (`skills/emil-design-eng`); the old `emilkowalski/skill` URL now redirects here | Read upstream: easing, durations, press, hover gating |
| **review-animations** | **Missing** | https://github.com/emilkowalski/skills (`skills/review-animations`) | Read upstream: 10 review standards (needs its `STANDARDS.md` when installed) |
| **animate** | **Missing** | https://github.com/emilkowalski/skills (`skills/animate`) | Read upstream: build sequence, duration table |

Recommendation: install the four missing skills into `.claude/skills/` before Prompt 3 (motion tokens) so later prompts can invoke them, including `review-animations/STANDARDS.md` and `animate/RECIPES.md`. Installing is a separate step that needs your go-ahead.

Searches with no database match (ui-ux-pro-max): "admin dashboard sidebar" and "marquee ticker pause". One retry each found partial matches ("sidebar navigation collapse", "auto-playing content pause"). The product search for "developer portfolio case study" returned no portfolio product type (closest: testimonial widget, agency, IDE), so portfolio decisions below come from the landing pattern, the UX guidelines and the other skills, not from a product profile.

## 2. Decision matrix

### Global visual system

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Spend boldness in one place: the featured project cards with real screens | frontend-design | "One memorable element, everything else quiet"; remove-one-accessory pass | Effects on every section | Real product screens are the strongest evidence Haseeb has; the rest supports them |
| Depth: one soft shadow token on cards with a 1 px low-contrast border; stronger shadow on hover only | Amendment 1, Addendum 03 §2; interface-design | Borders that "disappear until needed", one depth strategy used everywhere | Mixing several shadow styles; harsh borders | interface-design warns against mixed depth; Amendment 1 fixes the token |
| Radius scale: 12 cards, 8 images/buttons/inputs, pill chips, full circles for the circular language | Amendment 1; interface-design ("radius is a scale") | Hierarchy by radius | One radius everywhere (frontend-design tell 4) | Radius follows the element's role |
| Neutral page lets the work lead | ui-ux-pro-max landing `portfolio-grid` | "Neutral background, let work shine, visuals first, filter by category" | Its masonry grid and the `bento-grid-showcase` pattern | Bento is banned; plates and a regular grid are allowed |
| Palette stays Harbour blue | Owner decision 10 | Navy bands for hero "Now" card, flagship media, contact, footer | Reference site's purple, gradient blobs, dot-grid background, glass nav | All banned (Addendum 03 §2 still-forbidden list) |
| No highlighted word inside a headline | frontend-design tells; UI_UX §16 | | Reference hero's underlined accent phrase | Listed generated-design tell |
| Hierarchy by weight and colour, not only size | interface-design ("weight beats size") | Three tiers at one size: 600 primary, 500 secondary, 400 muted | Size-only hierarchy | Keeps cards dense without shrinking text |

### Typography

| Candidate | Category / personality | Weights | Variable | Body-suitable | Tier / rank | Extra font file |
|---|---|---|---|---|---|---|
| **Schibsted Grotesk 700-800** | Sans, grotesque, wide | 400-900 | Yes | Yes | B / 88 | **None** (same file as body) |
| Hanken Grotesk | Sans, neo-grotesque | 100-900 | Yes | Yes | C / 231 | +1 |
| Instrument Sans | Sans, geometric, has `wdth` axis | 400-700 | Yes | Yes | B / 174 | +1 |
| Familjen Grotesk | Sans, neo-grotesque, medium contrast | 400-700 | Yes | Yes | C / 647 | +1 |
| JetBrains Mono (mono) | Monospace | 100-800 | Yes | No | B / 136 | 1 (kept) |

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Leading candidate: Schibsted Grotesk at 800 for H1 and 700 for H2/H3, tight tracking; Hanken Grotesk is the runner-up | google-fonts data; Addendum 03 §4, §9 | Variable font, weight contrast (google-fonts "Weight" pairing type) | Instrument Sans and Familjen as first choice: both stop at 700, so the 64 px name loses punch | One family plus mono = 2 font files, under the 3-file budget, and the fastest option |
| Drop the serif display face (Newsreader, loaded today) | Addendum 03 §1 item 4, §4 | | Serif headings | Owner screenshots: reads heavy and old; removing it also saves a font file |
| Mono only for metric numbers, dates and the URL bar in browser frames | Addendum 03 §4; frontend-design tell 5 | | Mono for labels and eyebrows | Generated-design tell |
| Final choice is made by rendering all four with real copy | Prompt 3 | | Choosing by name | Owner approval step |

### Navigation (owner decision 6)

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Compact bar, few items, Contact as the only filled call to action | Reference site (structure) | Short link list, one capsule CTA at the right end | Its floating translucent capsule over a gradient | Owner wants solid navy, full width, always visible; no glass |
| Active item: thin circular outline that glides between items (motion `layoutId`) | Owner decision 6; animate (tab indicator recipe) | Shared-layout indicator | Underline-only active state (ui-ux-pro-max default) | Circular language; also keep `aria-current` + weight so it is not shape-only |
| Glide timing: **300 ms** (owner, 8 Dec), `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` | Owner answer; animate / emil-design-eng (on-screen movement uses ease-in-out) | Curve | 280 ms proposal | Owner chose the FINAL_GUIDE value; 300 ms is the skill's upper bound, not over it |
| Hover: colour only, 150 ms `ease`, gated by `(hover: hover) and (pointer: fine)` | review-animations standard 8; emil-design-eng | Hover gating | Hover movement on links | Touch fires false hovers |
| No animation when navigating by keyboard focus beyond the focus ring | animate frequency gate | | Animated focus effects | Keyboard actions get no motion |
| Sticky header must not hide focused elements or anchor targets | web-design-guidelines (focus), ui-ux-pro-max "Sticky Navigation" | `scroll-margin-top`, `scroll-padding-top` = header height | | WCAG 2.4.11 focus not obscured |
| Section progress rail of small circles (right edge of the home page, desktop only) | Reference site (structure); owner answer 8 Dec: **add it** | One small circle per home section; current section filled teal, the fill glides between circles (same 300 ms ease-in-out as the nav); each circle is a labelled link to its section (`aria-current` on the active one); hidden below `lg` | Decorative dots with no labels or keyboard access | Extends the circular language; built in Prompt 6 with the home structure |

### Hero

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Availability pill, name once, tagline, intro, two buttons, GitHub/LinkedIn | Addendum 03 §7; reference structure | Pill with status dot above the name | Name shown twice (header + hero); 4-line name | Fixes baseline defect 5 |
| Navy "Now" card overlapping the portrait's lower edge with real counts | Addendum 03 §7; reference "Now at" card | Overlap composition | Reference's row of 4 stat cards below the hero | Row of equal stat cards is a banned tell; counts live inside one card |
| Counts animate up once when visible, final value in the DOM | Owner decision 4; ui-ux-pro-max "Contextual live badge" | Final number server-rendered, animation is decoration | Announcing each frame to screen readers | Screen readers read the real number; reduced motion shows it instantly |

### Projects (Amendment 1: four featured cards, Addendum 03 §6)

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Four large horizontal cards, media side ~55%, alternating left/right | Amendment 1; reference projects section | Alternating media side, navy media panel with padding | Reference's dark full-card flagship and 2-column middle row | Amendment fixes four equal-weight cards |
| Browser frame: three neutral dots + mono URL bar around real screens | Amendment 1; reference | Frame anatomy | Coloured traffic-light dots | Neutral keeps the palette clean |
| Screen switcher tabs under the frame ("Find jobs", "Admin dashboard") | Reference (tabs under each frame) | Pill tabs that swap the screenshot, cross-fade 200 ms | Auto-rotating carousel | ATS has 7 screens, NexAppra and CPU have 3; tabs show depth without a carousel. Auto-rotation needs pause controls (ui-ux-pro-max) |
| Metric callouts: bold mono number on a short rule, label below; max 3; hidden when none | Addendum 03 §6.1; reference | Layout | Any number not measured | Rule 1, no invented facts. Example real metric: "8.6% MAPE" on Used Car Price Prediction |
| "Show details" opens the project sheet; "View code", "Live demo" only when real | Addendum 03 §6.1 | Button set | Live demo links that are broken | ATS demo currently fails (baseline) |
| Card hover: lift 4 px + stronger shadow, image scale 1.03, 200 ms ease-out, pointer-gated | Amendment 1; emil-design-eng | Gating, curve | Hover lift on touch devices | Touch hover is a false positive |
| Demo video: poster first, plays muted only in view, pauses off-screen, visible pause button, never with reduced motion | web-design-guidelines (media, autoplay > 5 s needs pause); ui-ux-pro-max "Auto-Play Video" | Click-to-pause control, `preload="none"` | Silent autoplay with no control | WCAG 2.2.2 Pause, Stop, Hide |
| "More projects" on /projects: regular 3/2/1 column grid, illustration panel labelled "Illustration" when no screen | Addendum 03 §6.2 | | Bento or masonry | Bento banned |

### Section cards and content

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Five distinct card types (experience, education, certificate, tech group, resume) | Owner decision 3; interface-design ("monotone layout" warning) | Varied rhythm: tight inside groups, air between groups | One generic card everywhere | Identical card grids are a tell |
| 40 px circle icon holders; Phosphor by meaning, colour brand logos for technologies, never initials | Amendment 1; Addendum 03 §5 | | Two-letter monograms (current `TechMark` fallback) | Baseline defect |
| Active experience card gets the accent left border | Addendum 03 §7 | | Left stripes elsewhere | Only allowed exception |
| Technology marquee: linear, slow, pauses on hover/focus and off-screen, **plus a visible pause button**, static list under reduced motion | Addendum 03 §2; ui-ux-pro-max "Auto-Rotating Content Controls"; web-design-guidelines | Linear easing for constant motion (animate) | Marquee without a control | Runs longer than 5 s next to other content |
| Copy: first person, sentence case | Spec (PRD §17, Addendum 02 §3) | | web-design-guidelines' Title Case and "avoid first person" | **Overridden** by the spec |
| Loading text uses the ellipsis character; numbers as numerals; curly quotes | web-design-guidelines typography | All three | | Consistent polish |

### Motion tokens (input to Prompt 3)

| Token | Value | Source |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | animate, emil-design-eng (already in UI_UX §12) |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | same |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | animate (sheet rise) |
| Press | `scale(0.97)`, 160 ms ease-out | emil-design-eng; owner decision 4 |
| Hover colour | 150 ms `ease` | animate easing table |
| Card hover lift | 200 ms ease-out, 4 px | Amendment 1 |
| Reveal | opacity + 16 px rise, 320 ms ease-out, once, 60 ms stagger (non-uniform allowed, 30 to 80 ms) | Owner decision 4; animate |
| Nav glide and section-rail glide | 300 ms ease-in-out | see Navigation (owner answer) |
| Project sheet | 420 ms `--ease-drawer` | Addendum 02 §5.4; sheets are the documented > 300 ms exception |
| Count-up | once, about 900 ms ease-out, final value rendered | Owner decision 4 |
| Reduced motion | keep opacity and colour, drop all movement; marquee and video static | review-animations standard 8 |

Hard limits from review-animations to enforce in every later prompt: no `transition: all`, no `scale(0)`, no `ease-in` on UI, no animation on keyboard shortcuts or the command palette (Ctrl/Cmd+K opens instantly), hover motion gated, transitions not keyframes for anything rapid.

Tension to note: frontend-design calls fade-and-slide on every section a generated-design default. Owner decision 4 and Addendum 03 §8 ask for section reveals. Resolution: one reveal per section container, run once, small distance, children staggered. No reveal on text the reader is already reading.

### Resume viewer (owner decision 7)

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Custom toolbar on `pdfjs-dist` (page x of y, zoom menu 50 to 200 %, fit width/page, rotate, thumbnails, download, open, print, fullscreen) | Owner decision 7 | Google Drive layout | Embedding the browser's PDF plugin | Consistent look, keyboard labels |
| Text stays reflowable around the viewer; zoom keeps the view centred | ui-ux-pro-max "Text Reflow and Spacing" | | Fixed-height clipped containers | No db match for a PDF toolbar itself; this is the closest guideline |
| Page skeleton while loading; download fallback on error | Addendum 02 §2 row 21; baseline (8 s first draw) | | Blank grey box (current state) | Baseline defect |

### Admin login (owner decision 8)

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Split layout with curved navy panel, portrait, form on surface | Owner decision 8 | | Sign-up anywhere | Single-owner site |
| Allow paste and password managers; correct `autocomplete` | ui-ux-pro-max "Accessible Authentication"; web-design-guidelines forms | | Blocking paste | WCAG 3.3.8 |
| Full height uses `min-h-dvh` | ui-ux-pro-max "Viewport Units" | | `100vh` on mobile | Mobile browser chrome |
| Calm fade-in error, loading then result | Owner decision 8; ui-ux-pro-max "Submit Feedback" | | Shake animation | Owner rule |
| **Missing input:** the owner's reference picture for the login layout is not in the repository | | | | Needed before Prompt 13 |

### Admin panel (owner decision 9)

| Decision | Source | Borrowed | Rejected | Why |
|---|---|---|---|---|
| Navy sidebar with circular icon holders and gliding indicator | Owner decision 9 | | interface-design's "sidebar same colour as canvas" | **Overridden** by the owner |
| Density stated in px: 12 to 16 px panel padding in tables and forms | interface-design ("density is a decision") | One number repeated | Brochure spacing inside tools | Admin is a work tool |
| Inputs slightly darker than their surface (sunken fill) | interface-design | Matches the login capsule fields | White inputs | Signals "type here" without heavy borders |
| One focal point per page; page-specific layouts | interface-design; owner decision 9 | | Card overload | Owner rule |
| Command palette and keyboard shortcuts open with no animation | animate frequency gate | | Animated palette | 100+/day action |
| Count-ups and progress rings on real data only, each chart with a data table | Owner decision 9; web-design-guidelines | | Decorative numbers | Rule 1 |

## 3. Owner answers (8 December 2026)

1. Install the four missing skills: **yes** (installed; see `docs/engineering/AI_SKILLS_REGISTRY.md`).
2. Nav glide: **300 ms**.
3. Admin login reference picture: still needed before Prompt 13.
4. Section-progress rail of circles: **add it** (Prompt 6).
