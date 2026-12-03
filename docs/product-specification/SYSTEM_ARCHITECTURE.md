# System Architecture

| Field | Value |
|---|---|
| Document | SYSTEM_ARCHITECTURE.md |
| Product | Haseeb Raza engineering portfolio |
| Version | 1.0 |
| Date | 30 November 2026 |
| Related | [SRS.md](./SRS.md), [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md), [API_SPECIFICATION.md](./API_SPECIFICATION.md) |

---

## 1. Architecture overview

A single Next.js application (one repository, one deployment) serves three things: the static-first public site, the dynamic admin dashboard, and a versioned REST API. Supabase provides Postgres, authentication and file storage. Three small external services handle email (Resend), bot protection (Cloudflare Turnstile) and, from P1, GitHub data. There are no separate backend servers, queues or microservices; at this scale they would add operational work without benefit.

Guiding decisions:

1. **Static by default.** Public pages are pre-rendered and revalidated on demand when content changes, so visitors never wait on the database and traffic spikes cost nothing (NFR-045, NFR-058).
2. **Server-only data access.** The browser never talks to the database. All reads and writes go through server code that validates input and checks authorisation.
3. **One service layer, two entry points.** Public pages call server services directly; the admin UI and any external client call the REST API, which calls the same services.
4. **Few vendors.** Supabase covers database, auth and storage, which would otherwise be three providers.

## 2. Technology stack and rationale

| Layer | Choice | Why it is needed | Considered and not chosen |
|---|---|---|---|
| Framework | **Next.js 16.x (App Router), React 19** | SSG + on-demand revalidation, route handlers for the API, image optimisation, metadata API, OG image generation in one framework. 16.x is the Active LTS line. | Astro (excellent for static, weaker for an authenticated admin app); Remix/React Router (fine, fewer built-in SEO/OG tools) |
| Language | **TypeScript (strict)** | Shared types from DB schema to UI | n/a |
| Styling | **Tailwind CSS v4** with CSS-variable tokens | Fast to build, tokens enforced in one theme file | CSS Modules only (more boilerplate for the admin) |
| Admin components | **shadcn/ui** on Radix primitives | Accessible dialogs, menus, tables, forms without writing them | Full component libraries (MUI, Mantine): heavier, harder to restyle |
| Public components | Hand-built on the same primitives | Distinct look (UI_UX §16) | Using shadcn defaults publicly |
| Motion | **CSS transitions** (Motion library deferred) | Only one load sequence and feedback transitions are needed | Motion for everything: unnecessary JS |
| Database | **PostgreSQL via Supabase** | Relational content model, JSONB for settings, RLS, free tier | MongoDB (he knows it, but the content is relational); SQLite/Turso (no bundled auth/storage) |
| ORM / migrations | **Drizzle ORM + drizzle-kit** | Typed queries, SQL-like, versioned migrations | Prisma (heavier client, extra engine); raw Supabase JS client (weaker typing for joins, ties code to PostgREST) |
| Auth | **Supabase Auth** (email + password, TOTP in P1) with `@supabase/ssr` | Hosted, cookie-based SSR sessions, MFA built in | Auth.js / Better Auth (more setup for one user); custom auth (unnecessary risk) |
| Validation | **Zod** | One schema shared by forms, API and services | n/a |
| Storage | **Supabase Storage** | Same vendor, signed upload URLs, public buckets for published assets | Cloudinary (he used it before; adds a vendor), Vercel Blob (fine, but another vendor) |
| Image processing | **sharp** (Node runtime) | Signature check, re-encode, EXIF strip, derivatives | Client-side resizing (untrusted) |
| Markdown | **unified: remark-parse, remark-gfm, remark-rehype, rehype-sanitize, Shiki** | Safe server-side rendering with syntax highlighting at build time | MDX (allows arbitrary components, larger risk surface); rich-text editor with HTML storage (harder to sanitise and diff) |
| Email | **Resend** + React Email template | Simple API, free tier covers owner notifications (100/day) | Gmail SMTP (he used it; app passwords are fragile in serverless) |
| Bot protection | **Cloudflare Turnstile** | Free, privacy-friendly, server-verified | reCAPTCHA (heavier, tracking concerns), honeypot only (insufficient alone) |
| Rate limiting | **Postgres fixed-window buckets** (table `rate_limit_buckets`) | No extra vendor; volume is tiny | Upstash Ratelimit (good; documented swap-in if Postgres latency or load becomes an issue) |
| Hosting | **Vercel** | First-class Next.js, preview deployments, cron, analytics | Netlify, self-hosting (more work) |
| Analytics (P1) | **Vercel Web Analytics** | Cookie-free page views | Google Analytics (cookies, consent), self-hosted Umami (another service to run) |
| GitHub (P1) | **GitHub REST API** with fine-grained read-only token | Repository facts | GraphQL (only needed for contribution data, which is rejected) |
| LLM (P2) | Provider behind adapter [TBD: Google Gemini or Anthropic Claude Haiku] | Optional assistant | Self-hosted models (cost, ops) |
| Testing | **Vitest, Playwright, axe-core, Lighthouse CI** | Unit/integration, E2E, accessibility, performance | Jest (slower with ESM/TS) |
| CI | **GitHub Actions** | Lint, typecheck, test, migrations, backups | n/a |

