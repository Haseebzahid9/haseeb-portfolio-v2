# Claude workflow: which skill for which task

Use only the skills that fit the task at hand. Never invoke all of them. Skills are listed in `AI_SKILLS_REGISTRY.md`.

## Design authority

1. `docs/product-specification/SPEC_ADDENDUM_02_REDESIGN.md` (hard rules in §2, palette in §3).
2. `SPEC_ADDENDUM_01_CONTENT_MAP.md`, then the original specification documents.
3. `CLAUDE.md` and this file.
4. Skills. They advise and never override items 1 to 3.

If a skill suggests a gradient, shadow, blur, Lucide icon, bento grid, banned font, soft radius, hover movement or any other item in Addendum 02 §2, drop the suggestion and say so in the task notes.

## Skills per task type

| Task type | Use | Notes |
|---|---|---|
| Design research (Tasks 3, 4, 5) | `ui-ux-pro-max`, `google-fonts` | Research and checks only. Never pick a "style" for the site from them. Do not use `--persist`. Display fonts must come from outside the excluded list and load through `next/font`. |
| Public UI (Tasks 6 to 14, 18) | `frontend-design`, `vercel-react-best-practices`, `vercel-composition-patterns` | Add `next-performance` or `next-bundle-optimizer` when a route or bundle is slow. |
| Motion (Tasks 5, 9) | `frontend-design` plus the motion skills named in the build prompt, when they are installed | `emil-design-eng`, `animate` and `review-animations` are not in `.claude/skills/` yet. |
| Backend, database, auth (Tasks 2, 11, 12, 15, 17, 19) | `supabase`, `supabase-postgres-best-practices` | Schema changes still go through new Drizzle migrations only. |
| Copy and content (Tasks 2, 13, 14) | `writing-guidelines` | Addendum 02 §3 and `npm run vibe-check` decide on banned words and punctuation. |
| QA and accessibility (Tasks 14, 20) | `webapp-testing`, `web-design-guidelines`, `web-quality-audit`, then `web-quality-accessibility`, `web-quality-seo`, `web-quality-core-web-vitals` to fix what the audit found | |
| Security review (Tasks 15 to 20) | `sharp-edges` for APIs and config, `differential-review` for the diff of a task, `supply-chain-risk-auditor` after dependency changes | `insecure-defaults` is not installed (needs approval). |
| Debugging and verification | `systematic-debugging` for any failing test or bug, `test-driven-development` for new logic, `verification-before-completion` before every "done", `receiving-code-review` when feedback arrives | |

## Testing process

1. Write or update tests for the requirements in the plan (cite FR, NFR and SEC ids).
2. After each step run `npm run lint`, `npm run typecheck` and `npm test`. Fix failures before moving on.
3. For UI, add Playwright checks at 390 and 1440 px, keyboard-only and reduced-motion runs, and axe.
4. From Task 3 on, run `npm run vibe-check`. From Task 1 on, use `npm run shots -- <label>` for screenshots.
5. Report only commands that actually ran, with their real results.

## Security review process

1. Every admin page and route calls `requireAdmin()`. Mutations also call `assertSameOrigin()`.
2. Validate input with Zod on the server. Parameterised queries only. No raw HTML from Markdown.
3. No secrets in client code. Never print `.env` values.
4. For each task that touches auth, uploads, the tracker or the assistant: run `differential-review` on the task's diff, and `sharp-edges` on new config or API surfaces.
5. After any dependency change: `supply-chain-risk-auditor`. Ask before adding libraries (CLAUDE.md stack rule).
6. Final pass in Task 20 against SRS §13.7.

## Rules against unnecessary changes

- Touch only the files the task needs. Do not reformat, rename or reorganise unrelated code.
- The working tree may hold uncommitted work. Check `git status` before any command that rewrites files (codemods, formatters, generators).
- Do not add a dependency, a plugin, an MCP server or a hook without asking.
- Never delete files without showing the list first. Never edit a migration that has run.
- Do not copy skill text into `CLAUDE.md`. Link to it.
- One task at a time. Stop after each task and wait for "continue".
