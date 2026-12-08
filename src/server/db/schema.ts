import "server-only";

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Drizzle schema for the P0 tables in DATABASE_SCHEMA.md. Things Drizzle does not model well live in the
 * hand-written migration (RLS, roles, triggers, deferrable constraints, auth.users foreign key).
 */

// Case-insensitive text (needs the citext extension, created in the first migration).
const citext = customType<{ data: string }>({ dataType: () => "citext" });
const tsvector = customType<{ data: string }>({ dataType: () => "tsvector" });

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

// Enumerated types (section 2)
export const publicationState = pgEnum("publication_state", ["draft", "published", "archived"]);
export const projectStatus = pgEnum("project_status", [
  "shipped",
  "in_progress",
  "prototype",
  "coursework",
  "archived",
]);
export const sectionType = pgEnum("section_type", [
  "overview",
  "problem",
  "motivation",
  "objectives",
  "solution",
  "features",
  "architecture",
  "process",
  "challenges",
  "decisions",
  "results",
  "lessons",
  "future",
  "gallery",
  "custom",
]);
// demo_video and fullpage_screenshot: Addendum 02 section 5.4 (the sheet shows the screenshot scrolling in a browser frame).
export const mediaKind = pgEnum("media_kind", [
  "cover",
  "gallery",
  "diagram",
  "inline",
  "og",
  "demo_video",
  "fullpage_screenshot",
]);
export const employmentType = pgEnum("employment_type", [
  "internship",
  "part_time",
  "full_time",
  "freelance",
  "volunteer",
]);
export const locationType = pgEnum("location_type", ["on_site", "remote", "hybrid"]);
export const enquiryType = pgEnum("enquiry_type", ["job", "freelance", "collaboration", "other"]);
export const messageStatus = pgEnum("message_status", ["unread", "read", "archived"]);
export const notificationStatus = pgEnum("notification_status", ["pending", "sent", "failed"]);

export const projectCategories = [
  "web-application",
  "website",
  "ai",
  "computer-vision",
  "database",
  "systems",
  "game",
  "other",
] as const;

export const settingKeys = [
  "identity",
  "availability",
  "currently",
  "contact",
  "social",
  "seo",
  "colophon",
  "github_showcase",
  "assistant",
  "home_sections",
  "navigation",
  "footer",
  "system_messages",
  "privacy",
  "terms",
  "hero_labels",
  "portrait",
] as const;

const slugPattern = sql.raw(`'^[a-z0-9]+(-[a-z0-9]+)*$'`);

// 3.1
export const adminUsers = pgTable("admin_users", {
  userId: uuid("user_id").primaryKey(), // FK to auth.users(id) is added in the hand-written migration
  email: citext("email").notNull().unique(),
  createdAt: createdAt(),
});

