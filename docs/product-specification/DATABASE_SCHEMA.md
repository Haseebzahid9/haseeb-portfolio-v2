# Database Schema

| Field | Value |
|---|---|
| Document | DATABASE_SCHEMA.md |
| Product | Haseeb Raza engineering portfolio |
| Version | 1.0 |
| Date | 30 November 2026 |
| Engine | PostgreSQL 15+ on Supabase |
| ORM | Drizzle ORM; this document is the design, `src/server/db/schema.ts` is the implementation |
| Related | [SRS.md](./SRS.md) §7, [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) §6, §8 |

---

## 1. Entity overview

| Entity | Purpose | Priority |
|---|---|---|
| `admin_users` | Allow-list linking Supabase Auth users to admin rights | P0 |
| `projects` | Project metadata and publication state | P0 |
| `project_sections` | Ordered, typed case-study blocks | P0 |
| `project_media` | Images attached to projects, incl. diagram annotations | P0 |
| `project_related` | Manually chosen related projects | P0 |
| `skill_categories` | Groups of skills | P0 |
| `skills` | Technologies and skills | P0 |
| `project_skills` | Technologies used in a project | P0 |
| `experience` | Work and internship history | P0 |
| `experience_skills` | Technologies used in a role | P0 |
| `education` | Degrees and programmes | P0 |
| `messages` | Contact submissions | P0 |
| `site_settings` | Site-wide content as validated JSON per group | P0 |
| `resumes` | Uploaded resume versions | P0 |
| `rate_limit_buckets` | Fixed-window counters for login, contact, assistant | P0 |
| `system_heartbeat` | One row touched daily to keep the free project active | P0 |
| `github_repo_cache` | Last good GitHub snapshot per repository | P1 |
| `activity_log` | Admin actions for the dashboard | P1 |
| `resume_downloads_daily` | Anonymous daily resume download counts | P1 |
| `assistant_requests` | Assistant usage metadata | P2 |

Design choices:

- **UUID primary keys** (`gen_random_uuid()`) on content tables so IDs are not guessable in admin URLs and can be created before insert; `bigint identity` on append-only logs.
- **Settings as keyed JSONB** instead of one wide table or many single-row tables: settings change shape often, are always read as a whole group, and are validated by Zod in code. Searchable, relational data (projects, skills, experience) stays in normal tables.
- **Enumerations** as Postgres enums where values are stable (status, section type); project category as constrained text because it may grow.
- **Months** stored as `date` on the first day of the month; years as `smallint`.

## 2. Enumerated types

| Type | Values |
|---|---|
| `publication_state` | `draft`, `published`, `archived` |
| `project_status` | `shipped`, `in_progress`, `prototype`, `coursework`, `archived` |
| `section_type` | `overview`, `problem`, `motivation`, `objectives`, `solution`, `features`, `architecture`, `process`, `challenges`, `decisions`, `results`, `lessons`, `future`, `gallery`, `custom` |
| `media_kind` | `cover`, `gallery`, `diagram`, `inline`, `og` |
| `employment_type` | `internship`, `part_time`, `full_time`, `freelance`, `volunteer` |
| `location_type` | `on_site`, `remote`, `hybrid` |
| `enquiry_type` | `job`, `freelance`, `collaboration`, `other` |
| `message_status` | `unread`, `read`, `archived` |
| `notification_status` | `pending`, `sent`, `failed` |
| `activity_action` (P1) | `create`, `update`, `delete`, `publish`, `unpublish`, `reorder`, `upload`, `login` |

Project categories (text with CHECK): `web-application`, `website`, `ai`, `computer-vision`, `database`, `systems`, `game`, `other`. Display labels live in code.

## 3. Tables

Conventions for every table unless noted: `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()` maintained by a trigger `set_updated_at()`. Text columns are trimmed by the application; length limits enforced by CHECK constraints and Zod.

### 3.1 `admin_users`

