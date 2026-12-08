# Haseeb Raza portfolio

Personal engineering portfolio for Haseeb Raza (CS student, FAST-NUCES Lahore). Public static-first site + secure single-owner admin + REST API.

## Source of truth

The full specification is in `docs/product-specification/`. Read the relevant section before every task and cite requirement IDs (FR-xxx, NFR-xxx, SEC-xx) in plans, commits and PRs.

- **`SPEC_ADDENDUM_03_VISUAL_UPGRADE.md` overrides everything** (8 Dec 2026: cards, radius, one soft shadow, colour logos, projects like the reference site, performance targets in §9). Rule 3 below still lists the Addendum 02 bans until the vibe check is updated in Prompt 3 of `docs/PROMPT_PACK_V4_VISUAL_UPGRADE.md`; where they disagree, Addendum 03 wins.
- Then **`SPEC_ADDENDUM_02_REDESIGN.md`** (v2 design, anti-vibe-coded rules in §2, project sheet, AI guide, analytics). Then `SPEC_ADDENDUM_01_CONTENT_MAP.md` overrides the original documents (Projects naming, home sections, CV page, certificates, footer icons, everything editable in admin)
- What to build: `SRS.md` (FR/NFR), `PRD.md` §11 (MVP scope)
- How it looks: `UI_UX_SPECIFICATION.md` (tokens §7, sections §8, layouts §9, restrictions §16, checklist §17)
- How it is built: `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`
- Order of work: `IMPLEMENTATION_ROADMAP.md`
- Facts about Haseeb: only `RESEARCH_REFERENCES.md` §1 and `content/confirmation.md`

If the spec is unclear or two documents disagree, stop and ask. Do not guess.

## Stack (do not add libraries without asking)

Next.js 16.x App Router, React 19, TypeScript strict, Tailwind CSS v4 (tokens as CSS variables in `src/styles/tokens.css`), shadcn/ui for admin only (restyled: 2px radius, no shadows), motion, Phosphor Icons + Simple Icons (never Lucide), pdf.js, Gemini via provider adapter, Supabase (Postgres, Auth, Storage), Drizzle ORM + drizzle-kit, Zod, Resend + React Email, Cloudflare Turnstile, sharp, unified/remark/rehype-sanitize/Shiki, Vitest, Playwright, axe-core, Lighthouse CI. Deployed on Vercel.

This Next.js version differs from older releases (Cache Components, `proxy.ts`, async request APIs). Before using a Next.js API, read the matching guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).

## Folder structure

Follow `SYSTEM_ARCHITECTURE.md` §4.2. Key rules:
- `src/server/**` files start with `import 'server-only'`. Only services touch the database.
- Route handlers are thin: guards -> Zod -> service -> response envelope.
- Shared Zod schemas live in `src/lib/schemas`.
- Public UI in `src/components/public`, admin UI in `src/components/admin`, shadcn in `src/components/ui`.

## Non-negotiable rules

1. Never invent facts about Haseeb or his projects. No made-up metrics, users, dates, results, testimonials or screenshots. Use `[TBD]` placeholders that are visibly marked.
2. No emojis anywhere: UI, copy, alt text, code comments, commit messages.
3. Visual style follows `docs/redesign/OWNER_DECISIONS_V4.md` (Amendment 1): radius 12px cards and 8px controls, the two card shadow tokens, a 4px card lift and 1.03 image zoom on hover, browser frames around real screenshots. Where that is silent, obey the anti-vibe-coded rules in `SPEC_ADDENDUM_02_REDESIGN.md` §2 (no gradients, shadows, blur, Lucide, bento grids, em dashes, hover movement, soft radius, sparkle icons; `npm run vibe-check` must pass) and the remaining restrictions in `UI_UX_SPECIFICATION.md` §16 (no gradients, glows, skill bars, fake terminals, all-caps eyebrows, middle-dot meta strings, arrows appended to links, identical rounded cards, monospace labels).
4. Use design tokens only. No raw hex colours or arbitrary spacing values in components.
5. Every admin page and admin route handler calls `requireAdmin()`. Never rely on `proxy.ts` alone. Mutations also call `assertSameOrigin()`.
6. Validate every input with Zod on the server. Parameterised queries only (Drizzle). No raw HTML from Markdown.
7. No secrets in client code. Only `NEXT_PUBLIC_*` variables reach the browser and none are secrets. `.env*` files stay git-ignored (only `.env.example` is committed); never print or commit real keys.
8. Database changes only via new migrations in `drizzle/`. Never edit a migration that has run.
9. Accessibility is part of done: keyboard reachable, visible focus, labels, alt text, reduced motion respected.
10. Animate only `transform` and `opacity`; never `transition: all`.

## Commands

```bash
npm run dev          # local dev
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run test         # vitest (unit + integration)
npm run test:e2e     # playwright
npm run db:generate  # drizzle-kit generate
npm run db:migrate   # apply migrations
npm run db:seed      # seed verified facts only
```

## How to work

- Start non-trivial tasks in plan mode. Plan lists: files to touch, requirement IDs covered, tests to add.
- Work in small steps. After each step run lint, typecheck and tests, and fix failures before moving on.
- For public UI, use the `frontend-design` skill and check the result against UI_UX §17.
- At the end of each roadmap phase, run the `web-design-guidelines` review and the phase's testing checkpoint (ROADMAP §4).
- Commit with conventional messages that reference IDs, e.g. `feat(contact): store and notify messages (FR-033-FR-037)`.

## Definition of done (every task)

- Requirements listed in the plan are met and have tests.
- Lint, typecheck, unit and relevant E2E tests pass.
- Works at 360 px and 1280 px widths; keyboard-only check done for new interactive UI.
- No item from UI_UX §16 introduced.


Skills per task type, testing and security review process: `docs/engineering/CLAUDE_WORKFLOW.md`.