## 3. High-level architecture diagram

```mermaid
flowchart LR
  subgraph Client["Browser"]
    PUB[Public pages<br/>static HTML + small JS]
    ADM[Admin UI<br/>React client components]
  end

  subgraph Vercel["Vercel (Next.js app)"]
    CDN[(CDN / static cache)]
    RSC[Server components<br/>public + admin pages]
    API[Route handlers<br/>/api/v1/public, /api/v1/admin]
    PX[proxy.ts<br/>session refresh, admin redirect]
    SVC[Service layer<br/>src/server/services]
    CRON[Vercel Cron<br/>daily jobs]
  end

  subgraph Supabase
    AUTH[Supabase Auth]
    PG[(Postgres)]
    ST[(Storage buckets)]
  end

  TS[Cloudflare Turnstile]
  RS[Resend]
  GH[GitHub REST API]
  LLM[LLM provider<br/>P2 optional]
  GHA[GitHub Actions<br/>CI + daily backup]

  PUB --> CDN --> RSC
  PUB -- contact POST --> API
  PUB -- widget --> TS
  ADM --> PX --> RSC
  ADM -- fetch --> API
  RSC --> SVC
  API --> SVC
  SVC --> PG
  SVC --> ST
  PX --> AUTH
  API --> AUTH
  SVC --> TS
  SVC --> RS
  SVC -. P1 .-> GH
  SVC -. P2 .-> LLM
  CRON --> API
  GHA --> PG
```

## 4. Frontend architecture

### 4.1 Rendering strategy

| Route | Rendering | Cache tags |
|---|---|---|
| `/`, `/projects`, `/about`, `/contact` | Static, revalidated on demand | `settings`, `projects`, `experience`, `education`, `skills` |
| `/projects/[slug]` | Static per slug via `generateStaticParams`; new slugs rendered on first request then cached | `projects`, `project:{slug}` |
| `/resume` | Dynamic route handler (redirect) | none |
| `/admin/**` | Dynamic, `no-store` | none |
| Draft preview | Next.js draft mode (dynamic) for the owner only | none |
| `sitemap.xml`, `robots.txt`, OG images | Static, revalidated with `projects`/`settings` | same |

Implementation note: use Next.js 16 tag-based caching (`'use cache'` with `cacheTag`, or the equivalent tagged data cache) in service read functions, and call `revalidateTag` from mutations. Exact API names should be taken from the docs matching the installed 16.x version.

### 4.2 Folder structure