Purpose: single source of truth for who may use the admin (FR-053).

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `user_id` | uuid | no | | PK, FK → `auth.users(id)` ON DELETE CASCADE |
| `email` | citext | no | | UNIQUE |
| `created_at` | timestamptz | no | now() | |

Validation: inserted manually once (SQL in migration seed with placeholder; real ID applied in production via a one-off script).

### 3.2 `projects`

| Column | Type | Null | Default | Constraints / notes |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `slug` | text | no | | UNIQUE; CHECK `slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'` and length 3–80 |
| `title` | text | no | | length 1–120 |
| `summary` | text | yes | | length ≤ 200; required to publish (FR-069) |
| `category` | text | no | `'other'` | CHECK in category list |
| `status` | project_status | no | `'in_progress'` | |
| `publication` | publication_state | no | `'draft'` | |
| `role` | text | yes | | ≤ 120 (e.g. "Solo developer", "Backend developer in a team of 3") |
| `team_size` | smallint | yes | | CHECK 1–50 |
| `period_start` | date | yes | | first of month |
| `period_end` | date | yes | | CHECK `period_end is null or period_end >= period_start` |
| `is_ongoing` | boolean | no | false | CHECK not (`is_ongoing` and `period_end` is not null) |
| `repo_url` | text | yes | | https URL ≤ 2048 |
| `github_repo` | text | yes | | `owner/name` pattern (SRS §11) |
| `demo_url` | text | yes | | https URL |
| `links` | jsonb | no | `'[]'` | Array ≤ 4 of `{label, url}`; validated in Zod; CHECK `jsonb_typeof(links)='array'` |
| `links_note` | text | yes | | ≤ 200 |
| `is_featured` | boolean | no | false | |
| `featured_order` | smallint | yes | | CHECK (`is_featured` and `featured_order` between 1 and 4) or (not `is_featured` and `featured_order` is null) |
| `sort_order` | integer | no | 0 | |
| `cover_media_id` | uuid | yes | | FK → `project_media(id)` ON DELETE SET NULL, DEFERRABLE INITIALLY DEFERRED |
| `og_media_id` | uuid | yes | | FK → `project_media(id)` ON DELETE SET NULL, DEFERRABLE |
| `seo_title` | text | yes | | ≤ 60 |
| `seo_description` | text | yes | | ≤ 160 |
| `published_at` | timestamptz | yes | | set on first publish |
| `created_at`, `updated_at` | timestamptz | no | now() | |

Indexes: `projects_slug_key` (unique); `projects_publication_sort_idx` on (`publication`, `sort_order`); partial unique `projects_featured_order_key` on (`featured_order`) WHERE `is_featured` (no two featured projects share a position, which also caps featured projects at 4 given the CHECK).

### 3.3 `project_sections`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `project_id` | uuid | no | | FK → `projects(id)` ON DELETE CASCADE |
| `type` | section_type | no | | |
| `heading` | text | yes | | ≤ 120; null = default heading for the type |
| `body_md` | text | no | `''` | ≤ 20,000 chars |
| `is_visible` | boolean | no | true | |
| `sort_order` | integer | no | | |
| `created_at`, `updated_at` | timestamptz | no | now() | |

Indexes: (`project_id`, `sort_order`). Unique (`project_id`, `sort_order`) DEFERRABLE INITIALLY DEFERRED so reorder can swap positions inside one transaction.

Why Markdown in a text column rather than JSON blocks or HTML: easy to write and diff, safe to sanitise, portable if the site is ever rebuilt, and readable in backups. Media inside a section is referenced as `![alt](media:{uuid})`, resolved at render time so captions and alt text stay in one place.