// 3.2
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary"),
    category: text("category").notNull().default("other"),
    // Null until the owner states it: a default would publish a claim nobody made.
    status: projectStatus("status"),
    publication: publicationState("publication").notNull().default("draft"),
    role: text("role"),
    teamSize: smallint("team_size"),
    periodStart: date("period_start", { mode: "string" }),
    periodEnd: date("period_end", { mode: "string" }),
    isOngoing: boolean("is_ongoing").notNull().default(false),
    repoUrl: text("repo_url"),
    githubRepo: text("github_repo"),
    demoUrl: text("demo_url"),
    links: jsonb("links")
      .notNull()
      .default(sql`'[]'::jsonb`),
    linksNote: text("links_note"),
    // Addendum 01 section 9: the "Other work" list of smaller projects.
    showInOtherWork: boolean("show_in_other_work").notNull().default(false),
    otherWorkLine: text("other_work_line"),
    isFeatured: boolean("is_featured").notNull().default(false),
    // Drafted content stays flagged until the owner has read and confirmed it (Addendum 02 section 9).
    needsReview: boolean("needs_review").notNull().default(false),
    featuredOrder: smallint("featured_order"),
    sortOrder: integer("sort_order").notNull().default(0),
    coverMediaId: uuid("cover_media_id"), // deferrable FK to project_media in the hand-written migration
    ogMediaId: uuid("og_media_id"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("projects_slug_format", sql`${t.slug} ~ ${slugPattern} and char_length(${t.slug}) between 3 and 80`),
    check("projects_title_length", sql`char_length(${t.title}) between 1 and 120`),
    check("projects_summary_length", sql`${t.summary} is null or char_length(${t.summary}) <= 200`),
    check(
      "projects_category_list",
      sql`${t.category} in (${sql.raw(projectCategories.map((c) => `'${c}'`).join(", "))})`,
    ),
    check("projects_role_length", sql`${t.role} is null or char_length(${t.role}) <= 120`),
    check("projects_team_size_range", sql`${t.teamSize} is null or ${t.teamSize} between 1 and 50`),
    check("projects_period_order", sql`${t.periodEnd} is null or ${t.periodEnd} >= ${t.periodStart}`),
    check("projects_ongoing_has_no_end", sql`not (${t.isOngoing} and ${t.periodEnd} is not null)`),
    check("projects_other_work_line_length", sql`${t.otherWorkLine} is null or char_length(${t.otherWorkLine}) <= 140`),
    check("projects_links_array", sql`jsonb_typeof(${t.links}) = 'array'`),
    check("projects_links_note_length", sql`${t.linksNote} is null or char_length(${t.linksNote}) <= 200`),
    check(
      "projects_featured_order_rule",
      sql`(${t.isFeatured} and ${t.featuredOrder} between 1 and 4) or (not ${t.isFeatured} and ${t.featuredOrder} is null)`,
    ),
    check("projects_seo_title_length", sql`${t.seoTitle} is null or char_length(${t.seoTitle}) <= 60`),
    check(
      "projects_seo_description_length",
      sql`${t.seoDescription} is null or char_length(${t.seoDescription}) <= 160`,
    ),
    index("projects_publication_sort_idx").on(t.publication, t.sortOrder),
    // A partial unique index cannot be deferred, so the featured reorder service clears positions first (see services).
    uniqueIndex("projects_featured_order_key")
      .on(t.featuredOrder)
      .where(sql`${t.isFeatured}`),
  ],
);

// 3.3 (the deferrable unique on (project_id, sort_order) is added in the hand-written migration)
export const projectSections = pgTable(
  "project_sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    type: sectionType("type").notNull(),
    heading: text("heading"),
    bodyMd: text("body_md").notNull().default(""),
    isVisible: boolean("is_visible").notNull().default(true),
    sortOrder: integer("sort_order").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("project_sections_heading_length", sql`${t.heading} is null or char_length(${t.heading}) <= 120`),
    check("project_sections_body_length", sql`char_length(${t.bodyMd}) <= 20000`),
    index("project_sections_project_order_idx").on(t.projectId, t.sortOrder),
  ],
);

// 3.4
export const projectMedia = pgTable(
  "project_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    kind: mediaKind("kind").notNull(),
    storageBase: text("storage_base").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    byteSize: integer("byte_size").notNull(),
    alt: text("alt"),
    isDecorative: boolean("is_decorative").notNull().default(false),
    caption: text("caption"),
    longDescription: text("long_description"),
    annotations: jsonb("annotations")
      .notNull()
      .default(sql`'[]'::jsonb`),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [
    check("project_media_width_range", sql`${t.width} > 0 and ${t.width} <= 6000`),
    // Full-page screenshots are tall; demo videos are larger than images.
    check(
      "project_media_height_range",
      sql`${t.height} > 0 and (${t.height} <= 6000 or (${t.kind}::text = 'fullpage_screenshot' and ${t.height} <= 16383))`,
    ),
    check(
      "project_media_byte_size",
      sql`${t.byteSize} <= 8388608 or (${t.kind}::text = 'demo_video' and ${t.byteSize} <= 52428800)`,
    ),
    check("project_media_alt_length", sql`${t.alt} is null or char_length(${t.alt}) <= 250`),
    check("project_media_alt_required", sql`${t.isDecorative} or ${t.alt} is not null`),
    check("project_media_caption_length", sql`${t.caption} is null or char_length(${t.caption}) <= 300`),
    check(
      "project_media_long_description_length",
      sql`${t.longDescription} is null or char_length(${t.longDescription}) <= 4000`,
    ),
    check(
      "project_media_annotations_array",
      sql`jsonb_typeof(${t.annotations}) = 'array' and jsonb_array_length(${t.annotations}) <= 6`,
    ),
    index("project_media_project_kind_idx").on(t.projectId, t.kind, t.sortOrder),
  ],
);

// 3.5
export const projectRelated = pgTable(
  "project_related",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    relatedProjectId: uuid("related_project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    sortOrder: smallint("sort_order").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.projectId, t.relatedProjectId] }),
    check("project_related_not_self", sql`${t.projectId} <> ${t.relatedProjectId}`),
    check("project_related_sort_range", sql`${t.sortOrder} between 1 and 2`),
    uniqueIndex("project_related_order_key").on(t.projectId, t.sortOrder),
  ],
);