```
src/
  app/
    (public)/
      layout.tsx                # header, footer, skip link
      page.tsx                  # /
      work/page.tsx
      work/[slug]/page.tsx
      about/page.tsx
      contact/page.tsx
    resume/route.ts             # GET /resume -> 302
    admin/
      login/page.tsx
      (dashboard)/layout.tsx    # sidebar shell, server-side guard
      (dashboard)/page.tsx
      (dashboard)/projects/...
      (dashboard)/experience/page.tsx
      (dashboard)/education/page.tsx
      (dashboard)/skills/page.tsx
      (dashboard)/messages/...
      (dashboard)/settings/page.tsx
    api/v1/public/...           # see API_SPECIFICATION
    api/v1/admin/...
    api/v1/cron/...             # protected by CRON_SECRET
    sitemap.ts
    robots.ts
    not-found.tsx
    error.tsx
  server/                       # import 'server-only' in every file
    db/schema.ts                # Drizzle schema
    db/client.ts
    services/                   # projects, sections, media, experience, education,
                                # skills, messages, settings, resumes, github, assistant
    auth/requireAdmin.ts
    validation/                 # Zod schemas (shared with client via src/lib/schemas)
    markdown/render.ts
    storage/
    email/
    ratelimit/
    http/                       # error envelope, origin check, request id
  lib/                          # client-safe utilities and shared Zod schemas
  components/
    public/                     # Hero, ProjectEntry, DiagramPlate, SpecBlock, Filters...
    admin/
    ui/                         # shadcn components
  styles/
    tokens.css                  # all design tokens (UI_UX §7)
proxy.ts                        # (named middleware.ts before Next.js 16)
drizzle/                        # generated migrations
tests/                          # unit, integration, e2e
```

### 4.3 Client JavaScript budget

Client components only where needed: mobile menu, copy-email button, work filters, contact form, annotation popovers, (P1) diagram viewer, (P2) assistant panel. Everything else is a server component. Turnstile script loads only when the contact form scrolls into view (NFR-004).

## 5. Backend architecture

- **Route handlers** (`app/api/v1/**/route.ts`) are thin: parse request, run guards (auth, origin, rate limit), validate with Zod, call a service, map the result to the response envelope.
- **Services** contain business rules (publish checks, featured limit, resume swap, cascade cleanup) and are the only code that touches Drizzle.
- **Guards** are composable functions: `requireAdmin()`, `assertSameOrigin()`, `rateLimit(key, limit, window)`.
- **Transactions** wrap multi-step writes (reorder, resume swap, project delete with storage cleanup records).
- **Post-response work** (email notification, activity log) runs with Next.js `after()` so the visitor's response is not delayed.

```mermaid
sequenceDiagram
  participant C as Admin UI
  participant P as proxy.ts
  participant H as Route handler
  participant G as Guards
  participant S as Service
  participant D as Postgres
  C->>P: PATCH /api/v1/admin/projects/:id
  P->>P: Refresh Supabase session cookie
  P->>H: forward
  H->>G: requireAdmin() + assertSameOrigin()
  G-->>H: admin user
  H->>H: Zod parse body
  H->>S: updateProject(id, data, expectedUpdatedAt)
  S->>D: UPDATE ... WHERE id AND updated_at = expected
  D-->>S: row or 0 rows
  S-->>H: project or ConflictError
  H->>H: revalidateTag('projects'), ('project:slug')
  H-->>C: 200 project / 409 conflict
```

## 6. Database architecture

- Supabase Postgres, accessed by the server through the **transaction pooler** connection string (suitable for serverless), with prepared statements disabled as the pooler requires.
- Drizzle schema in `src/server/db/schema.ts` is the source of truth; migrations generated by drizzle-kit and committed.
- RLS enabled on every table with **no** permissive policies for `anon`/`authenticated`. The server connects as a dedicated Postgres role with table privileges (not the Supabase service key over HTTP). Result: even if the public anon key is used against PostgREST, no rows are readable or writable.
- Full table design: DATABASE_SCHEMA.md.

## 7. Authentication and authorization

### 7.1 Authentication

- Supabase Auth email/password; public sign-ups disabled.
- `@supabase/ssr` stores the session in cookies (HttpOnly, Secure, SameSite=Lax).
- `proxy.ts` refreshes the session on `/admin/*` and `/api/v1/admin/*` and redirects unauthenticated page requests to `/admin/login?next=…`.
- Login is performed by a server route (`POST /api/v1/admin/auth/login`) so rate limiting applies before Supabase is called.
- P1: TOTP enrolment via Supabase MFA; login requires AAL2 when a factor exists.

