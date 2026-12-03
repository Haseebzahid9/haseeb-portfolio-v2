# API Specification

| Field | Value |
|---|---|
| Document | API_SPECIFICATION.md |
| Product | Haseeb Raza engineering portfolio |
| Version | API v1, document 1.0 |
| Date | 30 November 2026 |
| Base URL | `https://[domain]/api/v1` [TBD domain] |
| Related | [SRS.md](./SRS.md) §4, §8; [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md); [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) §5, §7 |

---

## 1. Conventions

| Topic | Rule |
|---|---|
| Style | Resource-oriented REST; plural nouns; actions that are not CRUD use a sub-resource verb (`/publish`) |
| Format | JSON (`application/json; charset=utf-8`); field names camelCase |
| Versioning | Path prefix `/api/v1`; breaking changes require `/api/v2` |
| IDs | UUID strings; public endpoints address projects by `slug` |
| Dates | ISO 8601 UTC (`2026-11-30T10:15:00Z`); months as `YYYY-MM` |
| Pagination | Cursor-based where lists can grow (`?limit=20&cursor=…`; response `nextCursor` or null); small lists return all rows |
| Concurrency | Mutations on existing rows send `expectedUpdatedAt`; mismatch → 409 |
| Request ID | Every response has `x-request-id`; errors include it in the body |
| Caching | Public GETs: `Cache-Control: public, s-maxage=300, stale-while-revalidate=86400` plus tag revalidation; admin: `no-store` |
| Methods | GET read, POST create/action, PATCH partial update, PUT replace a collection or ordering, DELETE remove |
| Consumers | Public pages call services directly (no HTTP hop). Public endpoints exist for client components (filters, contact, assistant), integration tests and future clients. Admin UI uses admin endpoints. |

## 2. Authentication and authorization

| Endpoint group | Requirement |
|---|---|
| `/public/*` | None. Rate limits apply to POSTs |
| `/admin/auth/login` | None (rate-limited) |
| `/admin/*` (all others) | Supabase session cookie; server verifies user with Supabase and membership in `admin_users` (FR-053). Non-GET also require `Origin` header equal to `NEXT_PUBLIC_SITE_URL` origin |
| `/cron/*` | `Authorization: Bearer ${CRON_SECRET}` |

Responses: no/invalid session → 401 `UNAUTHENTICATED`; valid session not allow-listed → 403 `FORBIDDEN` (session revoked); origin mismatch → 403 `ORIGIN_MISMATCH`.

## 3. Errors

Envelope:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Some fields need attention.",
    "fields": { "email": "Enter a valid email address." },
    "requestId": "req_8f2c1a"
  }
}
```

| HTTP | Code | When |
|---|---|---|
| 400 | `BAD_REQUEST` | Malformed JSON, wrong content type |
| 400 | `VERIFICATION_FAILED` | Turnstile Siteverify failed |
| 401 | `UNAUTHENTICATED` | No valid session |
| 401 | `INVALID_CREDENTIALS` | Login failed (generic message) |
| 403 | `FORBIDDEN` | Not allow-listed |
| 403 | `ORIGIN_MISMATCH` | CSRF check failed |
| 404 | `NOT_FOUND` | Missing or unpublished resource |
| 409 | `CONFLICT` | Stale `expectedUpdatedAt`, duplicate slug |
| 409 | `PUBLISH_BLOCKED` | FR-069 checks failed; `details.reasons[]` lists them |
| 413 | `PAYLOAD_TOO_LARGE` | Body or file over limit |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | File signature not allowed |
| 422 | `VALIDATION_FAILED` | Zod validation failed; `fields` populated |
| 429 | `RATE_LIMITED` | Limit exceeded; `Retry-After` header set |
| 500 | `INTERNAL_ERROR` | Unexpected; generic message |
| 502 | `UPSTREAM_ERROR` | External provider failed where the caller must know (admin GitHub refresh, assistant) |
| 503 | `UNAVAILABLE` | Feature disabled (assistant) or database unreachable |

## 4. Rate limits

| Endpoint | Key | Limit |
|---|---|---|
| `POST /public/contact` | hashed IP | 5 / hour and 20 / day |
| `POST /admin/auth/login` | hashed IP; account email hash | 5 failures / 15 min per IP; 20 / day per account |
| `POST /public/assistant` (P2) | hashed IP; global | 10 / 10 min, 50 / day per IP; global daily cap from settings |
| `POST /admin/github/refresh` (P1) | admin | 1 / 5 min |
| Admin mutations | admin | 120 / min (guards against runaway client loops) |

Headers on limited endpoints: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`; on 429 also `Retry-After` (seconds).

