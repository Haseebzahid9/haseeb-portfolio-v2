# AI skills registry

Skills installed in `.claude/skills/` for this project, where they came from, and what was left out. Reviewed 2026-12-07 against the upstream commits listed below. Existing project files were not modified. How to use the skills per task is in `CLAUDE_WORKFLOW.md`.

Design authority: no skill overrides `docs/product-specification/SPEC_ADDENDUM_02_REDESIGN.md`. Where a skill suggests a style, font, colour or icon set that conflicts with it, the addendum wins.

## Repositories reviewed

| # | Repository (commit, date) | Licence | Verified install method | Used here |
|---|---|---|---|---|
| 1 | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (10c9400, 2026-12-06) | MIT | Claude marketplace, `gh skill install`, or the `uipro` CLI. The marketplace plugin brings the whole repo, so the skill folder was copied by hand. | Copied |
| 2 | https://github.com/sliday/google-fonts-skill (f86afc0, 2026-08-31) | MIT | MCP server (`uvx google-fonts-mcp`) or plugin marketplace. Skill-only copy works through the bundled Python scripts. | Copied, skill files only |
| 3 | https://github.com/anthropics/skills (c82f95b, 2026-12-04) | per skill (LICENSE.txt in each folder) | Plugin marketplace or manual copy. | Already present, identical to upstream |
| 4 | https://github.com/vercel-labs/agent-skills (5a37a63, 2026-11-20) | MIT | `npx skills add` or manual copy. | Copied |
| 5 | https://github.com/vercel/next.js/tree/canary/skills (fd00e804, 2026-12-06) | MIT | `npx skills add vercel/next.js --skill <name>` or manual copy. | Copied |
| 6 | https://github.com/addyosmani/web-quality-skills (afa8da9, 2026-08-24) | MIT | Manual copy or `npx skills add`. | Copied |
| 7 | https://github.com/supabase/agent-skills (c9be0e9, 2026-10-02) | MIT | `npx skills add` or manual copy. | Copied |
| 8 | https://github.com/trailofbits/skills (149d7b2, 2026-11-12) | CC BY-SA 4.0 | Plugin marketplace per plugin. Three of four plugins contain a real skill folder. | Copied (3 of 4) |
| 9 | https://github.com/obra/superpowers (22f0b46, 2026-11-03) | MIT | Full plugin with hooks. Not used. | Four skill folders copied |
| 10 | https://github.com/emilkowalski/skills (f2a50de, 2026-12-02); the older `emilkowalski/skill` URL redirects here | MIT | Claude plugin marketplace (`.claude-plugin/`) or manual copy. | Three skill folders copied (8 Dec 2026, redesign Prompt 1) |
| 11 | https://github.com/Dammyjay93/interface-design (2f9be32, 2026-06-20) | MIT | Manual copy of `.claude/skills/interface-design`. | Copied (8 Dec 2026, redesign Prompt 1) |

Install method used for every copy: shallow `git clone --depth 1` into a scratch folder outside the project, then `cp -r` of the selected skill folder into `.claude/skills/<name>`. No plugin, hook, MCP server or global package was installed.

## Installed skills