### 3.4 `project_media`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `project_id` | uuid | no | | FK → `projects(id)` ON DELETE CASCADE |
| `kind` | media_kind | no | | |
| `storage_base` | text | no | | e.g. `projects/{projectId}/{mediaId}`; derivatives at `/{640,1280,1920}.webp` |
| `width` | integer | no | | original px, CHECK > 0 and ≤ 6000 |
| `height` | integer | no | | CHECK > 0 and ≤ 6000 |
| `byte_size` | integer | no | | original bytes, CHECK ≤ 8,388,608 |
| `alt` | text | yes | | ≤ 250 |
| `is_decorative` | boolean | no | false | CHECK `is_decorative or alt is not null` |
| `caption` | text | yes | | ≤ 300 |
| `long_description` | text | yes | | ≤ 4,000 (diagrams) |
| `annotations` | jsonb | no | `'[]'` | Array ≤ 6 of `{n, x, y, note}`; x/y are 0–1 fractions of the image; note ≤ 240 |
| `sort_order` | integer | no | 0 | |
| `created_at` | timestamptz | no | now() | |

Indexes: (`project_id`, `kind`, `sort_order`).

### 3.5 `project_related`

| Column | Type | Null | Constraints |
|---|---|---|---|
| `project_id` | uuid | no | FK → `projects(id)` ON DELETE CASCADE |
| `related_project_id` | uuid | no | FK → `projects(id)` ON DELETE CASCADE |
| `sort_order` | smallint | no | CHECK 1–2 |

PK (`project_id`, `related_project_id`); CHECK `project_id <> related_project_id`; unique (`project_id`, `sort_order`).

### 3.6 `skill_categories`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `name` | text | no | | UNIQUE, ≤ 60 |
| `slug` | text | no | | UNIQUE, slug pattern |
| `sort_order` | integer | no | 0 | |
| `is_visible` | boolean | no | true | |

### 3.7 `skills`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `category_id` | uuid | no | | FK → `skill_categories(id)` ON DELETE RESTRICT |
| `name` | text | no | | ≤ 60 |
| `slug` | text | no | | UNIQUE (used in `/projects?tech=`) |
| `url` | text | yes | | https |
| `sort_order` | integer | no | 0 | |
| `is_visible` | boolean | no | true | |

Indexes: (`category_id`, `sort_order`); unique (`category_id`, lower(`name`)).

### 3.8 `project_skills` and `experience_skills`

| Column | Type | Constraints |
|---|---|---|
| `project_id` / `experience_id` | uuid | FK ON DELETE CASCADE |
| `skill_id` | uuid | FK → `skills(id)` ON DELETE RESTRICT |
| `is_primary` | boolean, default false | (project_skills only) primary techs shown on entries, ≤ 4 enforced in service |
| `sort_order` | smallint, default 0 | |

PK (`project_id`, `skill_id`) / (`experience_id`, `skill_id`). Index on `skill_id` for filter queries and "used in N projects".

### 3.9 `experience`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `role` | text | no | | ≤ 120 |
| `organisation` | text | no | | ≤ 120 |
| `organisation_url` | text | yes | | https |
| `employment_type` | employment_type | no | `'internship'` | |
| `location` | text | yes | | ≤ 80 |
| `location_type` | location_type | yes | | |
| `start_month` | date | no | | |
| `end_month` | date | yes | | |
| `is_current` | boolean | no | false | CHECK (`is_current` and `end_month` is null) or (not `is_current` and `end_month` is not null and `end_month` >= `start_month`) |
| `description_md` | text | no | `''` | ≤ 1,500 |
| `sort_order` | integer | no | 0 | |
| `is_visible` | boolean | no | true | |
| `created_at`, `updated_at` | timestamptz | no | now() | |

Index: (`is_visible`, `sort_order`, `start_month` desc).

### 3.10 `education`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `degree` | text | no | | ≤ 120 |
| `field` | text | yes | | ≤ 120 |
| `institution` | text | no | | ≤ 160 |
| `institution_url` | text | yes | | https |
| `start_year` | smallint | no | | CHECK 1990–2100 |
| `end_year` | smallint | yes | | CHECK ≥ `start_year` |
| `is_expected` | boolean | no | false | |
| `coursework` | text[] | no | `'{}'` | ≤ 15 items, each ≤ 80 (service) |
| `description_md` | text | no | `''` | ≤ 1,000 |
| `sort_order` | integer | no | 0 | |
| `is_visible` | boolean | no | true | |
| `created_at`, `updated_at` | timestamptz | no | now() | |

