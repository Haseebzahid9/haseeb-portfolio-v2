CREATE TABLE "admin_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action" text NOT NULL,
	"target" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_activity_action_length" CHECK (char_length("admin_activity"."action") between 1 and 80),
	CONSTRAINT "admin_activity_target_length" CHECK (char_length("admin_activity"."target") <= 200)
);
--> statement-breakpoint
CREATE INDEX "admin_activity_created_idx" ON "admin_activity" USING btree ("created_at" DESC NULLS LAST);--> statement-breakpoint
SELECT harden_public_tables();
