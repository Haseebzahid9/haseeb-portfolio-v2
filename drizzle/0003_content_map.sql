CREATE TABLE "certifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"issuer" text NOT NULL,
	"issue_month" date,
	"credential_id" text,
	"credential_url" text,
	"description" text,
	"image_base" text,
	"image_width" integer,
	"image_height" integer,
	"image_alt" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "certifications_name_length" CHECK (char_length("certifications"."name") between 1 and 120),
	CONSTRAINT "certifications_issuer_length" CHECK (char_length("certifications"."issuer") between 1 and 120),
	CONSTRAINT "certifications_issue_month_day" CHECK ("certifications"."issue_month" is null or extract(day from "certifications"."issue_month") = 1),
	CONSTRAINT "certifications_credential_id_length" CHECK ("certifications"."credential_id" is null or char_length("certifications"."credential_id") <= 80),
	CONSTRAINT "certifications_credential_url_https" CHECK ("certifications"."credential_url" is null or "certifications"."credential_url" like 'https://%'),
	CONSTRAINT "certifications_description_length" CHECK ("certifications"."description" is null or char_length("certifications"."description") <= 300),
	CONSTRAINT "certifications_image_alt_required" CHECK ("certifications"."image_base" is null or "certifications"."image_alt" is not null),
	CONSTRAINT "certifications_image_size_required" CHECK ("certifications"."image_base" is null or ("certifications"."image_width" > 0 and "certifications"."image_height" > 0))
);
--> statement-breakpoint
ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_key_list";--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "show_in_other_work" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "other_work_line" text;--> statement-breakpoint
CREATE INDEX "certifications_visible_order_idx" ON "certifications" USING btree ("is_visible","sort_order");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_other_work_line_length" CHECK ("projects"."other_work_line" is null or char_length("projects"."other_work_line") <= 140);--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_key_list" CHECK ("site_settings"."key" in ('identity', 'availability', 'currently', 'contact', 'social', 'seo', 'colophon', 'github_showcase', 'assistant', 'home_sections', 'navigation', 'footer', 'system_messages', 'privacy'));--> statement-breakpoint
-- Hand-written additions: timestamp trigger and the deny-all lock for the new table (DB-03).
CREATE TRIGGER certifications_set_updated_at BEFORE UPDATE ON certifications FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
SELECT harden_public_tables();