### 3.11 `messages`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `name` | text | no | | 2–100 |
| `email` | citext | no | | ≤ 254 |
| `enquiry_type` | enquiry_type | yes | | |
| `company` | text | yes | | ≤ 120 |
| `body` | text | no | | 10–4,000 |
| `status` | message_status | no | `'unread'` | |
| `keep` | boolean | no | false | exempts from retention (FR-085) |
| `notification_status` | notification_status | no | `'pending'` | |
| `notification_error` | text | yes | | ≤ 500, provider error code only |
| `read_at` | timestamptz | yes | | |
| `archived_at` | timestamptz | yes | | |
| `search_tsv` | tsvector | no | generated | GENERATED ALWAYS AS `to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(email,'') || ' ' || coalesce(company,'') || ' ' || body)` STORED |
| `created_at` | timestamptz | no | now() | |

Indexes: (`status`, `created_at` desc); GIN on `search_tsv`; (`created_at`) for retention job.

No IP address, user agent or referrer is stored with messages (NFR-041).

### 3.12 `site_settings`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `key` | text | no | | PK; CHECK in (`identity`, `availability`, `currently`, `contact`, `social`, `seo`, `certifications`, `colophon`, `github_showcase`, `assistant`) |
| `value` | jsonb | no | | validated by the Zod schema for `key` before write |
| `updated_at` | timestamptz | no | now() | |
| `updated_by` | uuid | yes | | FK → `admin_users(user_id)` ON DELETE SET NULL |

Value shapes (Zod, abbreviated):

```ts
identity: { displayName, roleStatement, intro, bioMd, programme, institution,
            graduationYear, location, timezoneLabel, portraitPath?, portraitAlt? }
availability: { state: 'internships'|'junior'|'freelance'|'not_looking',
                detail?: string, availableFrom?: 'YYYY-MM' }
currently: { items: { text: string, url?: string }[], updatedAt: ISODate }
contact: { publicEmail, notificationEmail, replyTimeText }
social: { github, linkedin, others: { label, url }[] }
seo: { titleTemplate, defaultDescription, defaultOgPath? }
certifications: { items: { name, issuer, year?, url? }[] }
colophon: { textMd }
github_showcase: { repos: string[] }               // P1, owner/name, <= 6
assistant: { enabled, dailyRequestCap, storeQuestions } // P2
```

### 3.13 `resumes`

| Column | Type | Null | Default | Constraints |
|---|---|---|---|---|
| `id` | uuid | no | gen_random_uuid() | PK |
| `label` | text | no | | ≤ 80 (e.g. "November 2026") |
| `storage_path` | text | no | | UNIQUE |
| `byte_size` | integer | no | | CHECK ≤ 5,242,880 |
| `download_filename` | text | no | `'Haseeb-Raza-Resume.pdf'` | |
| `is_current` | boolean | no | false | |
| `uploaded_at` | timestamptz | no | now() | |

Partial unique index `resumes_one_current` on (`is_current`) WHERE `is_current` → at most one current version. Service swaps in one transaction (FR-091).

### 3.14 `rate_limit_buckets`

| Column | Type | Null | Constraints |
|---|---|---|---|
| `key` | text | no | e.g. `contact:ip:{sha256(ip+salt)}`, `login:acct:{email-hash}` |
| `window_start` | timestamptz | no | |
| `count` | integer | no | default 1 |
| `expires_at` | timestamptz | no | |

PK (`key`, `window_start`); index on `expires_at`. Increment with `INSERT … ON CONFLICT (key, window_start) DO UPDATE SET count = count + 1 RETURNING count`. Rows deleted daily after expiry (≤ 24 h).

### 3.15 `system_heartbeat`

| Column | Type | Constraints |
|---|---|---|
| `id` | smallint | PK, CHECK `id = 1` |
| `beat_at` | timestamptz | not null |

### 3.16 P1 tables

**`github_repo_cache`**