## 5. Shared schemas

```ts
type ProjectSummary = {
  slug: string; title: string; summary: string;
  category: 'web-application'|'website'|'ai'|'computer-vision'|'database'|'systems'|'game'|'other';
  status: 'shipped'|'in_progress'|'prototype'|'coursework'|'archived';
  periodStart: string|null; periodEnd: string|null; isOngoing: boolean;
  technologies: { slug: string; name: string; isPrimary: boolean }[];
  cover: Media|null; isFeatured: boolean;
};
type Media = {
  id: string; kind: 'cover'|'gallery'|'diagram'|'inline'|'og';
  src: { w640: string; w1280: string; w1920: string };
  width: number; height: number; alt: string|null; isDecorative: boolean;
  caption: string|null; longDescription: string|null;
  annotations: { n: number; x: number; y: number; note: string }[];
};
type ProjectDetail = ProjectSummary & {
  role: string|null; teamSize: number|null;
  repoUrl: string|null; demoUrl: string|null;
  links: { label: string; url: string }[]; linksNote: string|null;
  sections: { id: string; type: SectionType; heading: string; html: string }[];
  media: Media[]; related: ProjectSummary[];
  seo: { title: string; description: string; ogImage: string };
  github?: { language: string|null; stars: number|null; pushedAt: string; archived: boolean; url: string }; // P1
  updatedAt: string;
};
```

Admin responses return the raw editable form (`bodyMd` instead of `html`, `publication`, `sortOrder`, `updatedAt`, IDs).

---

## 6. Public endpoints

### 6.1 `GET /public/projects`

Purpose: published projects for `/projects` filters and home (FR-004, FR-013, FR-014).

| Query | Type | Notes |
|---|---|---|
| `tech` | comma-separated skill slugs | OR within list |
| `category` | comma-separated | OR within list |
| `status` | comma-separated | OR within list |
| `featured` | `true` | featured only, ordered by `featuredOrder` |
| `q` | string ≤ 80 | P2 search |

Validation: unknown slugs ignored; invalid enum values → 422.
Response 200: `{ "data": ProjectSummary[], "facets": { "tech": [{slug,name,count}], "category": [...], "status": [...] } }`.
Errors: 422.

### 6.2 `GET /public/projects/{slug}`

Purpose: case study data (FR-016–FR-024). Response 200 `{ "data": ProjectDetail }`. 404 if not published. Section `html` is sanitised server-rendered Markdown.

### 6.3 `GET /public/experience`

Response 200 `{ "data": [{ id, role, organisation, organisationUrl, employmentType, location, locationType, startMonth, endMonth, isCurrent, descriptionHtml, technologies: [{slug,name}] }] }` (visible only, ordered).

### 6.4 `GET /public/education`

Response 200 `{ "data": [{ id, degree, field, institution, institutionUrl, startYear, endYear, isExpected, coursework: string[], descriptionHtml }] }`.

### 6.5 `GET /public/skills`

Response 200 `{ "data": [{ category: { slug, name }, skills: [{ slug, name, url, projects: [{ slug, title }] }] }] }` (visible only; projects published only).

### 6.6 `GET /public/settings`

Response 200: public subset only: `identity` (without notification email), `availability`, `currently`, `contact.publicEmail`, `contact.replyTimeText`, `social`, `seo`, `certifications`, `colophon`, `assistant.enabled`. Never returns `notificationEmail` or budget values.

### 6.7 `POST /public/contact`

Purpose: FR-031–FR-040.

Request:

```json
{
  "name": "Sara Ahmed",
  "email": "sara@example.com",
  "enquiryType": "job",
  "company": "Example Software",
  "message": "We have a backend internship opening for summer 2027…",
  "website": "",
  "turnstileToken": "0.AbC…"
}
```

Validation: FR-031 rules; `website` is the honeypot (must be empty); body ≤ 16 KB.
Processing order: rate limit → parse → honeypot (silent 201 if filled) → Zod → Siteverify → insert → respond → notify after response.
Response 201: `{ "data": { "received": true } }` (no ID returned to the visitor).
Errors: 400 `VERIFICATION_FAILED`, 413, 422 with `fields`, 429, 503 if database unavailable.

### 6.8 `GET /public/github` (P1)

Purpose: "On GitHub" list (FR-047). Response 200 `{ "data": [{ fullName, description, language, pushedAt, url, stars|null }], "stale": boolean }`. Never errors to the visitor: on failure returns last snapshot or empty array with `stale: true`.

### 6.9 `POST /public/assistant` (P2)

Purpose: FR-100–FR-110.

