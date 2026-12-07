CREATE TABLE "analytics_daily" (
	"day" date NOT NULL,
	"metric" text NOT NULL,
	"key" text DEFAULT '' NOT NULL,
	"value" integer NOT NULL,
	CONSTRAINT "analytics_daily_day_metric_key_pk" PRIMARY KEY("day","metric","key")
);
--> statement-breakpoint
CREATE TABLE "analytics_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"project" text,
	"section" text,
	"target" text,
	"duration_ms" integer,
	"scroll_pct" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "analytics_events_name" CHECK ("analytics_events"."name" in ('page_view', 'page_leave', 'section_view', 'project_sheet_open', 'project_sheet_close', 'demo_play', 'resume_view', 'resume_download', 'outbound_click', 'contact_submit', 'assistant_open', 'assistant_question', 'filter_use')),
	CONSTRAINT "analytics_events_scroll" CHECK ("analytics_events"."scroll_pct" is null or "analytics_events"."scroll_pct" between 0 and 100),
	CONSTRAINT "analytics_events_duration" CHECK ("analytics_events"."duration_ms" is null or "analytics_events"."duration_ms" >= 0)
);
--> statement-breakpoint
CREATE TABLE "analytics_sessions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"visitor_id" uuid NOT NULL,
	"daily_hash" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"landing_path" text NOT NULL,
	"referrer_host" text,
	"utm_source" text,
	"utm_medium" text,
	"utm_campaign" text,
	"country" text,
	"city" text,
	"device" text NOT NULL,
	"os" text NOT NULL,
	"browser" text NOT NULL,
	"page_views" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "analytics_sessions_device" CHECK ("analytics_sessions"."device" in ('mobile', 'tablet', 'desktop')),
	CONSTRAINT "analytics_sessions_country" CHECK ("analytics_sessions"."country" is null or char_length("analytics_sessions"."country") = 2)
);
--> statement-breakpoint
ALTER TABLE "analytics_events" ADD CONSTRAINT "analytics_events_session_id_analytics_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."analytics_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "analytics_events_created_idx" ON "analytics_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "analytics_events_name_created_idx" ON "analytics_events" USING btree ("name","created_at");--> statement-breakpoint
CREATE INDEX "analytics_events_session_created_idx" ON "analytics_events" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "analytics_sessions_started_idx" ON "analytics_sessions" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "analytics_sessions_last_seen_idx" ON "analytics_sessions" USING btree ("last_seen_at");--> statement-breakpoint
CREATE INDEX "analytics_sessions_visitor_idx" ON "analytics_sessions" USING btree ("visitor_id");--> statement-breakpoint
-- Hand-written: lock the new tables to the application role (DB-03).
SELECT harden_public_tables();
