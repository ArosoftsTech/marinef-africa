-- ============================================================
-- MIGRATION SUPABASE : CONFIGURATION ET SÉCURISATION DU SYSTÈME QR CODE
-- Marine Foundation Africa
-- ============================================================
-- Ce script configure les tables, index et politiques RLS nécessaires
-- pour la gestion des cartes membres, la vérification publique par QR code
-- et le suivi/journalisation des scans et partages.
-- ============================================================

-- 1. Table member_cards (Cartes Membres officielles)
CREATE TABLE IF NOT EXISTS public.member_cards (
  id TEXT PRIMARY KEY,
  card_number TEXT NOT NULL UNIQUE,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_role TEXT NOT NULL,
  photo_url TEXT,
  valid_from DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  issued_date DATE DEFAULT CURRENT_DATE,
  issued_by TEXT DEFAULT 'Administration Centrale',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour accélérer la recherche par ID de carte et statut (Scans QR)
CREATE INDEX IF NOT EXISTS idx_member_cards_id_status ON public.member_cards (id, status);
CREATE INDEX IF NOT EXISTS idx_member_cards_number ON public.member_cards (card_number);

-- Activation de RLS
ALTER TABLE public.member_cards ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour member_cards :
-- Lecture publique autorisée pour permettre la vérification d'identité via le scan QR Code
DROP POLICY IF EXISTS "Public read member_cards" ON public.member_cards;
CREATE POLICY "Public read member_cards" ON public.member_cards 
  FOR SELECT USING (true);

-- Écriture (création/modification/suppression) réservée aux administrateurs/utilisateurs authentifiés
DROP POLICY IF EXISTS "Auth insert member_cards" ON public.member_cards;
CREATE POLICY "Auth insert member_cards" ON public.member_cards 
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Auth update member_cards" ON public.member_cards;
CREATE POLICY "Auth update member_cards" ON public.member_cards 
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Auth delete member_cards" ON public.member_cards;
CREATE POLICY "Auth delete member_cards" ON public.member_cards 
  FOR DELETE USING (auth.role() = 'authenticated');


-- 2. Table card_requests (Demandes de Cartes Membres)
CREATE TABLE IF NOT EXISTS public.card_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_role TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_date DATE DEFAULT CURRENT_DATE,
  processed_date DATE,
  processed_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour accélérer la recherche des demandes par membre
CREATE INDEX IF NOT EXISTS idx_card_requests_member_status ON public.card_requests (member_id, status);

-- Activation de RLS
ALTER TABLE public.card_requests ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour card_requests :
-- Les membres peuvent consulter et soumettre une demande
DROP POLICY IF EXISTS "Public read card_requests" ON public.card_requests;
CREATE POLICY "Public read card_requests" ON public.card_requests 
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert card_requests" ON public.card_requests;
CREATE POLICY "Public insert card_requests" ON public.card_requests 
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Auth update card_requests" ON public.card_requests;
CREATE POLICY "Auth update card_requests" ON public.card_requests 
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Auth delete card_requests" ON public.card_requests;
CREATE POLICY "Auth delete card_requests" ON public.card_requests 
  FOR DELETE USING (auth.role() = 'authenticated');


-- 3. Table qr_scan_logs (Journal d'audit des Scans & Partages de QR Code)
CREATE TABLE IF NOT EXISTS public.qr_scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('scan', 'share', 'download_png')),
  user_agent TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour analyses statistiques des scans
CREATE INDEX IF NOT EXISTS idx_qr_scan_logs_card_id ON public.qr_scan_logs (card_id);
CREATE INDEX IF NOT EXISTS idx_qr_scan_logs_event_type ON public.qr_scan_logs (event_type);
CREATE INDEX IF NOT EXISTS idx_qr_scan_logs_scanned_at ON public.qr_scan_logs (scanned_at DESC);

-- Activation de RLS
ALTER TABLE public.qr_scan_logs ENABLE ROW LEVEL SECURITY;

-- Tout le monde (y compris les visiteurs anonymes qui scannent) peut enregistrer un événement de scan
DROP POLICY IF EXISTS "Allow anonymous insert for qr_scan_logs" ON public.qr_scan_logs;
CREATE POLICY "Allow anonymous insert for qr_scan_logs" ON public.qr_scan_logs 
  FOR INSERT WITH CHECK (true);

-- Seuls les administrateurs authentifiés peuvent consulter l'historique des scans
DROP POLICY IF EXISTS "Auth read qr_scan_logs" ON public.qr_scan_logs;
CREATE POLICY "Auth read qr_scan_logs" ON public.qr_scan_logs 
  FOR SELECT USING (auth.role() = 'authenticated');


-- 4. Fonction RPC Supabase : Verification publique sécurisée de carte membre
CREATE OR REPLACE FUNCTION public.verify_public_card(p_card_id TEXT)
RETURNS TABLE (
  id TEXT,
  card_number TEXT,
  member_name TEXT,
  member_role TEXT,
  photo_url TEXT,
  valid_from DATE,
  valid_until DATE,
  status TEXT,
  is_expired BOOLEAN,
  notes TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Journalisation automatique du scan
  INSERT INTO public.qr_scan_logs (card_id, event_type)
  VALUES (p_card_id, 'scan');

  RETURN QUERY
  SELECT 
    mc.id,
    mc.card_number,
    mc.member_name,
    mc.member_role,
    mc.photo_url,
    mc.valid_from,
    mc.valid_until,
    mc.status,
    (mc.valid_until IS NOT NULL AND mc.valid_until < CURRENT_DATE) AS is_expired,
    mc.notes
  FROM public.member_cards mc
  WHERE mc.id = p_card_id;
END;
$$;

-- Accorder l'exécution publique de la fonction de vérification
GRANT EXECUTE ON FUNCTION public.verify_public_card(TEXT) TO anon, authenticated;

-- Confirmation de l'exécution
SELECT 'Configuration des tables et RLS QR Code appliquée avec succès' AS status;