Request: `{ "question": "What did Haseeb build with FastAPI?", "history": [{ "role": "user"|"assistant", "content": "…" }] }` (history ≤ 6, each ≤ 1,500 chars).
Response 200: `text/event-stream` with events `token` (`{ text }`), `sources` (`{ items: [{ title, url }] }`), `done`. Non-streaming fallback: `{ "data": { "answer", "sources": [...] } }` when `Accept: application/json`.
Errors: 422, 429, 503 `UNAVAILABLE` (disabled or budget reached), 502 `UPSTREAM_ERROR`, 504 timeout after 20 s.

### 6.10 `GET /public/health`

Response 200 `{ "status": "ok", "db": "ok"|"down", "version": "<git sha>" }`. Used by uptime monitor. No secrets or timings.

### 6.11 `GET /resume` (outside `/api`)

302 to a 10-minute signed URL of the current resume with `download` filename (FR-041–FR-043). 404 page if none. `X-Robots-Tag: noindex`. (P1) increments `resume_downloads_daily`.

---

## 7. Admin endpoints

All require admin auth (§2). All return `{ "data": … }` on success.

### 7.1 Authentication

| Method | Route | Purpose | Request | Response | Errors |
|---|---|---|---|---|---|
| POST | `/admin/auth/login` | Sign in (FR-051) | `{ email, password }` | 200 `{ data: { next: "/admin" } }`; sets session cookies | 401 `INVALID_CREDENTIALS`, 422, 429 |
| POST | `/admin/auth/logout` | Sign out (FR-056) | — | 204, cookies cleared | 401 |
| GET | `/admin/auth/session` | Current admin | — | 200 `{ data: { email, mfaEnrolled } }` | 401, 403 |
| POST | `/admin/auth/mfa/enroll` (P1) | Start TOTP enrolment | — | 200 `{ data: { factorId, qrSvg, secret } }` | 401 |
| POST | `/admin/auth/mfa/verify` (P1) | Verify TOTP | `{ factorId, code }` (6 digits) | 204 | 401, 422, 429 |

### 7.2 Dashboard

`GET /admin/dashboard` → `{ data: { unreadCount, latestUnread: MessageSummary[5], drafts: [{id,title,updatedAt}], health: { missingAlt: number, featuredCount, currentlyUpdatedAt, currentResumeUploadedAt, githubLastRefresh|null }, activity?: ActivityItem[10], resumeDownloads30d?: [{day,count}] } }`.

### 7.3 Projects

| Method | Route | Purpose | Body / query | Response | Errors |
|---|---|---|---|---|---|
| GET | `/admin/projects` | List (FR-059) | `?publication=draft,published,archived&sort=updated` | 200 `AdminProjectRow[]` | 401, 403 |
| POST | `/admin/projects` | Create draft (FR-060) | `{ title, slug? }` | 201 `AdminProject` | 409 slug taken, 422 |
| GET | `/admin/projects/{id}` | Full editable project | — | 200 `AdminProject` (details, skills, related, sections, media) | 404 |
| PATCH | `/admin/projects/{id}` | Update details (FR-061) | Partial of details + `expectedUpdatedAt` | 200 `AdminProject` | 409, 422 |
| DELETE | `/admin/projects/{id}` | Delete (FR-071) | `{ confirmTitle }` must equal title | 204 | 404, 422 |
| POST | `/admin/projects/{id}/publish` | Publish (FR-066, FR-068, FR-069) | `{ expectedUpdatedAt }` | 200 `AdminProject` | 409 `PUBLISH_BLOCKED` with reasons, 409 `CONFLICT` |
| POST | `/admin/projects/{id}/unpublish` | Back to draft | `{ expectedUpdatedAt }` | 200 | 409 |
| POST | `/admin/projects/{id}/archive` | Archive | `{ expectedUpdatedAt }` | 200 | 409 |
| POST | `/admin/projects/{id}/preview` | Enable draft mode (FR-067) | — | 200 `{ data: { url: "/projects/slug" } }` + draft-mode cookie | 404 |
| PUT | `/admin/projects/order` | Reorder (FR-063) | `{ ids: uuid[] }` (all project IDs in order) | 204 | 422 if set differs |
| PUT | `/admin/projects/featured` | Set featured list (FR-070) | `{ ids: uuid[] }` (≤ 4, published only) | 204 | 422 |
| PUT | `/admin/projects/{id}/skills` | Replace technologies | `{ items: [{ skillId, isPrimary }] }` (≤ 12, ≤ 4 primary) | 200 | 422 |
| PUT | `/admin/projects/{id}/related` | Replace related | `{ ids: uuid[] }` (≤ 2, not self) | 200 | 422 |

