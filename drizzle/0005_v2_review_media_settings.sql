ALTER TYPE "public"."media_kind" ADD VALUE 'demo_video';--> statement-breakpoint
ALTER TYPE "public"."media_kind" ADD VALUE 'fullpage_screenshot';--> statement-breakpoint
ALTER TABLE "project_media" DROP CONSTRAINT "project_media_height_range";--> statement-breakpoint
ALTER TABLE "project_media" DROP CONSTRAINT "project_media_byte_size";--> statement-breakpoint
ALTER TABLE "projects" DROP CONSTRAINT "projects_featured_order_rule";--> statement-breakpoint
ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_key_list";--> statement-breakpoint
ALTER TABLE "certifications" ADD COLUMN "needs_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "needs_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "experience" ADD COLUMN "needs_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "needs_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "needs_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "needs_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Hand-written data steps (Addendum 02 sections 1 and 9). Everything that exists today was drafted from the CV and has
-- not been confirmed by the owner, so it starts flagged.
UPDATE "projects" SET "needs_review" = true;--> statement-breakpoint
UPDATE "experience" SET "needs_review" = true;--> statement-breakpoint
UPDATE "education" SET "needs_review" = true;--> statement-breakpoint
UPDATE "skills" SET "needs_review" = true;--> statement-breakpoint
UPDATE "certifications" SET "needs_review" = true;--> statement-breakpoint
UPDATE "site_settings" SET "needs_review" = true;--> statement-breakpoint
-- Only two project plates exist now. Positions above 2 are released; the remaining rows already hold 1 or 2.
UPDATE "projects" SET "is_featured" = false, "featured_order" = null WHERE "is_featured" AND "featured_order" > 2;--> statement-breakpoint
-- The institution is written FAST-NUCES (with the hyphen) everywhere.
UPDATE "education" SET "institution" = replace("institution", 'FAST NUCES', 'FAST-NUCES') WHERE "institution" LIKE '%FAST NUCES%';--> statement-breakpoint
UPDATE "site_settings" SET "value" = replace("value"::text, 'FAST NUCES', 'FAST-NUCES')::jsonb WHERE "value"::text LIKE '%FAST NUCES%';--> statement-breakpoint
UPDATE "project_sections" SET "body_md" = replace("body_md", 'FAST NUCES', 'FAST-NUCES') WHERE "body_md" LIKE '%FAST NUCES%';--> statement-breakpoint
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_height_range" CHECK ("project_media"."height" > 0 and ("project_media"."height" <= 6000 or ("project_media"."kind"::text = 'fullpage_screenshot' and "project_media"."height" <= 16383)));--> statement-breakpoint
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_byte_size" CHECK ("project_media"."byte_size" <= 8388608 or ("project_media"."kind"::text = 'demo_video' and "project_media"."byte_size" <= 52428800));--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_featured_order_rule" CHECK (("projects"."is_featured" and "projects"."featured_order" between 1 and 2) or (not "projects"."is_featured" and "projects"."featured_order" is null));--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_key_list" CHECK ("site_settings"."key" in ('identity', 'availability', 'currently', 'contact', 'social', 'seo', 'colophon', 'github_showcase', 'assistant', 'home_sections', 'navigation', 'footer', 'system_messages', 'privacy', 'terms', 'hero_labels'));