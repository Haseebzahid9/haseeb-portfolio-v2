-- Hand-written: things Drizzle does not model. DATABASE_SCHEMA.md sections 3, 5, 7, 8; SRS DB-03, SEC-02.

-- updated_at maintained by a trigger (section 3 conventions)
CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER projects_set_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
CREATE TRIGGER project_sections_set_updated_at BEFORE UPDATE ON project_sections FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
CREATE TRIGGER experience_set_updated_at BEFORE UPDATE ON experience FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
CREATE TRIGGER education_set_updated_at BEFORE UPDATE ON education FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
CREATE TRIGGER site_settings_set_updated_at BEFORE UPDATE ON site_settings FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint

-- Reordering swaps positions inside one transaction, so these checks are deferred to commit (3.3)
ALTER TABLE project_sections ADD CONSTRAINT project_sections_order_key UNIQUE (project_id, sort_order) DEFERRABLE INITIALLY DEFERRED;--> statement-breakpoint

-- Cover and OG image point at project_media; deferrable so a project and its first media can be created together (3.2, 5)
ALTER TABLE projects ADD CONSTRAINT projects_cover_media_fk FOREIGN KEY (cover_media_id) REFERENCES project_media(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED;--> statement-breakpoint
ALTER TABLE projects ADD CONSTRAINT projects_og_media_fk FOREIGN KEY (og_media_id) REFERENCES project_media(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED;--> statement-breakpoint

-- Allow-list rows follow Supabase Auth users. Applied only where the auth schema exists (not on a plain Postgres test database).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'auth' AND table_name = 'users') THEN
    ALTER TABLE admin_users ADD CONSTRAINT admin_users_user_id_fk FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END
$$;--> statement-breakpoint

-- One heartbeat row, touched daily by the keep-alive job (3.15)
INSERT INTO system_heartbeat (id, beat_at) VALUES (1, now()) ON CONFLICT (id) DO NOTHING;--> statement-breakpoint

-- Least-privilege application role (8). It has no login until the owner sets a password outside this repository:
--   ALTER ROLE portfolio_app WITH LOGIN PASSWORD '<generated>';
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'portfolio_app') THEN
    CREATE ROLE portfolio_app NOLOGIN;
  END IF;
END
$$;--> statement-breakpoint
ALTER ROLE portfolio_app SET search_path = public, extensions;--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO portfolio_app;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO portfolio_app;--> statement-breakpoint

-- RLS on every table. Only portfolio_app gets a policy; anon and authenticated get nothing (DB-03).
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
    EXECUTE format('CREATE POLICY app_full_access ON public.%I FOR ALL TO portfolio_app USING (true) WITH CHECK (true)', t.tablename);
  END LOOP;
END
$$;--> statement-breakpoint

-- Belt and braces on Supabase: the client roles hold no table privileges at all.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated;
  END IF;
END
$$;