### 7.2 Authorization

- **Never rely on the proxy alone.** Proxy/middleware checks can be bypassed by framework bugs (a 2025 Next.js advisory showed exactly this), so every admin page layout and every admin route handler calls `requireAdmin()`.
- `requireAdmin()` → `supabase.auth.getUser()` (verifies the JWT with Supabase, not just decodes it) → looks up `admin_users.user_id` → returns admin or throws 401/403. A 403 also signs the user out.
- Mutations additionally check `Origin` equals the site origin (CSRF defence; SameSite=Lax covers most cases, the Origin check closes the rest).

## 8. Storage

| Bucket | Visibility | Contents | Path pattern |
|---|---|---|---|
| `media` | Public read | Processed WebP derivatives of published project images | `projects/{projectId}/{mediaId}/{width}.webp` |
| `media-staging` | Private | Raw uploads awaiting validation; auto-cleaned after 24 h | `uploads/{uuid}` |
| `resumes` | Private | Resume PDFs | `resumes/{resumeId}.pdf` |
| `site` | Public read | Portrait, default OG image | `site/{key}/{uuid}.webp` |

**Upload flow (two-step, because Vercel functions accept request bodies of only about 4.5 MB):**

1. Admin requests `POST /api/v1/admin/uploads` with filename, size and intended kind → server validates size/kind and returns a Supabase **signed upload URL** into `media-staging` (or `resumes` staging path).
2. Browser uploads the file directly to Storage.
3. Admin calls `POST /api/v1/admin/projects/:id/media` (or `/admin/resumes`) with the staging path → server downloads the object, checks the file signature (magic bytes), checks dimensions, re-encodes with sharp (strips metadata), writes derivatives to `media`, creates the DB record, deletes the staging object.

Media of draft projects is written to `media` under a random path but not linked publicly until publish; preview uses the same URLs (unguessable UUID paths) [DECISION: acceptable for portfolio drafts; switch to signed URLs if a project is sensitive].

`/resume` redirects to a short-lived (10 min) signed URL for the current PDF, with `download` filename set, so the bucket can stay private and old versions are never public (FR-041–FR-044).

## 9. GitHub integration (P1)

| Aspect | Design |
|---|---|
| Data | Per linked repo: description, language, stargazers, archived, fork, pushed_at, html_url. Owner-selected showcase repos for "On GitHub" list. |
| Auth | Fine-grained personal access token with read-only access to public repositories, stored as `GITHUB_TOKEN`. 5,000 requests/hour authenticated vs 60 unauthenticated. |
| Calls | `GET /repos/{owner}/{repo}` per repository; ETag stored and sent as `If-None-Match` (304 responses are cheap). |
| Schedule | Refreshed by a daily cron and on demand from the dashboard (rate-limited, FR-050); data cache TTL 6 h. |
| Storage | Last good snapshot in `github_repo_cache` (FR-048). |
| Fallback | Snapshot → omit fields; never block rendering (FR-049, NFR-003). |
| Freshness shown | "Last updated" is the repo's `pushed_at` month; site shows no "fetched at" time to visitors. |
| Rejected | Contribution heatmap and total-stars widgets (PRD §13). |

## 10. Email integration

- Resend API from the server; sender `notifications@[domain]` on a verified domain [TBD]; until a domain exists, Resend's onboarding sender to the owner's own address.
- One template: "New message from {name}" with all fields, reply-to set to visitor's address, link to `/admin/messages/{id}`.
- Sent after the response via `after()`, 5 s timeout, one retry after 2 s; status recorded on the message (`sent` / `failed`); dashboard offers manual resend.
- No emails are sent to visitors (avoids being an open relay and saves quota) [DECISION].

## 11. Portfolio assistant architecture (P2, optional)

### 11.1 Is RAG needed?

No. Estimated published content at launch: bio (~300 words), 2 experience entries, 1 education entry, ~40 skills, 4–7 case studies at ~800–1,500 words each. That is roughly 8,000–14,000 words, about 11k–20k tokens. Modern models accept far more in one prompt. Retrieval would add an embedding pipeline, a vector store, chunking rules and a new class of error (relevant chunk not retrieved) without improving accuracy at this size.