| Column | Type | Null | Notes |
|---|---|---|---|
| `full_name` | text | no | PK, `owner/name` |
| `data` | jsonb | no | mapped fields only (FR-045) |
| `etag` | text | yes | for conditional requests |
| `fetched_at` | timestamptz | no | |
| `last_error` | text | yes | ≤ 300 |

**`activity_log`**

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint identity | no | PK |
| `actor_id` | uuid | yes | FK → `admin_users(user_id)` ON DELETE SET NULL |
| `action` | activity_action | no | |
| `entity_type` | text | no | `project`, `section`, `media`, `experience`, `education`, `skill`, `message`, `settings`, `resume` |
| `entity_id` | uuid | yes | no FK (entity may be deleted) |
| `summary` | text | no | ≤ 200, e.g. "Published Banking Management System" |
| `created_at` | timestamptz | no | |

Index (`created_at` desc). Retained 12 months.

**`resume_downloads_daily`**: `day date` PK, `count integer not null default 0`.

### 3.17 P2 table `assistant_requests`

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint identity | no | PK |
| `created_at` | timestamptz | no | index |
| `question_chars` | smallint | no | |
| `input_tokens`, `output_tokens` | integer | yes | |
| `latency_ms` | integer | yes | |
| `refused` | boolean | no | |
| `error_code` | text | yes | |
| `question_text` | text | yes | only when `assistant.storeQuestions` is true |
| `expires_at` | timestamptz | no | created_at + 30 days; purged daily |

## 4. ER diagram

```mermaid
erDiagram
  admin_users ||--o{ site_settings : "updated_by"
  admin_users ||--o{ activity_log : "actor (P1)"
  projects ||--o{ project_sections : has
  projects ||--o{ project_media : has
  projects |o--o| project_media : "cover / og"
  projects ||--o{ project_related : "relates"
  projects ||--o{ project_skills : uses
  skills ||--o{ project_skills : "used in"
  skill_categories ||--o{ skills : groups
  experience ||--o{ experience_skills : uses
  skills ||--o{ experience_skills : "used in"

  projects {
    uuid id PK
    text slug UK
    text title
    project_status status
    publication_state publication
    bool is_featured
    smallint featured_order
    uuid cover_media_id FK
  }
  project_sections {
    uuid id PK
    uuid project_id FK
    section_type type
    text body_md
    int sort_order
  }
  project_media {
    uuid id PK
    uuid project_id FK
    media_kind kind
    text alt
    jsonb annotations
  }
  skills {
    uuid id PK
    uuid category_id FK
    text slug UK
  }
  experience {
    uuid id PK
    text role
    text organisation
    date start_month
    date end_month
  }
  education {
    uuid id PK
    text degree
    text institution
    smallint start_year
  }
  messages {
    uuid id PK
    citext email
    message_status status
    notification_status notification_status
  }
  site_settings {
    text key PK
    jsonb value
  }
  resumes {
    uuid id PK
    bool is_current
  }
```

Standalone tables (no relations): `education`, `messages`, `resumes`, `rate_limit_buckets`, `system_heartbeat`, `github_repo_cache`, `resume_downloads_daily`, `assistant_requests`.

## 5. Relationships explained

- A **project** owns its sections and media (composition): they cannot exist without it and are deleted with it.
- A project optionally points to one of its own media items as **cover** and one as **OG image**. The FK is deferrable so a project and its first media can be created in one transaction. A service-level check ensures the referenced media belongs to the same project.
- **Skills** are shared reference data. Projects and experience link to them through join tables. Deleting a skill in use is blocked at the database (RESTRICT); the admin flow unlinks explicitly first (FR-077).
- **Related projects** is a directed self-relation with at most two entries per project.
- **Settings** are independent groups; no foreign keys except the editor.

## 6. Delete behaviour