// 3.6
export const skillCategories = pgTable(
  "skill_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    slug: text("slug").notNull().unique(),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
  },
  (t) => [
    check("skill_categories_name_length", sql`char_length(${t.name}) <= 60`),
    check("skill_categories_slug_format", sql`${t.slug} ~ ${slugPattern}`),
  ],
);

// 3.7
export const skills = pgTable(
  "skills",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** An uploaded logo in the public "site" bucket, without the file extension. */
    logoBase: text("logo_base"),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => skillCategories.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    url: text("url"),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    // Drafted content stays flagged until the owner has read and confirmed it (Addendum 02 section 9).
    needsReview: boolean("needs_review").notNull().default(false),
  },
  (t) => [
    check("skills_name_length", sql`char_length(${t.name}) <= 60`),
    check("skills_slug_format", sql`${t.slug} ~ ${slugPattern}`),
    index("skills_category_order_idx").on(t.categoryId, t.sortOrder),
    uniqueIndex("skills_category_name_key").on(t.categoryId, sql`lower(${t.name})`),
  ],
);

// 3.8
export const projectSkills = pgTable(
  "project_skills",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "restrict" }),
    isPrimary: boolean("is_primary").notNull().default(false),
    sortOrder: smallint("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.skillId] }), index("project_skills_skill_idx").on(t.skillId)],
);

// 3.9
export const experience = pgTable(
  "experience",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** An uploaded logo in the public "site" bucket, without the file extension. */
    logoBase: text("logo_base"),
    role: text("role").notNull(),
    organisation: text("organisation").notNull(),
    organisationUrl: text("organisation_url"),
    employmentType: employmentType("employment_type").notNull().default("internship"),
    location: text("location"),
    locationType: locationType("location_type"),
    startMonth: date("start_month", { mode: "string" }).notNull(),
    endMonth: date("end_month", { mode: "string" }),
    isCurrent: boolean("is_current").notNull().default(false),
    descriptionMd: text("description_md").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    // Drafted content stays flagged until the owner has read and confirmed it (Addendum 02 section 9).
    needsReview: boolean("needs_review").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("experience_role_length", sql`char_length(${t.role}) <= 120`),
    check("experience_organisation_length", sql`char_length(${t.organisation}) <= 120`),
    check("experience_location_length", sql`${t.location} is null or char_length(${t.location}) <= 80`),
    check(
      "experience_current_rule",
      sql`(${t.isCurrent} and ${t.endMonth} is null) or (not ${t.isCurrent} and ${t.endMonth} is not null and ${t.endMonth} >= ${t.startMonth})`,
    ),
    check("experience_description_length", sql`char_length(${t.descriptionMd}) <= 1500`),
    index("experience_visible_order_idx").on(t.isVisible, t.sortOrder, t.startMonth.desc()),
  ],
);

export const experienceSkills = pgTable(
  "experience_skills",
  {
    experienceId: uuid("experience_id")
      .notNull()
      .references(() => experience.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "restrict" }),
    sortOrder: smallint("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.experienceId, t.skillId] }), index("experience_skills_skill_idx").on(t.skillId)],
);

// 3.10
export const education = pgTable(
  "education",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** An uploaded logo in the public "site" bucket, without the file extension. */
    logoBase: text("logo_base"),
    degree: text("degree").notNull(),
    field: text("field"),
    institution: text("institution").notNull(),
    institutionUrl: text("institution_url"),
    startYear: smallint("start_year").notNull(),
    endYear: smallint("end_year"),
    isExpected: boolean("is_expected").notNull().default(false),
    coursework: text("coursework")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    descriptionMd: text("description_md").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    // Drafted content stays flagged until the owner has read and confirmed it (Addendum 02 section 9).
    needsReview: boolean("needs_review").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("education_degree_length", sql`char_length(${t.degree}) <= 120`),
    check("education_institution_length", sql`char_length(${t.institution}) <= 160`),
    check("education_start_year_range", sql`${t.startYear} between 1990 and 2100`),
    check("education_end_year_order", sql`${t.endYear} is null or ${t.endYear} >= ${t.startYear}`),
    check("education_coursework_count", sql`cardinality(${t.coursework}) <= 15`),
    check("education_description_length", sql`char_length(${t.descriptionMd}) <= 1000`),
  ],
);

