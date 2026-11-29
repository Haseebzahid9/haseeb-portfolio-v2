CREATE EXTENSION IF NOT EXISTS citext;--> statement-breakpoint
CREATE TYPE "public"."employment_type" AS ENUM('internship', 'part_time', 'full_time', 'freelance', 'volunteer');--> statement-breakpoint
CREATE TYPE "public"."enquiry_type" AS ENUM('job', 'freelance', 'collaboration', 'other');--> statement-breakpoint
CREATE TYPE "public"."location_type" AS ENUM('on_site', 'remote', 'hybrid');--> statement-breakpoint
CREATE TYPE "public"."media_kind" AS ENUM('cover', 'gallery', 'diagram', 'inline', 'og');--> statement-breakpoint
CREATE TYPE "public"."message_status" AS ENUM('unread', 'read', 'archived');--> statement-breakpoint
CREATE TYPE "public"."notification_status" AS ENUM('pending', 'sent', 'failed');--> statement-breakpoint
CREATE TYPE "public"."project_status" AS ENUM('shipped', 'in_progress', 'prototype', 'coursework', 'archived');--> statement-breakpoint
CREATE TYPE "public"."publication_state" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."section_type" AS ENUM('overview', 'problem', 'motivation', 'objectives', 'solution', 'features', 'architecture', 'process', 'challenges', 'decisions', 'results', 'lessons', 'future', 'gallery', 'custom');--> statement-breakpoint
CREATE TABLE "admin_users" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"email" "citext" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "education" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"degree" text NOT NULL,
	"field" text,
	"institution" text NOT NULL,
	"institution_url" text,
	"start_year" smallint NOT NULL,
	"end_year" smallint,
	"is_expected" boolean DEFAULT false NOT NULL,
	"coursework" text[] DEFAULT '{}'::text[] NOT NULL,
	"description_md" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "education_degree_length" CHECK (char_length("education"."degree") <= 120),
	CONSTRAINT "education_institution_length" CHECK (char_length("education"."institution") <= 160),
	CONSTRAINT "education_start_year_range" CHECK ("education"."start_year" between 1990 and 2100),
	CONSTRAINT "education_end_year_order" CHECK ("education"."end_year" is null or "education"."end_year" >= "education"."start_year"),
	CONSTRAINT "education_coursework_count" CHECK (cardinality("education"."coursework") <= 15),
	CONSTRAINT "education_description_length" CHECK (char_length("education"."description_md") <= 1000)
);
--> statement-breakpoint
CREATE TABLE "experience" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role" text NOT NULL,
	"organisation" text NOT NULL,
	"organisation_url" text,
	"employment_type" "employment_type" DEFAULT 'internship' NOT NULL,
	"location" text,
	"location_type" "location_type",
	"start_month" date NOT NULL,
	"end_month" date,
	"is_current" boolean DEFAULT false NOT NULL,
	"description_md" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "experience_role_length" CHECK (char_length("experience"."role") <= 120),
	CONSTRAINT "experience_organisation_length" CHECK (char_length("experience"."organisation") <= 120),
	CONSTRAINT "experience_location_length" CHECK ("experience"."location" is null or char_length("experience"."location") <= 80),
	CONSTRAINT "experience_current_rule" CHECK (("experience"."is_current" and "experience"."end_month" is null) or (not "experience"."is_current" and "experience"."end_month" is not null and "experience"."end_month" >= "experience"."start_month")),
	CONSTRAINT "experience_description_length" CHECK (char_length("experience"."description_md") <= 1500)
);
--> statement-breakpoint
CREATE TABLE "experience_skills" (
	"experience_id" uuid NOT NULL,
	"skill_id" uuid NOT NULL,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "experience_skills_experience_id_skill_id_pk" PRIMARY KEY("experience_id","skill_id")
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" "citext" NOT NULL,
	"enquiry_type" "enquiry_type",
	"company" text,
	"body" text NOT NULL,
	"status" "message_status" DEFAULT 'unread' NOT NULL,
	"keep" boolean DEFAULT false NOT NULL,
	"notification_status" "notification_status" DEFAULT 'pending' NOT NULL,
	"notification_error" text,
	"read_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"search_tsv" "tsvector" GENERATED ALWAYS AS (to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(email::text, '') || ' ' || coalesce(company, '') || ' ' || body)) STORED,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "messages_name_length" CHECK (char_length("messages"."name") between 2 and 100),
	CONSTRAINT "messages_email_length" CHECK (char_length("messages"."email"::text) <= 254),
	CONSTRAINT "messages_company_length" CHECK ("messages"."company" is null or char_length("messages"."company") <= 120),
	CONSTRAINT "messages_body_length" CHECK (char_length("messages"."body") between 10 and 4000),
	CONSTRAINT "messages_notification_error_length" CHECK ("messages"."notification_error" is null or char_length("messages"."notification_error") <= 500)
);
--> statement-breakpoint
CREATE TABLE "project_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"kind" "media_kind" NOT NULL,
	"storage_base" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"byte_size" integer NOT NULL,
	"alt" text,
	"is_decorative" boolean DEFAULT false NOT NULL,
	"caption" text,
	"long_description" text,
	"annotations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_media_width_range" CHECK ("project_media"."width" > 0 and "project_media"."width" <= 6000),
	CONSTRAINT "project_media_height_range" CHECK ("project_media"."height" > 0 and "project_media"."height" <= 6000),
	CONSTRAINT "project_media_byte_size" CHECK ("project_media"."byte_size" <= 8388608),
	CONSTRAINT "project_media_alt_length" CHECK ("project_media"."alt" is null or char_length("project_media"."alt") <= 250),
	CONSTRAINT "project_media_alt_required" CHECK ("project_media"."is_decorative" or "project_media"."alt" is not null),
	CONSTRAINT "project_media_caption_length" CHECK ("project_media"."caption" is null or char_length("project_media"."caption") <= 300),
	CONSTRAINT "project_media_long_description_length" CHECK ("project_media"."long_description" is null or char_length("project_media"."long_description") <= 4000),
	CONSTRAINT "project_media_annotations_array" CHECK (jsonb_typeof("project_media"."annotations") = 'array' and jsonb_array_length("project_media"."annotations") <= 6)
);
--> statement-breakpoint
CREATE TABLE "project_related" (
	"project_id" uuid NOT NULL,
	"related_project_id" uuid NOT NULL,
	"sort_order" smallint NOT NULL,
	CONSTRAINT "project_related_project_id_related_project_id_pk" PRIMARY KEY("project_id","related_project_id"),
	CONSTRAINT "project_related_not_self" CHECK ("project_related"."project_id" <> "project_related"."related_project_id"),
	CONSTRAINT "project_related_sort_range" CHECK ("project_related"."sort_order" between 1 and 2)
);
--> statement-breakpoint
CREATE TABLE "project_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"type" "section_type" NOT NULL,
	"heading" text,
	"body_md" text DEFAULT '' NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_sections_heading_length" CHECK ("project_sections"."heading" is null or char_length("project_sections"."heading") <= 120),
	CONSTRAINT "project_sections_body_length" CHECK (char_length("project_sections"."body_md") <= 20000)
);
--> statement-breakpoint
CREATE TABLE "project_skills" (
	"project_id" uuid NOT NULL,
	"skill_id" uuid NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "project_skills_project_id_skill_id_pk" PRIMARY KEY("project_id","skill_id")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"summary" text,
	"category" text DEFAULT 'other' NOT NULL,
	"status" "project_status" DEFAULT 'in_progress' NOT NULL,
	"publication" "publication_state" DEFAULT 'draft' NOT NULL,
	"role" text,
	"team_size" smallint,
	"period_start" date,
	"period_end" date,
	"is_ongoing" boolean DEFAULT false NOT NULL,
	"repo_url" text,
	"github_repo" text,
	"demo_url" text,
	"links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"links_note" text,
	"is_featured" boolean DEFAULT false NOT NULL,
	"featured_order" smallint,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"cover_media_id" uuid,
	"og_media_id" uuid,
	"seo_title" text,
	"seo_description" text,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug"),
	CONSTRAINT "projects_slug_format" CHECK ("projects"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length("projects"."slug") between 3 and 80),
	CONSTRAINT "projects_title_length" CHECK (char_length("projects"."title") between 1 and 120),
	CONSTRAINT "projects_summary_length" CHECK ("projects"."summary" is null or char_length("projects"."summary") <= 200),
	CONSTRAINT "projects_category_list" CHECK ("projects"."category" in ('web-application', 'website', 'ai', 'computer-vision', 'database', 'systems', 'game', 'other')),
	CONSTRAINT "projects_role_length" CHECK ("projects"."role" is null or char_length("projects"."role") <= 120),
	CONSTRAINT "projects_team_size_range" CHECK ("projects"."team_size" is null or "projects"."team_size" between 1 and 50),
	CONSTRAINT "projects_period_order" CHECK ("projects"."period_end" is null or "projects"."period_end" >= "projects"."period_start"),
	CONSTRAINT "projects_ongoing_has_no_end" CHECK (not ("projects"."is_ongoing" and "projects"."period_end" is not null)),
	CONSTRAINT "projects_links_array" CHECK (jsonb_typeof("projects"."links") = 'array'),
	CONSTRAINT "projects_links_note_length" CHECK ("projects"."links_note" is null or char_length("projects"."links_note") <= 200),
	CONSTRAINT "projects_featured_order_rule" CHECK (("projects"."is_featured" and "projects"."featured_order" between 1 and 4) or (not "projects"."is_featured" and "projects"."featured_order" is null)),
	CONSTRAINT "projects_seo_title_length" CHECK ("projects"."seo_title" is null or char_length("projects"."seo_title") <= 60),
	CONSTRAINT "projects_seo_description_length" CHECK ("projects"."seo_description" is null or char_length("projects"."seo_description") <= 160)
);
--> statement-breakpoint
CREATE TABLE "rate_limit_buckets" (
	"key" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rate_limit_buckets_key_window_start_pk" PRIMARY KEY("key","window_start")
);
--> statement-breakpoint
CREATE TABLE "resumes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" text NOT NULL,
	"storage_path" text NOT NULL,
	"byte_size" integer NOT NULL,
	"download_filename" text DEFAULT 'Haseeb-Raza-Resume.pdf' NOT NULL,
	"is_current" boolean DEFAULT false NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resumes_storage_path_unique" UNIQUE("storage_path"),
	CONSTRAINT "resumes_label_length" CHECK (char_length("resumes"."label") <= 80),
	CONSTRAINT "resumes_byte_size" CHECK ("resumes"."byte_size" <= 5242880)
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	CONSTRAINT "site_settings_key_list" CHECK ("site_settings"."key" in ('identity', 'availability', 'currently', 'contact', 'social', 'seo', 'certifications', 'colophon', 'github_showcase', 'assistant'))
);
--> statement-breakpoint
CREATE TABLE "skill_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	CONSTRAINT "skill_categories_name_unique" UNIQUE("name"),
	CONSTRAINT "skill_categories_slug_unique" UNIQUE("slug"),
	CONSTRAINT "skill_categories_name_length" CHECK (char_length("skill_categories"."name") <= 60),
	CONSTRAINT "skill_categories_slug_format" CHECK ("skill_categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	CONSTRAINT "skills_slug_unique" UNIQUE("slug"),
	CONSTRAINT "skills_name_length" CHECK (char_length("skills"."name") <= 60),
	CONSTRAINT "skills_slug_format" CHECK ("skills"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "system_heartbeat" (
	"id" smallint PRIMARY KEY NOT NULL,
	"beat_at" timestamp with time zone NOT NULL,
	CONSTRAINT "system_heartbeat_single_row" CHECK ("system_heartbeat"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "experience_skills" ADD CONSTRAINT "experience_skills_experience_id_experience_id_fk" FOREIGN KEY ("experience_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "experience_skills" ADD CONSTRAINT "experience_skills_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_related" ADD CONSTRAINT "project_related_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_related" ADD CONSTRAINT "project_related_related_project_id_projects_id_fk" FOREIGN KEY ("related_project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_sections" ADD CONSTRAINT "project_sections_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_skills" ADD CONSTRAINT "project_skills_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_skills" ADD CONSTRAINT "project_skills_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_updated_by_admin_users_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."admin_users"("user_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_category_id_skill_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."skill_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "experience_visible_order_idx" ON "experience" USING btree ("is_visible","sort_order","start_month" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "experience_skills_skill_idx" ON "experience_skills" USING btree ("skill_id");--> statement-breakpoint
CREATE INDEX "messages_status_created_idx" ON "messages" USING btree ("status","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "messages_search_idx" ON "messages" USING gin ("search_tsv");--> statement-breakpoint
CREATE INDEX "messages_created_idx" ON "messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "project_media_project_kind_idx" ON "project_media" USING btree ("project_id","kind","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "project_related_order_key" ON "project_related" USING btree ("project_id","sort_order");--> statement-breakpoint
CREATE INDEX "project_sections_project_order_idx" ON "project_sections" USING btree ("project_id","sort_order");--> statement-breakpoint
CREATE INDEX "project_skills_skill_idx" ON "project_skills" USING btree ("skill_id");--> statement-breakpoint
CREATE INDEX "projects_publication_sort_idx" ON "projects" USING btree ("publication","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "projects_featured_order_key" ON "projects" USING btree ("featured_order") WHERE "projects"."is_featured";--> statement-breakpoint
CREATE INDEX "rate_limit_buckets_expires_idx" ON "rate_limit_buckets" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "resumes_one_current" ON "resumes" USING btree ("is_current") WHERE "resumes"."is_current";--> statement-breakpoint
CREATE INDEX "skills_category_order_idx" ON "skills" USING btree ("category_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "skills_category_name_key" ON "skills" USING btree ("category_id",lower("name"));