| Skill folder | Source | Purpose | Notes |
|---|---|---|---|
| `ui-ux-pro-max` | 1 | Searchable UX, palette, font and chart data for research and checks | Python 3 scripts. On this machine use `python`, not `python3`. Do not use `--persist` (it writes `design-system/`, which would compete with `docs/design-system.md`). Test folder removed. |
| `google-fonts` | 2 | Display font candidates and type scales | Copied `SKILL.md`, `data/`, `references/`, `scripts/` only (about 1.2 MB). `showcase/` (17 MB), `tests/` skipped. Later added `src/google_fonts_mcp/` (3 small files) because the scripts import it; run them with `python`, not `python3`, on Windows. MCP server not installed. Fonts must still be loaded through `next/font` and must avoid the excluded list. |
| `frontend-design` | 3 | Distinctive visual direction for public UI | Already present. |
| `webapp-testing` | 3 | Playwright helpers for local app checks | Already present. |
| `vercel-react-best-practices` | 4 | React and Next.js performance rules | Folder named after its frontmatter name. |
| `vercel-composition-patterns` | 4 | Component API and composition guidance (React 19) | Useful for Section, Button, Tabs, Dialog. |
| `web-design-guidelines` | 4 | Interface guideline review | Already present, identical to upstream. |
| `writing-guidelines` | 4 | Prose review | Was missing, added. Voice rules in the addendum still win over it. |
| `next-performance` | 5 | Entry point for slow Next.js routes | Points to `next-bundle-optimizer`. |
| `next-bundle-optimizer` | 5 | Client bundle audit using `next analyze` | Works with the installed Next.js 16.4.6. |
| `next-cache-components-adoption` | 5 | Cache Components migration | Project already has `cacheComponents: true`. Use for blocking-route problems only. |
| `next-cache-components-optimizer` | 5 | `instant()` navigation tests | Needs `@next/playwright`, which is not installed. Ask before adding it. |
| `web-quality-audit` | 6 | Full audit and Lighthouse routine | Already present, identical to upstream. |
| `web-quality-accessibility` | 6 | WCAG 2.2 audit (frontmatter name `accessibility`) | Folder prefixed to avoid a generic name. |
| `web-quality-seo` | 6 | SEO audit (frontmatter name `seo`) | |
| `web-quality-core-web-vitals` | 6 | LCP, INP, CLS (frontmatter name `core-web-vitals`) | |
| `supabase` | 7 | Supabase products, auth, SSR, RLS, CLI | |
| `supabase-postgres-best-practices` | 7 | Schema, migration, index and RLS rules | Applies to Drizzle migrations too. |
| `sharp-edges` | 8 | Error-prone API and config review | Read-only tools. |
| `supply-chain-risk-auditor` | 8 | Dependency risk audit | Uses `gh` and public advisory lookups. The `gh` CLI is installed here. |
| `differential-review` | 8 | Security review of a diff | Uses git history. |
| `systematic-debugging` | 9 | Root-cause debugging process | Refers to the other superpowers skills by name, which are installed below. |
| `test-driven-development` | 9 | Red, green, refactor | |
| `verification-before-completion` | 9 | Evidence before claiming done | |
| `receiving-code-review` | 9 | Handling review feedback | |
| `emil-design-eng` | 10 | Interaction polish: press, hover gating, origin, easing, durations | Markdown only. LICENSE.txt added from the repo root. |
| `animate` | 10 | Build one animation: frequency gate, purpose, tool, curve, duration, reduced motion | Includes `RECIPES.md`. Links to `../pick-ui-library` and `../choreograph`, which were not copied; the skill works without them. |
| `review-animations` | 10 | Strict motion review with a findings table and Block/Approve verdict | Includes `STANDARDS.md`. `disable-model-invocation: true`, so invoke it by name. Links to `../choreograph` (not copied). |
| `interface-design` | 11 | Admin and dashboard craft: intent, density, depth, tokens | Use for admin only (its own scope excludes marketing pages). It looks for `.interface-design/system.md`; this project keeps decisions in `docs/design-system.md` and `docs/redesign/`. `agents/openai.yaml` is metadata for another agent and is unused here. Its "sidebar same colour as canvas" advice is overridden by owner decision 9 (navy sidebar). |

## Skipped, and why