// 3.11. No IP address, user agent or referrer is stored (NFR-041).
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: citext("email").notNull(),
    enquiryType: enquiryType("enquiry_type"),
    company: text("company"),
    body: text("body").notNull(),
    status: messageStatus("status").notNull().default("unread"),
    keep: boolean("keep").notNull().default(false),
    notificationStatus: notificationStatus("notification_status").notNull().default("pending"),
    notificationError: text("notification_error"),
    readAt: timestamp("read_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    searchTsv: tsvector("search_tsv").generatedAlwaysAs(
      sql`to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(email::text, '') || ' ' || coalesce(company, '') || ' ' || body)`,
    ),
    createdAt: createdAt(),
  },
  (t) => [
    check("messages_name_length", sql`char_length(${t.name}) between 2 and 100`),
    check("messages_email_length", sql`char_length(${t.email}::text) <= 254`),
    check("messages_company_length", sql`${t.company} is null or char_length(${t.company}) <= 120`),
    check("messages_body_length", sql`char_length(${t.body}) between 10 and 4000`),
    check(
      "messages_notification_error_length",
      sql`${t.notificationError} is null or char_length(${t.notificationError}) <= 500`,
    ),
    index("messages_status_created_idx").on(t.status, t.createdAt.desc()),
    index("messages_search_idx").using("gin", t.searchTsv),
    index("messages_created_idx").on(t.createdAt),
  ],
);

// 3.12
export const siteSettings = pgTable(
  "site_settings",
  {
    key: text("key").primaryKey(),
    value: jsonb("value").notNull(),
    // Drafted content stays flagged until the owner has read and confirmed it (Addendum 02 section 9).
    needsReview: boolean("needs_review").notNull().default(false),
    updatedAt: updatedAt(),
    updatedBy: uuid("updated_by").references(() => adminUsers.userId, { onDelete: "set null" }),
  },
  (t) => [check("site_settings_key_list", sql`${t.key} in (${sql.raw(settingKeys.map((k) => `'${k}'`).join(", "))})`)],
);

// 3.13
export const resumes = pgTable(
  "resumes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    label: text("label").notNull(),
    storagePath: text("storage_path").notNull().unique(),
    byteSize: integer("byte_size").notNull(),
    downloadFilename: text("download_filename").notNull().default("Haseeb-Raza-Resume.pdf"),
    isCurrent: boolean("is_current").notNull().default(false),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("resumes_label_length", sql`char_length(${t.label}) <= 80`),
    check("resumes_byte_size", sql`${t.byteSize} <= 5242880`),
    uniqueIndex("resumes_one_current")
      .on(t.isCurrent)
      .where(sql`${t.isCurrent}`),
  ],
);

// 3.14
export const rateLimitBuckets = pgTable(
  "rate_limit_buckets",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(1),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] }), index("rate_limit_buckets_expires_idx").on(t.expiresAt)],
);

// 3.15
export const systemHeartbeat = pgTable(
  "system_heartbeat",
  {
    id: smallint("id").primaryKey(),
    beatAt: timestamp("beat_at", { withTimezone: true }).notNull(),
  },
  (t) => [check("system_heartbeat_single_row", sql`${t.id} = 1`)],
);

// Addendum 01 section 9 (FR-117, FR-124). Replaces site_settings.certifications.
export const certifications = pgTable(
  "certifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** An uploaded logo in the public "site" bucket, without the file extension. */
    logoBase: text("logo_base"),
    name: text("name").notNull(),
    issuer: text("issuer").notNull(),
    issueMonth: date("issue_month", { mode: "string" }),
    credentialId: text("credential_id"),
    credentialUrl: text("credential_url"),
    description: text("description"),
    imageBase: text("image_base"),
    imageWidth: integer("image_width"),
    imageHeight: integer("image_height"),
    imageAlt: text("image_alt"),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    // Drafted content stays flagged until the owner has read and confirmed it (Addendum 02 section 9).
    needsReview: boolean("needs_review").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("certifications_name_length", sql`char_length(${t.name}) between 1 and 120`),
    check("certifications_issuer_length", sql`char_length(${t.issuer}) between 1 and 120`),
    check("certifications_issue_month_day", sql`${t.issueMonth} is null or extract(day from ${t.issueMonth}) = 1`),
    check(
      "certifications_credential_id_length",
      sql`${t.credentialId} is null or char_length(${t.credentialId}) <= 80`,
    ),
    check(
      "certifications_credential_url_https",
      sql`${t.credentialUrl} is null or ${t.credentialUrl} like 'https://%'`,
    ),
    check("certifications_description_length", sql`${t.description} is null or char_length(${t.description}) <= 300`),
    check("certifications_image_alt_required", sql`${t.imageBase} is null or ${t.imageAlt} is not null`),
    check(
      "certifications_image_size_required",
      sql`${t.imageBase} is null or (${t.imageWidth} > 0 and ${t.imageHeight} > 0)`,
    ),
    index("certifications_visible_order_idx").on(t.isVisible, t.sortOrder),
  ],
);

