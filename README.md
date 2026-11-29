# Haseeb Raza portfolio

Specification: `docs/product-specification/`. Rules for contributors and Claude Code: `CLAUDE.md`. Phase prompts: `docs/PHASE_PROMPTS.md`.

## Setup

1. Install Node.js 20.9 or newer.
2. `npm install`
3. `npm run dev`, then open http://localhost:3000 (design tokens at /dev/tokens, add ?grid=1 for the column grid).

## Commands

`npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e` (first run: `npx playwright install chromium`), `npm run build`.

Backend setup (Supabase, environment variables, migrations, seed, first admin): `docs/supabase-setup.md`. Database commands: `npm run db:generate`, `db:migrate`, `db:seed`, `db:add-admin`.