**Chosen approach: structured context stuffing.** At publish time, the server builds a "context bundle": all published content serialised as labelled plain text blocks with their source URL, cached under tag `assistant-context`. Each question sends system rules + bundle + up to 6 turns + question.

**Reconsider RAG** only if the bundle exceeds ~50k tokens (for example, if long notes or documents are added), in which case use Postgres `pgvector` in the same Supabase project rather than a new vendor.

### 11.2 Components

```mermaid
flowchart TD
  UI[Assistant panel] -->|POST /api/v1/public/assistant| H[Handler]
  H --> RL[Rate limit + daily budget check]
  RL --> V[Zod: 1-500 chars, history <= 6]
  V --> CB[Load cached context bundle]
  CB --> PB[Prompt builder<br/>rules / context / history / question]
  PB --> AD["Provider adapter<br/>generateAnswer()"]
  AD --> P1[Provider A]
  AD -.-> P2[Provider B]
  AD --> ST[Stream to client]
  ST --> LOG[assistant_requests: metadata only]
```

### 11.3 Safety and cost

- **Grounding rules (system prompt):** answer only from the bundle; cite source labels; if not present, say so and point to `/contact`; refuse personal topics listed in FR-105; never claim skills or results not in the bundle; reply in plain text.
- **Prompt-injection defence:** visitor text is wrapped in clearly delimited data blocks; the model has no tools, no browsing and no access to anything beyond the bundle, so a successful injection can at worst produce a bad answer about public content. Output rendered as plain text; links shown only if they match the site's own domain.
- **Cost control:** max output 400 tokens; model chosen from the provider's small/fast tier; per-IP limits (FR-106); global daily request cap derived from a monthly budget setting; automatic disable when the cap is hit; kill switch in settings.
- **Quality:** an evaluation set of ~30 questions (answerable, unanswerable, adversarial) run before enabling and after each model change; target: zero fabricated facts on the set.

## 12. Caching

| Data | Mechanism | Invalidation |
|---|---|---|
| Public page HTML | Static generation + CDN | `revalidateTag` from mutations (FR-068, FR-078, FR-089) |
| Service reads | Tagged data cache | Same tags |
| GitHub data | Data cache 6 h + DB snapshot | Cron, manual refresh |
| Assistant context bundle | Tagged cache | Rebuilt on any publish/settings change |
| Images | Supabase CDN + `next/image` | New object path per upload (immutable) |
| Admin | `no-store` | n/a |

Cache tags: `settings`, `projects`, `project:{slug}`, `experience`, `education`, `skills`, `github`, `assistant-context`.

## 13. Environment variables