// Addendum 02 section 7: first-party visitor analytics. No IP address is stored; daily_hash is a salted hash that
// changes every day and only counts unique visitors. Raw rows are kept 13 months, daily totals for good.
export const analyticsSessions = pgTable(
  "analytics_sessions",
  {
    id: uuid("id").primaryKey(),
    visitorId: uuid("visitor_id").notNull(),
    dailyHash: text("daily_hash").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    landingPath: text("landing_path").notNull(),
    referrerHost: text("referrer_host"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    country: text("country"),
    city: text("city"),
    device: text("device").notNull(),
    os: text("os").notNull(),
    browser: text("browser").notNull(),
    pageViews: integer("page_views").notNull().default(0),
  },
  (t) => [
    check("analytics_sessions_device", sql`${t.device} in ('mobile', 'tablet', 'desktop')`),
    check("analytics_sessions_country", sql`${t.country} is null or char_length(${t.country}) = 2`),
    index("analytics_sessions_started_idx").on(t.startedAt),
    index("analytics_sessions_last_seen_idx").on(t.lastSeenAt),
    index("analytics_sessions_visitor_idx").on(t.visitorId),
  ],
);

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => analyticsSessions.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    path: text("path").notNull(),
    project: text("project"),
    section: text("section"),
    target: text("target"),
    durationMs: integer("duration_ms"),
    scrollPct: smallint("scroll_pct"),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "analytics_events_name",
      sql`${t.name} in ('page_view', 'page_leave', 'section_view', 'project_sheet_open', 'project_sheet_close', 'demo_play', 'resume_view', 'resume_download', 'outbound_click', 'contact_submit', 'assistant_open', 'assistant_question', 'filter_use')`,
    ),
    check("analytics_events_scroll", sql`${t.scrollPct} is null or ${t.scrollPct} between 0 and 100`),
    check("analytics_events_duration", sql`${t.durationMs} is null or ${t.durationMs} >= 0`),
    index("analytics_events_created_idx").on(t.createdAt),
    index("analytics_events_name_created_idx").on(t.name, t.createdAt),
    index("analytics_events_session_created_idx").on(t.sessionId, t.createdAt),
  ],
);

/** One number per day, metric and key (a path, a project slug, a country; empty for totals). */
export const analyticsDaily = pgTable(
  "analytics_daily",
  {
    day: date("day", { mode: "string" }).notNull(),
    metric: text("metric").notNull(),
    key: text("key").notNull().default(""),
    value: integer("value").notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.metric, t.key] })],
);

// Owner request, 7 Dec 2026: a record of what was done in the admin. One owner, so no actor column; no IP, email or
// content is stored. Kept 13 months, like the visit statistics.
export const adminActivity = pgTable(
  "admin_activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    action: text("action").notNull(),
    target: text("target").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [
    check("admin_activity_action_length", sql`char_length(${t.action}) between 1 and 80`),
    check("admin_activity_target_length", sql`char_length(${t.target}) <= 200`),
    index("admin_activity_created_idx").on(t.createdAt.desc()),
  ],
);

// Addendum 02 section 6: the guide's conversation log, kept 90 days. No IP address or visitor id is stored.
export const assistantMessages = pgTable(
  "assistant_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id").notNull(),
    question: text("question").notNull(),
    answer: text("answer").notNull().default(""),
    refused: boolean("refused").notNull().default(false),
    errorCode: text("error_code"),
    latencyMs: integer("latency_ms"),
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    feedback: smallint("feedback"),
    createdAt: createdAt(),
  },
  (t) => [
    check("assistant_messages_question_length", sql`char_length(${t.question}) between 1 and 500`),
    check("assistant_messages_feedback", sql`${t.feedback} is null or ${t.feedback} in (-1, 1)`),
    index("assistant_messages_created_idx").on(t.createdAt.desc()),
    index("assistant_messages_conversation_idx").on(t.conversationId, t.createdAt),
  ],
);
