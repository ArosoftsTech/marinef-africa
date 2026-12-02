-- ============================================================
-- MIGRATION: Ajout des colonnes manquantes + tables manquantes
-- Problème: Les mappers db.ts envoyaient des colonnes/tables
-- inexistantes dans Supabase, causant des échecs d'upsert et
-- empêchant la synchronisation des suppressions Dashboard -> DB.
-- ============================================================

-- 1. Colonnes manquantes sur ngo_members
ALTER TABLE public.ngo_members ADD COLUMN IF NOT EXISTS photo TEXT;

-- 2. Colonnes manquantes sur country_leaders
ALTER TABLE public.country_leaders ADD COLUMN IF NOT EXISTS photo TEXT;

-- 3. Colonnes manquantes sur timeline_events
ALTER TABLE public.timeline_events ADD COLUMN IF NOT EXISTS image TEXT;

-- 4. Colonnes manquantes sur africa_countries (si pas déjà faites)
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS marinef_name TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS flag TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS hq TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS creation_date TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS president TEXT;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS x REAL DEFAULT 50;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS y REAL DEFAULT 50;
ALTER TABLE public.africa_countries ADD COLUMN IF NOT EXISTS contact_email TEXT;

-- 5. Table manquante: mission_orders
CREATE TABLE IF NOT EXISTS public.mission_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT,
  title TEXT NOT NULL,
  description TEXT,
  objectives TEXT,
  assigned_to_id TEXT,
  assigned_to_name TEXT,
  region TEXT,
  start_date TEXT,
  end_date TEXT,
  budget TEXT,
  transport TEXT,
  accommodation TEXT,
  status TEXT DEFAULT 'draft',
  created_date TEXT,
  approved_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.mission_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read mission_orders" ON public.mission_orders;
CREATE POLICY "Public read mission_orders" ON public.mission_orders FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write mission_orders" ON public.mission_orders;
CREATE POLICY "Auth write mission_orders" ON public.mission_orders FOR ALL USING (auth.role() = 'authenticated');
DROP TRIGGER IF EXISTS set_updated_at_mission_orders ON public.mission_orders;
CREATE TRIGGER set_updated_at_mission_orders BEFORE UPDATE ON public.mission_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. Table manquante: member_cards
CREATE TABLE IF NOT EXISTS public.member_cards (
  id TEXT PRIMARY KEY,
  card_number TEXT,
  member_id TEXT,
  member_name TEXT,
  member_role TEXT,
  photo_url TEXT,
  valid_from TEXT,
  valid_until TEXT,
  status TEXT DEFAULT 'active',
  issued_date TEXT,
  issued_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.member_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read member_cards" ON public.member_cards;
CREATE POLICY "Public read member_cards" ON public.member_cards FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write member_cards" ON public.member_cards;
CREATE POLICY "Auth write member_cards" ON public.member_cards FOR ALL USING (auth.role() = 'authenticated');
DROP TRIGGER IF EXISTS set_updated_at_member_cards ON public.member_cards;
CREATE TRIGGER set_updated_at_member_cards BEFORE UPDATE ON public.member_cards FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 7. Table manquante: card_requests
CREATE TABLE IF NOT EXISTS public.card_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT,
  member_name TEXT,
  member_role TEXT,
  status TEXT DEFAULT 'pending',
  requested_date TEXT,
  processed_date TEXT,
  processed_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.card_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read card_requests" ON public.card_requests;
CREATE POLICY "Public read card_requests" ON public.card_requests FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write card_requests" ON public.card_requests;
CREATE POLICY "Auth write card_requests" ON public.card_requests FOR ALL USING (auth.role() = 'authenticated');
DROP TRIGGER IF EXISTS set_updated_at_card_requests ON public.card_requests;
CREATE TRIGGER set_updated_at_card_requests BEFORE UPDATE ON public.card_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 8. Table manquante: transactions
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  donor TEXT,
  sum TEXT,
  gateway TEXT,
  date TEXT,
  status TEXT,
  target TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read transactions" ON public.transactions;
CREATE POLICY "Public read transactions" ON public.transactions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth write transactions" ON public.transactions;
CREATE POLICY "Auth write transactions" ON public.transactions FOR ALL USING (auth.role() = 'authenticated');
DROP TRIGGER IF EXISTS set_updated_at_transactions ON public.transactions;
CREATE TRIGGER set_updated_at_transactions BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
