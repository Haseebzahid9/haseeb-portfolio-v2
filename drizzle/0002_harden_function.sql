-- Hand-written. Keeps every current and future public table locked to the application role (DB-03).
-- Every later migration that creates a table must end with:  SELECT harden_public_tables();

CREATE OR REPLACE FUNCTION harden_public_tables() RETURNS void LANGUAGE plpgsql AS $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public' AND tablename = t.tablename AND policyname = 'app_full_access'
    ) THEN
      EXECUTE format('CREATE POLICY app_full_access ON public.%I FOR ALL TO portfolio_app USING (true) WITH CHECK (true)', t.tablename);
    END IF;
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO portfolio_app', t.tablename);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON public.%I FROM anon', t.tablename);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON public.%I FROM authenticated', t.tablename);
    END IF;
  END LOOP;
END;
$$;--> statement-breakpoint

-- Nobody but the migration owner runs these. Supabase would otherwise expose them as REST RPC endpoints.
REVOKE EXECUTE ON FUNCTION harden_public_tables() FROM PUBLIC;--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION set_updated_at() FROM PUBLIC;--> statement-breakpoint

-- Supabase's default privileges grant every new table and function to anon and authenticated.
-- Revoke those defaults for objects the migration owner creates from now on.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM authenticated;
  END IF;
END
$$;--> statement-breakpoint

SELECT harden_public_tables();