Project PATCH body fields (all optional): `title, slug, summary, category, status, role, teamSize, periodStart, periodEnd, isOngoing, repoUrl, githubRepo, demoUrl, links, linksNote, seoTitle, seoDescription, coverMediaId, ogMediaId, expectedUpdatedAt` (required). Validation per SRS §11.

Publish-blocked example:

```json
{ "error": { "code": "PUBLISH_BLOCKED", "message": "This project can't be published yet.",
  "details": { "reasons": [
    { "code": "MISSING_SUMMARY", "message": "Add a summary." },
    { "code": "MISSING_ALT", "message": "2 images need alt text.", "mediaIds": ["…","…"] }
  ] }, "requestId": "req_41b" } }
```

### 7.4 Sections

| Method | Route | Purpose | Body | Response | Errors |
|---|---|---|---|---|---|
| GET | `/admin/projects/{id}/sections` | List | — | 200 `Section[]` | 404 |
| POST | `/admin/projects/{id}/sections` | Add (FR-062) | `{ type, heading?, bodyMd, isVisible? }` | 201 `Section` (appended) | 422 |
| PATCH | `/admin/projects/{id}/sections/{sectionId}` | Edit | partial + `expectedUpdatedAt` | 200 | 404, 409, 422 |
| DELETE | `/admin/projects/{id}/sections/{sectionId}` | Remove | — | 204 | 404 |
| PUT | `/admin/projects/{id}/sections/order` | Reorder (FR-063) | `{ ids: uuid[] }` | 204 | 422 |
| POST | `/admin/markdown/preview` | Render preview | `{ markdown, projectId? }` ≤ 20,000 chars | 200 `{ data: { html } }` | 422 |

### 7.5 Uploads and media

| Method | Route | Purpose | Body | Response | Errors |
|---|---|---|---|---|---|
| POST | `/admin/uploads` | Get signed upload URL (step 1) | `{ purpose: "project-media"|"resume"|"portrait"|"og-default", filename, contentType, byteSize }` | 200 `{ data: { uploadUrl, stagingPath, expiresAt } }` | 413 (> 8 MB image, > 5 MB PDF), 415 (declared type not allowed), 422 |
| POST | `/admin/projects/{id}/media` | Finalise upload (step 2, FR-064) | `{ stagingPath, kind, alt?, isDecorative?, caption? }` | 201 `Media` | 404, 413, 415 (signature mismatch, SVG), 422 (dimensions > 6000 px, missing alt unless decorative) |
| PATCH | `/admin/projects/{id}/media/{mediaId}` | Edit alt, caption, long description, annotations, kind (FR-065) | partial | 200 `Media` | 422 (annotations > 6, coordinates outside 0–1) |
| DELETE | `/admin/projects/{id}/media/{mediaId}` | Delete | — | 204 (returns `warnings` if referenced in sections) | 404 |
| PUT | `/admin/projects/{id}/media/order` | Reorder gallery | `{ ids }` | 204 | 422 |

