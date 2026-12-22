-- CampusStore Data API permissions (A8): public, read-only catalogue.
-- Three separate layers:
--   1. Table exposure  - Data API settings decide which schemas/tables the REST API can reach.
--   2. Privileges      - GRANT/REVOKE decide which operations a role may attempt (SELECT, INSERT ...).
--   3. Row policies    - RLS policies decide which rows an allowed operation can see.

-- 2. Privileges: clients (anon = guest, authenticated = signed-in user) may only read.
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- 3. Row policies. RLS stays on. Only SELECT policies; no write policies at all.
--    DROP ... IF EXISTS makes a re-run replace the policy instead of adding a duplicate.
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read categories" ON public.category;
CREATE POLICY "Anyone can read categories"
ON public.category FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can read available products" ON public.products;
CREATE POLICY "Anyone can read available products"
ON public.products FOR SELECT TO anon, authenticated
USING (is_available = true);
