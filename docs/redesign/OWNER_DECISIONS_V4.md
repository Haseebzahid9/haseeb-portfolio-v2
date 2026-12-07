# Owner decisions v4

Read this file before every prompt. It overrides every older document.

## Amendment 1 (8 December 2026)

### Order of authority (highest first)

1. The rules in this Amendment 1.
2. The "Owner decisions" below (from FINAL_GUIDE_V4.md).
3. `docs/product-specification/SPEC_ADDENDUM_03_VISUAL_UPGRADE.md`.
4. `SPEC_ADDENDUM_02_REDESIGN.md`, then `SPEC_ADDENDUM_01_CONTENT_MAP.md`, then the other spec files.

### Where FINAL_GUIDE_V4.md and Addendum 03 disagree

**Visual style follows Addendum 03:**
- cards and panels 12px radius, images inside cards 8px, buttons and inputs 8px, chips pill-shaped;
- the soft card shadow token, with a 4px lift on card hover;
- full-colour technology logos (Devicon, then Simple Icons), Phosphor concept icons,
  and NEVER two-letter fallback boxes;
- browser-style frames (three neutral dots plus a mono URL bar) around real screenshots;
- the technology marquee and the hero "Now" card with real counts;
- the H logo on a navy rounded square, never in a black circle;
- sans headings: test Schibsted Grotesk 700-800, Familjen Grotesk, Hanken Grotesk and Instrument Sans.

**Homepage projects:** exactly FOUR featured projects (not three), as large alternating cards in the
Addendum 03 §6.1 style. No other project list on the homepage, only a "View all projects" link.
The "More projects" card grid (Addendum 03 §6.2) goes on /projects.

**Keep everything else from FINAL_GUIDE_V4.md:**
- the always-visible navy navigation with the gliding circular active outline;
- the circular language (portrait, icon circles, admin avatar, progress rings);
- the centred CV viewer with Google-style zoom;
- the login page like the owner's reference picture, with his photo and no sign-up;
- the unique animated admin panel.

### What this amendment supersedes below (for clarity)

These lines in the owner decisions and in the FINAL_GUIDE prompts are replaced by the rules above:

| Older text | Now |
|---|---|
| Decision 3: cards with "square corners ... no shadows" | 12px cards, 8px inner images, soft shadow token |
| Decision 4: card hover "no lift, no shadow" | 4px lift with the stronger shadow (200ms ease-out); image scale 1.03 and teal icon circle still allowed |
| Decision 11: "fake browser chrome" banned | Browser frames (three neutral dots, mono URL) allowed around **real** screenshots only |
| Decision 2 and Prompt 7: "image-led plates", "5/7 then 7/5 plates" | Four Addendum 03 §6.1 horizontal cards, alternating media side |
| Addendum 03 §6.1: 3 featured | 4 featured |
| Prompt 3: radius 0 / 2px, "no shadows" | Radius and shadow as above |
| Prompts 4 and 10: monochrome logos, "monogram" fallbacks | Full-colour logos; Phosphor icon on accent wash when no logo exists; never initials |
| CLAUDE.md rule 3 (Addendum 02 bans on shadows, radius, hover movement) | Addendum 03 wins; the vibe check must be updated in Prompt 3 to match |

---

## Owner decisions (8 December 2026): these override every older document

1. **Data:** use all available data (CV, `content/confirmation.md`, GitHub, existing database, `content/assets/`) to fill the site with real content. No invented numbers, users, clients, awards or results. Drafted text gets `needs_review = true`.
2. **Homepage:** exactly **four** featured projects as large image-led plates (max 4, enforced in admin).
3. **Cards are allowed and wanted**, done well:
   - square corners, 1 px `rule` border, `surface` background, no shadows;
   - clear internal structure: logo or icon circle, title, meta, body, actions;
   - different card types per section, never one generic card everywhere;
   - used for experience, education, certificates, technologies groups, the CV block and the admin.
   - Projects stay as large plates.
4. **Animation is wanted**, purposeful and smooth. Library: `motion`.
   - **Allowed:**
     - scroll-entry reveals (fade + 16 px rise, staggered 60 ms);
     - card hover: border turns teal, inner image zooms 1.03, icon circle fills teal (no lift, no shadow);
     - button press (scale 0.97);
     - the nav circle indicator gliding between items;
     - number count-up in admin;
     - panel and sheet transitions;
     - the login page entrance.
   - **Not allowed:** parallax, cursor effects, endless decorative loops, bouncing arrows, gradient shimmer.
   - Everything respects `prefers-reduced-motion`.
5. **Circular language** (signature detail):
   - the round portrait;
   - the round H guide launcher;
   - the nav active indicator as a thin circular outline that glides between items;
   - circular icon holders (40 px) in cards and the admin sidebar;
   - circular avatar in the admin top bar;
   - circular progress rings for real admin data (content completeness, needs-review share).
6. **Public navigation:**
   - **Look:** solid deep navy `#1B2B4B` and compact, inspired by https://salma-zahid.netlify.app/ in structure only. Always visible (sticky, never hides). Pale text `#E9EFF7`, teal `#6CC3DB` on navy.
   - **Active item:** a thin 1 px circular outline (ellipse around the label) that glides to the new item. Contact is an outlined capsule that fills teal on hover.
   - **Animations:** the logo draws in once; link colour transitions; the menu icon morphs to a close icon.
   - **Mobile:** full-screen navy menu with staggered links.
7. **CV page:** centred viewer with a Google Drive-style toolbar:
   - page x of y with previous/next;
   - zoom out, a zoom % menu (50 to 200%, Fit width, Fit page) and zoom in;
   - rotate, download, open in new tab, print, fullscreen and a thumbnails toggle.
   - Ctrl/Cmd + and −, Ctrl + scroll and pinch zoom work.
   - The home page also gets a centred "Resume" card with a first-page preview and the same actions.
8. **Admin login page** in the layout of the owner's reference picture (split panel with a large curve), in the site colours, with Haseeb's photo where the reference has the flame icon. Sign-in only: no sign-up. A forgot-password link is allowed.
9. **Admin panel:**
   - unique navy sidebar with circular icon holders, a gliding active indicator, collapse animation and group labels;
   - top bar with search, circular icon buttons and a circular avatar;
   - animated count-ups and circular progress rings on real data;
   - page-specific layouts, not card overload.
10. **Palette (verified contrast):**
    - **Light backgrounds:**
      - paper `#E9EFF7`, surface `#F6F9FC`, sunken `#DCE4EF`;
      - ink `#1B2B4B`, ink-2 `#46597A`, ink-3 `#56677F`;
      - rule `#C6D2E2`, control `#72829C`;
      - accent teal `#1F6F8B`, accent-strong `#165A72`.
    - **Navy surfaces:** on-navy `#E9EFF7`, on-navy-2 `#B9C7DC`, teal-on-navy `#6CC3DB` (only on navy).
    - No gradients, glass/blur, neon, purple or pure white backgrounds.
11. **Still banned:** emojis, Lucide icons (use Phosphor and Simple Icons), fake metrics or testimonials, sparkle icons, em dashes in copy, generic AI phrases, fake browser chrome, `[TBD]` on public pages.