| Item | Reason |
|---|---|
| `ui-ux-pro-max`: banner-design, brand, design, design-system, slides, ui-styling | Out of scope. They also pick a "style" for the site, which the addendum forbids. |
| `anthropics/skills`: everything except `frontend-design`, `webapp-testing` | Not needed (document formats, art, MCP builder and similar). |
| `vercel-labs/agent-skills`: react-native-skills, deploy-to-vercel, vercel-cli-with-tokens, react-view-transitions, vercel-optimize | Not needed. View transitions may be reconsidered in Task 9 only if motion's shared layout is not enough. |
| `next-dev-loop`, `next-partial-prefetching-adoption`, `next-partial-prefetching-optimizer` | `next-dev-loop` needs `agent-browser`. The partial-prefetching pair is not needed unless a prefetch problem shows up, although the config already sets `partialPrefetching: true`. |
| `web-quality-skills`: performance, best-practices | Overlap with `web-quality-audit`, `next-performance` and `vercel-react-best-practices`. |
| Trail of Bits: `insecure-defaults` | It is a plugin (slash command plus a multi-agent Workflow using `${CLAUDE_PLUGIN_ROOT}`), not a skill folder. A copy into `.claude/skills/` would not run. Needs your approval to install as a plugin. See below. |
| Trail of Bits: all other plugins | Unrelated (smart contracts, C, C++, Rust, fuzzing, YARA, Lean, APK, culture index and others). |
| superpowers plugin, hooks, brainstorming, writing-plans, executing-plans, subagent-driven-development, dispatching-parallel-agents, using-git-worktrees, using-superpowers, requesting-code-review, finishing-a-development-branch, writing-skills, diagnosing-superpowers | They enforce their own plan flow and conflict with stop-after-each-task. The `hooks/` folder was not copied. |
| google-fonts MCP server | Extra runtime (`uvx`, a PyPI package). The bundled scripts do the same job. |

## Overlaps and precedence

- `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`: all give design guidance. Order of authority: Addendum 02, then `frontend-design` for direction, then `ui-ux-pro-max` as data, then `web-design-guidelines` as a review checklist.
- `web-quality-audit` already covers accessibility, SEO and Core Web Vitals at summary level. The three split-out skills are for fixing, not for the first audit.
- `vercel-react-best-practices`, `next-performance` and `next-bundle-optimizer` overlap on bundle size. Start from `next-performance`.
- `systematic-debugging` and `verification-before-completion` support the project rule "run lint, typecheck and tests after each step". They do not replace it.
- Motion: `animate` builds, `review-animations` reviews, `emil-design-eng` is the reference behind both. Durations and curves come from `docs/redesign/RESEARCH_DECISIONS.md` (owner set the nav glide to 300 ms).
- Redesign v4 authority: `docs/redesign/OWNER_DECISIONS_V4.md` (Amendment 1 first), then Addendum 03, then Addendum 02. The Addendum 02 line at the top of this file applies only where those are silent.
- `writing-guidelines` is for prose review only. The banned words and punctuation rules in Addendum 02 §3 and `npm run vibe-check` (Task 3) take priority.

## Compatibility notes

- Next.js 16.4.6, React 19.3, Tailwind 4.3, `cacheComponents: true`. The Next.js skills require 16.3 or later, which is met.
- `ui-ux-pro-max` and `google-fonts` suggest items that break project rules (Lucide, shadows, gradients, glassmorphism, Inter and similar fonts, "styles" such as bento or neumorphism). Treat their output as candidates and filter through Addendum 02 §2.
- `next-cache-components-adoption` lists `npx @next/codemod@latest ...` commands. Do not run codemods without checking `git status` first. The working tree already has uncommitted changes.
- Trail of Bits skills are CC BY-SA 4.0. Keep their attribution and licence text if `.claude/skills/` is ever made public. The repository is private as far as this review can tell, so no action is needed now.
- `supply-chain-risk-auditor` makes network calls to advisory sources and GitHub. Run it only on request.

## Needs approval

1. Install `insecure-defaults` as a plugin (`/plugin marketplace add trailofbits/skills`, then `/plugin install insecure-defaults@trailofbits`)? It runs parallel sub-agents, so it is costly. Suggested use: once, in Task 20.
2. Add `@next/playwright` as a dev dependency so `next-cache-components-optimizer` can write `instant()` tests? Not needed before Task 14.
3. Install the google-fonts MCP server? Not recommended.