| Deleted | Effect |
|---|---|
| Project | Cascades to sections, media rows, related rows (both directions), project_skills; service deletes storage objects after commit and logs failures for retry by the daily job |
| Project media | `cover_media_id`/`og_media_id` set null; publish check then blocks re-publish without a cover; inline `media:` references render nothing and the admin shows a warning |
| Skill | Blocked while linked (RESTRICT) |
| Skill category | Blocked while it has skills |
| Experience | Cascades to experience_skills |
| Message | Hard delete (FR-083) |
| Resume | Blocked if current (service); storage object removed |
| Auth user | Cascades to `admin_users`; `updated_by`/`actor_id` set null |

Soft delete is not used: archived projects (`publication = 'archived'`) and archived messages cover the "hide but keep" need.

## 7. Data integrity

- CHECK constraints mirror the Zod rules for lengths, ranges and date ordering, so integrity holds even if a bug bypasses validation.
- Optimistic concurrency: updates include `WHERE updated_at = $expected`; zero rows → 409 Conflict.
- Reorders run in one transaction with deferred unique constraints.
- Publication rules (FR-069) are enforced in the service; the database guarantees only structural integrity.
- Timestamps in UTC; month fields always day 1 (`date_trunc('month', …)` applied in service).
- `citext` for emails avoids case-duplicate confusion.

## 8. Security considerations

- RLS **enabled** on every table in the `public` schema with no policies for `anon` or `authenticated`: the PostgREST API exposes nothing.
- The application connects as role `portfolio_app` with `SELECT, INSERT, UPDATE, DELETE` on application tables only; no `CREATE`, no access to `auth` schema except `SELECT` on `auth.users(id)` if needed for FK. Migrations run as a separate `portfolio_migrator` role from CI only.
- No secrets in the database. Message content is the only personal data; IPs are never stored in plain form.
- Backups encrypted before leaving GitHub Actions (SYSTEM_ARCHITECTURE §14).
- Supabase project settings: disable public sign-ups; enforce SSL connections; restrict network access to the database where the plan allows.

## 9. Storage strategy

| Data | Where | Why |
|---|---|---|
| Structured content | Postgres tables | Queries, joins, integrity |
| Long text | Markdown in `text` columns | Simple, diffable, safe |
| Settings | `site_settings` JSONB | Flexible shape, whole-group reads |
| Images | Supabase Storage `media` bucket, WebP derivatives, immutable paths | CDN cacheable forever; new upload = new path |
| Raw uploads | `media-staging` (private, 24 h) | Validation before anything becomes public |
| Resumes | `resumes` (private) | Served only through `/resume` signed URL |

Estimated size at launch: < 5 MB of table data; < 200 MB of images. Well within the free tier's 500 MB database and 1 GB storage.

## 10. Migration strategy

1. Drizzle schema in TypeScript is the source of truth; `drizzle-kit generate` produces SQL migrations committed under `drizzle/`.
2. Hand-written SQL migrations are allowed for things Drizzle does not model well (RLS enable statements, roles, generated `tsvector`, deferrable constraints, triggers). They live in the same folder and sequence.
3. CI applies migrations to the preview database on each PR and to production on merge, before the deployment is promoted (SRS DEP-02).
4. **Expand → migrate → contract:** additive changes first (new nullable column), code deploy, backfill, then constraint tightening and removal of old columns in a later release. This keeps the previous deployment working for rollback.
5. Never edit a migration that has run in production; add a new one.
6. **Seed script** (`scripts/seed.ts`) loads only verified facts (RESEARCH_REFERENCES §1.1): education, the two internships, skill categories and skills from the CV, and empty project shells for the four CV projects in `draft` with titles only. It must not create project descriptions, results or images.

## 11. Query patterns (for index validation)

| Query | Index used |
|---|---|
| Published projects ordered for `/projects` | `projects_publication_sort_idx` |
| Featured projects for `/` | partial `projects_featured_order_key` |
| Project by slug | `projects_slug_key` |
| Sections of a project in order | (`project_id`, `sort_order`) |
| Projects using a skill (filters, "used in N") | `project_skills(skill_id)` |
| Inbox default view | (`status`, `created_at` desc) |
| Inbox search | GIN `search_tsv` |
| Retention cleanup | `messages(created_at)`, `rate_limit_buckets(expires_at)` |
