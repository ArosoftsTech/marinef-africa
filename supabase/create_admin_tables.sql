-- ============================================================
-- CRÉATION DES TABLES ADMIN : Mission Orders, Member Cards
-- Marine Foundation Africa
-- Exécuter dans le SQL Editor Supabase :
-- https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new
-- ============================================================

-- ============================================================
-- 1. mission_orders — Ordres de Mission
-- ============================================================
CREATE TABLE IF NOT EXISTS public.mission_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  objectives TEXT,
  assigned_to_id TEXT,
  assigned_to_name TEXT,
  region TEXT,
  start_date TEXT,
  end_date TEXT,
  budget TEXT DEFAULT 'Non spécifié',
  transport TEXT DEFAULT 'Prise en charge fondation',
  accommodation TEXT DEFAULT 'Prise en charge fondation',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'in_progress', 'completed', 'cancelled')),
  created_date TEXT,
  approved_by TEXT DEFAULT 'Administration Centrale',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.mission_orders ENABLE ROW LEVEL SECURITY;

-- Politiques RLS : tout le monde peut lire, les admins peuvent écrire
DROP POLICY IF EXISTS "Public read mission_orders" ON public.mission_orders;
CREATE POLICY "Public read mission_orders" ON public.mission_orders FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth write mission_orders" ON public.mission_orders;
CREATE POLICY "Auth write mission_orders" ON public.mission_orders FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update mission_orders" ON public.mission_orders FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth delete mission_orders" ON public.mission_orders FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================
-- 2. member_cards — Cartes Membres
-- ============================================================
CREATE TABLE IF NOT EXISTS public.member_cards (
  id TEXT PRIMARY KEY,
  card_number TEXT NOT NULL,
  member_id TEXT,
  member_name TEXT,
  member_role TEXT,
  photo_url TEXT,
  valid_from TEXT,
  valid_until TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  issued_date TEXT,
  issued_by TEXT DEFAULT 'Administration Centrale',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.member_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read member_cards" ON public.member_cards;
CREATE POLICY "Public read member_cards" ON public.member_cards FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth write member_cards" ON public.member_cards;
CREATE POLICY "Auth write member_cards" ON public.member_cards FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update member_cards" ON public.member_cards FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth delete member_cards" ON public.member_cards FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================
-- 3. card_requests — Demandes de Cartes
-- ============================================================
CREATE TABLE IF NOT EXISTS public.card_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT,
  member_name TEXT,
  member_role TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_date TEXT,
  processed_date TEXT,
  processed_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.card_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read card_requests" ON public.card_requests;
CREATE POLICY "Public read card_requests" ON public.card_requests FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth write card_requests" ON public.card_requests;
CREATE POLICY "Auth write card_requests" ON public.card_requests FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update card_requests" ON public.card_requests FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth delete card_requests" ON public.card_requests FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================
-- 4. VÉRIFICATION
-- ============================================================
SELECT 'Tables créées avec succès' AS status;

SELECT table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('mission_orders', 'member_cards', 'card_requests');