Validated at startup with a Zod schema (`src/server/env.ts`); the build fails if a required variable is missing.

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Yes | Canonical origin (e.g. `https://[domain]`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes | Auth client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Yes | Auth client (no data access due to RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Yes | Storage admin operations, auth admin checks |
| `DATABASE_URL` | Server | Yes | Pooled Postgres connection for Drizzle |
| `DATABASE_URL_DIRECT` | CI only | Yes | Migrations and backups |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Yes | Widget |
| `TURNSTILE_SECRET_KEY` | Server | Yes | Siteverify |
| `RESEND_API_KEY` | Server | Yes | Email |
| `NOTIFY_FROM_EMAIL` | Server | Yes | Sender |
| `IP_HASH_SALT` | Server | Yes | Salt for hashed IPs in rate limiting |
| `CRON_SECRET` | Server | Yes | Authorises `/api/v1/cron/*` |
| `GITHUB_TOKEN` | Server | P1 | GitHub API |
| `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL` | Server | P2 | Assistant |
| `SENTRY_DSN` | Server + public | P1 optional | Error monitoring |

Production and Preview environments use different Supabase projects, Turnstile keys (test keys in Preview) and Resend keys.

## 14. Deployment, jobs and backups

```mermaid
flowchart LR
  DEV[Feature branch] -->|PR| CI[GitHub Actions:<br/>lint, typecheck, unit,<br/>integration, build]
  CI --> MIGP[Apply migrations<br/>to preview DB]
  MIGP --> PREV[Vercel preview deploy]
  PREV --> E2E[Playwright + axe +<br/>Lighthouse CI on preview URL]
  E2E -->|merge to main| MIG[Apply migrations<br/>to production DB]
  MIG --> PROD[Vercel production deploy]
  PROD --> SMOKE[Smoke tests]
```

| Job | Runner | Schedule | Action |
|---|---|---|---|
| Keep-alive | Vercel Cron → `/api/v1/cron/keepalive` | Daily | `SELECT 1` and touch a heartbeat row so the free project is not paused |
| Message retention | Vercel Cron → `/api/v1/cron/retention` | Daily | FR-085; delete expired rate-limit buckets and staging uploads |
| GitHub refresh (P1) | Vercel Cron → `/api/v1/cron/github` | Daily | FR-045–FR-048 |
| Backup | GitHub Actions | Daily 02:00 PKT | `pg_dump` (custom format) of production, encrypted with `age`, stored as a workflow artifact in a private repository with 30-day retention; Storage objects synced weekly with the Supabase CLI |
| Restore drill | Manual | Monthly | Restore latest dump into a scratch Supabase project, run integration smoke tests |

Rollback: promote the previous Vercel deployment; migrations follow expand-then-contract so the previous build still works against the new schema.

## 15. Error handling, logging and monitoring

- **Error model:** services throw typed errors (`ValidationError`, `NotFoundError`, `ConflictError`, `AuthError`, `ForbiddenError`, `RateLimitError`, `ExternalServiceError`); one mapper converts them to the API envelope and HTTP status (API_SPECIFICATION §3).
- **Request IDs:** generated in the proxy or handler, returned in `x-request-id` and included in every log line and error body.
- **Logging:** structured JSON to stdout (Vercel runtime logs): level, requestId, route, actor (`admin` or `visitor`), duration, error code. Never log message bodies, emails, IPs (hashed only), tokens or passwords.
- **Monitoring (P1):** Sentry free tier for server and client errors with PII scrubbing; an external uptime check on `/` and `/api/v1/public/health` every 5 minutes; Vercel Speed Insights optional for field Web Vitals.
- **Alerts:** uptime failure and Resend failure rate > 0 on a day email the owner.

## 16. Security architecture summary

Detailed requirements are SRS §9 (SEC-01–SEC-20). Layered view:

| Layer | Controls |
|---|---|
| Edge | HTTPS/HSTS, security headers, CSP with nonces, Vercel platform DDoS protection |
| Public input | Turnstile, honeypot, rate limits, Zod, size limits |
| Admin access | Supabase Auth, allow-list, server-side checks per request, Origin check, (P1) TOTP |
| Data | Server-only access, RLS deny-all for client roles, parameterised queries, least-privilege DB role |
| Content | Markdown sanitisation, image re-encoding, no SVG/HTML uploads |
| Secrets | Vercel env vars, `server-only` imports, separate preview/prod credentials |
| Recovery | Daily encrypted backups, restore drills, deployment rollback |

## 17. Data flow summary

1. **Visitor reads a page:** CDN serves pre-rendered HTML → browser loads small JS for interactive parts → images from Supabase CDN via `next/image`. No database call per visit.
2. **Visitor submits contact form:** browser validates → Turnstile token → `POST /api/v1/public/contact` → rate limit (Postgres) → Zod → Siteverify → insert message → 201 → after response: Resend email → update notification status.
3. **Owner edits content:** admin UI → REST API → guards → service → Postgres (transaction) → `revalidateTag` → next visitor request regenerates affected pages → CDN updated.
4. **Owner uploads image:** signed URL → direct upload to staging → finalize endpoint → sharp processing → public bucket → DB record.
5. **Resume download:** `/resume` → service finds current version → (P1) increments daily counter → signed URL → 302.
6. **GitHub refresh (P1):** cron → service → GitHub REST with ETag → snapshot table → `revalidateTag('github')`.
7. **Assistant question (P2):** panel → handler → limits → cached bundle → provider adapter → streamed answer → metadata log.
