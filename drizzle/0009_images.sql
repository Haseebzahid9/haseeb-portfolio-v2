ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_key_list";--> statement-breakpoint
ALTER TABLE "certifications" ADD COLUMN "logo_base" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "logo_base" text;--> statement-breakpoint
ALTER TABLE "experience" ADD COLUMN "logo_base" text;--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "logo_base" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_key_list" CHECK ("site_settings"."key" in ('identity', 'availability', 'currently', 'contact', 'social', 'seo', 'colophon', 'github_showcase', 'assistant', 'home_sections', 'navigation', 'footer', 'system_messages', 'privacy', 'terms', 'hero_labels', 'portrait'));