Allowed signatures: JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF….WEBP`, AVIF `ftypavif`; PDF `%PDF-`. Everything else 415.

### 7.6 Experience, education, skill categories, skills

Same pattern for each resource `R` in `experience`, `education`, `skill-categories`, `skills`:

| Method | Route | Purpose | Notes |
|---|---|---|---|
| GET | `/admin/R` | List all (incl. hidden) | |
| POST | `/admin/R` | Create | Body per FR-073/FR-075/FR-076/FR-077 |
| PATCH | `/admin/R/{id}` | Update | `expectedUpdatedAt` required |
| DELETE | `/admin/R/{id}` | Delete | Skills: 409 `CONFLICT` with `details.linkedProjects` unless `?unlink=true`; categories: 409 if not empty |
| PUT | `/admin/R/order` | Reorder | `{ ids }` (skills: within one category, `{ categoryId, ids }`) |

Experience body example:

```json
{
  "role": "Backend Web Developer Intern",
  "organisation": "NexAppra Software House",
  "employmentType": "internship",
  "location": "Lahore, Pakistan",
  "locationType": "on_site",
  "startMonth": "2026-06",
  "endMonth": "2026-08",
  "isCurrent": false,
  "descriptionMd": "Built and maintained REST APIs in Node.js and Express…",
  "skillIds": ["…"]
}
```
(`locationType` [NEEDS CONFIRMATION])

### 7.7 Messages

| Method | Route | Purpose | Body / query | Response | Errors |
|---|---|---|---|---|---|
| GET | `/admin/messages` | List (FR-080) | `?status=unread|read|archived|all&type=job,…&q=&limit=20&cursor=` | 200 `{ data: MessageSummary[], nextCursor }` | 422 |
| GET | `/admin/messages/{id}` | Detail; marks read (FR-081) | — | 200 `Message` | 404 |
| PATCH | `/admin/messages/{id}` | Set status / keep | `{ status?: "unread"|"read"|"archived", keep?: boolean }` | 200 | 404, 422 |
| DELETE | `/admin/messages/{id}` | Delete (FR-083) | — | 204 | 404 |
| POST | `/admin/messages/bulk` | Bulk action (FR-082, FR-083) | `{ ids: uuid[] (≤ 100), action: "read"|"unread"|"archive"|"unarchive"|"delete" }` | 200 `{ data: { affected } }` | 422 |
| POST | `/admin/messages/{id}/resend-notification` | Retry email (FR-084) | — | 200 `{ data: { notificationStatus } }` | 404, 502 |

### 7.8 Settings

| Method | Route | Purpose | Body | Response | Errors |
|---|---|---|---|---|---|
| GET | `/admin/settings` | All groups | — | 200 `{ data: { [key]: value } }` | |
| PUT | `/admin/settings/{key}` | Replace one group (FR-086–FR-089) | Group value (schemas in DATABASE_SCHEMA §3.12) + `expectedUpdatedAt` | 200 group | 404 unknown key, 409, 422 |

### 7.9 Resumes

| Method | Route | Purpose | Body | Response | Errors |
|---|---|---|---|---|---|
| GET | `/admin/resumes` | List versions | — | 200 `Resume[]` | |
| POST | `/admin/resumes` | Finalise upload (FR-090) | `{ stagingPath, label, downloadFilename?, makeCurrent?: boolean }` | 201 `Resume` | 413, 415, 422 |
| POST | `/admin/resumes/{id}/make-current` | Set current (FR-091) | — | 200 | 404 |
| DELETE | `/admin/resumes/{id}` | Delete version (FR-092) | — | 204 | 409 if current |

### 7.10 P1 endpoints

| Method | Route | Purpose | Response |
|---|---|---|---|
| POST | `/admin/github/refresh` | Manual refresh (FR-050) | 200 `{ data: { refreshed, failed: [{ fullName, error }] } }`; 429 |
| GET | `/admin/activity` | Activity log (FR-072) | `?limit=50&cursor=` → 200 `{ data: ActivityItem[], nextCursor }` |

### 7.11 Cron endpoints

Called by Vercel Cron with `Authorization: Bearer ${CRON_SECRET}`; 401 otherwise. All return 200 `{ data: { ok: true, …counts } }`.

| Route | Job |
|---|---|
| `GET /cron/keepalive` | Update `system_heartbeat` |
| `GET /cron/retention` | FR-085, purge rate-limit buckets, staging objects, expired assistant logs |
| `GET /cron/github` (P1) | Refresh all linked repositories |

## 8. Examples

**Create, fill and publish a project (admin)**

```http
POST /api/v1/admin/projects
Origin: https://[domain]
Content-Type: application/json

{ "title": "Banking Management System" }
```

```http
HTTP/1.1 201 Created
{ "data": { "id": "6f1c…", "slug": "banking-management-system", "publication": "draft",
            "updatedAt": "2026-12-03T09:12:44Z", … } }
```

```http
POST /api/v1/admin/projects/6f1c…/publish
{ "expectedUpdatedAt": "2026-12-03T09:40:02Z" }
```

```http
HTTP/1.1 409 Conflict
{ "error": { "code": "PUBLISH_BLOCKED", "message": "This project can't be published yet.",
  "details": { "reasons": [ { "code": "MISSING_COVER", "message": "Choose a cover image or diagram." } ] },
  "requestId": "req_77ad" } }
```

**Contact submission rate-limited (public)**

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 2710
{ "error": { "code": "RATE_LIMITED",
  "message": "You've sent several messages recently. Try again later, or email me directly.",
  "requestId": "req_1c9e" } }
```

## 9. Traceability: frontend and admin needs → endpoints

| Need | Endpoint |
|---|---|
| Home featured, work list, filters | Service direct (SSG); `GET /public/projects` for client filter facets |
| Case study | Service direct; `GET /public/projects/{slug}` for tests |
| About sections | Service direct; `GET /public/experience`, `/education`, `/skills`, `/settings` |
| Contact form | `POST /public/contact` |
| Resume | `GET /resume` |
| Admin all CRUD | §7.3–§7.9 |
| Draft preview | `POST /admin/projects/{id}/preview` |
| Dashboard | `GET /admin/dashboard` |
