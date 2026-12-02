-- ================================================================
-- RLS UNIFIED — Marine Foundation Africa
-- Source de vérité unique pour toutes les politiques RLS.
-- Fusion de : schema.sql / rls_policies.sql / fix_rls_*
--
→ Exécution dans le dashboard Supabase (SQL Editor) :
--   https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new
--→ ⚠️ IMPORTANT : si fix_rls_public_write.sql a déjà été exécuté
--   sur la base, les anciennes politiques "Public write",
--   "Public update" et "Public delete" persistent et s'ajoutent
--   aux nouvelles (PostgreSQL combine les politiques avec OR).
--   Ce script NETTOIE automatiquement les anciens noms de politiques
--   via ses DROP POLICY IF EXISTS, mais si la base a des politiques
--   avec des noms non standards, exécutez d'abord dans le SQL Editor:
--     SELECT schemaname, tablename, policyname
--     FROM pg_policies WHERE schemaname='public'
--     AND (policyname LIKE 'Public write%' OR policyname LIKE 'Public update%' OR policyname LIKE 'Public delete%');
--     -- puis DROP POLICY IF EXISTS "<nom>" ON public.<table>; pour chaque résultat
--
→ Ce script est IDEMPOTENT : les DROP POLICY IF EXISTS permettent
--   de le ré-exécuter sans erreur.
-- ================================================================

-- ================================================================
-- 1. FONCTION HELPER : is_admin()
--    Un utilisateur est admin si :
--      a) le JWT contient un claim top-level "role" = "admin"
--         (défini via app_metadata par un admin/dashboard), OU
--      b) il existe une ligne active dans public.members avec un rôle
--         direction/president liée à son auth.uid().
--    SECURITY DEFINER : la sous-requête sur members contourne RLS pour
--    éviter la récursion et fonctionne aussi pour les admins réels.
-- ================================================================
create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid      uuid := auth.uid();
  v_is_admin boolean;
begin
  -- a) Claim JWT explicite (dashboard Supabase / app_metadata admin)
  if coalesce(current_setting('request.jwt.claims', true)::json->>'role', '') = 'admin' then
    return true;
  end if;

  -- b) Table members : direction/president actifs
  if v_uid is not null then
    select exists (
      select 1 from public.members m
      where m.auth_user_id = v_uid
        and m.role in ('direction', 'president')
        and m.status = 'actif'
    ) into v_is_admin;
    return coalesce(v_is_admin, false);
  end if;

  return false;
end;
$$;

-- ================================================================
-- 2. ACTIVATION DE RLS SUR TOUTES LES TABLES
--    Les tables non listées existent peut-être déjà, mais RLS ne
--    sera activé que si la table existe (IF NOT EXISTS-like via DO).
-- ================================================================
do $$ begin
  -- Contenu public (vitrine)
  alter table if exists public.projects               enable row level security;
  alter table if exists public.blog_posts              enable row level security;
  alter table if exists public.partners               enable row level security;
  alter table if exists public.hero_slides            enable row level security;
  alter table if exists public.campaign_stats         enable row level security;
  alter table if exists public.africa_countries       enable row level security;
  alter table if exists public.timeline_events        enable row level security;
  alter table if exists public.organigram_members     enable row level security;
  alter table if exists public.reports                enable row level security;
  alter table if exists public.governance_council     enable row level security;
  alter table if exists public.blog_comments          enable row level security;

  -- NGO (données sensibles terrain)
  alter table if exists public.ngo_members            enable row level security;
  alter table if exists public.country_leaders        enable row level security;
  alter table if exists public.ngo_reports            enable row level security;
  alter table if exists public.ngo_tasks              enable row level security;
  alter table if exists public.field_surveys          enable row level security;
  alter table if exists public.mission_orders         enable row level security;
  alter table if exists public.member_cards           enable row level security;
  alter table if exists public.card_requests          enable row level security;
  alter table if exists public.qr_scan_logs           enable row level security;

  -- Financier
  alter table if exists public.donations              enable row level security;
  alter table if exists public.transactions           enable row level security;

  -- Formulaires publics
  alter table if exists public.newsletter_subscribers enable row level security;
  alter table if exists public.contact_messages       enable row level security;
  alter table if exists public.join_requests          enable row level security;

  -- Profils diplomatiques (si utilisés)
  alter table if exists public.member_profiles        enable row level security;
  alter table if exists public.diplomatic_profiles    enable row level security;
  alter table if exists public.diplomatic_entities    enable row level security;
  alter table if exists public.entity_edit_history    enable row level security;
end $$;

-- ================================================================
-- 3. POLITIQUES PAR CATÉGORIE
-- ================================================================

-- ──────────── 3A. PUBLIC READ (vitrine : tout le monde peut lire) ────

do $$ begin
  -- Contenu vitrine
  drop policy if exists "Public read projects" on public.projects;
  create policy "Public read projects" on public.projects for select using (true);

  drop policy if exists "Public read blog_posts" on public.blog_posts;
  create policy "Public read blog_posts" on public.blog_posts for select using (true);

  drop policy if exists "Public read partners" on public.partners;
  create policy "Public read partners" on public.partners for select using (true);

  drop policy if exists "Public read hero_slides" on public.hero_slides;
  create policy "Public read hero_slides" on public.hero_slides for select using (true);

  drop policy if exists "Public read campaign_stats" on public.campaign_stats;
  create policy "Public read campaign_stats" on public.campaign_stats for select using (true);

  drop policy if exists "Public read africa_countries" on public.africa_countries;
  create policy "Public read africa_countries" on public.africa_countries for select using (true);

  drop policy if exists "Public read timeline_events" on public.timeline_events;
  create policy "Public read timeline_events" on public.timeline_events for select using (true);

  drop policy if exists "Public read organigram_members" on public.organigram_members;
  create policy "Public read organigram_members" on public.organigram_members for select using (true);

  drop policy if exists "Public read reports" on public.reports;
  create policy "Public read reports" on public.reports for select using (true);

  drop policy if exists "Public read governance_council" on public.governance_council;
  create policy "Public read governance_council" on public.governance_council for select using (true);

  drop policy if exists "Public read blog_comments" on public.blog_comments;
  create policy "Public read blog_comments" on public.blog_comments for select using (true);

  drop policy if exists "Public read mission_orders" on public.mission_orders;
  create policy "Public read mission_orders" on public.mission_orders for select using (public.is_admin());

  drop policy if exists "Public read member_cards" on public.member_cards;
  create policy "Public read member_cards" on public.member_cards for select using (true);

  drop policy if exists "Public read card_requests" on public.card_requests;
  create policy "Public read card_requests" on public.card_requests for select using (public.is_admin());

  drop policy if exists "Public read transactions" on public.transactions;
  create policy "Public read transactions" on public.transactions for select using (public.is_admin());
end $$;

-- ──────────── 3B. AUTH WRITE (admin uniquement : INSERT / UPDATE / DELETE) ────
--    Ces tables sont en lecture publique mais écriture réservée aux
--    utilisateurs authentifiés via l'API Express.
--    L'API utilise la clé service_role (bypass RLS), donc ces politiques
--    protègent l'accès direct au client Supabase depuis le navigateur.

do $$ begin
  -- projects
  drop policy if exists "Auth insert projects" on public.projects;
  drop policy if exists "Auth update projects" on public.projects;
  drop policy if exists "Auth delete projects" on public.projects;
  drop policy if exists "Auth write projects" on public.projects;
  create policy "Auth insert projects" on public.projects for insert with check (public.is_admin());
  create policy "Auth update projects" on public.projects for update using (public.is_admin());
  create policy "Auth delete projects" on public.projects for delete using (public.is_admin());

  -- blog_posts
  drop policy if exists "Auth insert blog_posts" on public.blog_posts;
  drop policy if exists "Auth update blog_posts" on public.blog_posts;
  drop policy if exists "Auth delete blog_posts" on public.blog_posts;
  drop policy if exists "Auth write blog_posts" on public.blog_posts;
  create policy "Auth insert blog_posts" on public.blog_posts for insert with check (public.is_admin());
  create policy "Auth update blog_posts" on public.blog_posts for update using (public.is_admin());
  create policy "Auth delete blog_posts" on public.blog_posts for delete using (public.is_admin());

  -- partners
  drop policy if exists "Auth insert partners" on public.partners;
  drop policy if exists "Auth update partners" on public.partners;
  drop policy if exists "Auth delete partners" on public.partners;
  drop policy if exists "Auth write partners" on public.partners;
  create policy "Auth insert partners" on public.partners for insert with check (public.is_admin());
  create policy "Auth update partners" on public.partners for update using (public.is_admin());
  create policy "Auth delete partners" on public.partners for delete using (public.is_admin());

  -- hero_slides
  drop policy if exists "Auth insert hero_slides" on public.hero_slides;
  drop policy if exists "Auth update hero_slides" on public.hero_slides;
  drop policy if exists "Auth delete hero_slides" on public.hero_slides;
  drop policy if exists "Auth write hero_slides" on public.hero_slides;
  create policy "Auth insert hero_slides" on public.hero_slides for insert with check (public.is_admin());
  create policy "Auth update hero_slides" on public.hero_slides for update using (public.is_admin());
  create policy "Auth delete hero_slides" on public.hero_slides for delete using (public.is_admin());

  -- campaign_stats
  drop policy if exists "Auth insert campaign_stats" on public.campaign_stats;
  drop policy if exists "Auth update campaign_stats" on public.campaign_stats;
  drop policy if exists "Auth delete campaign_stats" on public.campaign_stats;
  drop policy if exists "Auth write campaign_stats" on public.campaign_stats;
  create policy "Auth insert campaign_stats" on public.campaign_stats for insert with check (public.is_admin());
  create policy "Auth update campaign_stats" on public.campaign_stats for update using (public.is_admin());
  create policy "Auth delete campaign_stats" on public.campaign_stats for delete using (public.is_admin());

  -- africa_countries
  drop policy if exists "Auth insert africa_countries" on public.africa_countries;
  drop policy if exists "Auth update africa_countries" on public.africa_countries;
  drop policy if exists "Auth delete africa_countries" on public.africa_countries;
  drop policy if exists "Auth write africa_countries" on public.africa_countries;
  create policy "Auth insert africa_countries" on public.africa_countries for insert with check (public.is_admin());
  create policy "Auth update africa_countries" on public.africa_countries for update using (public.is_admin());
  create policy "Auth delete africa_countries" on public.africa_countries for delete using (public.is_admin());

  -- timeline_events
  drop policy if exists "Auth insert timeline_events" on public.timeline_events;
  drop policy if exists "Auth update timeline_events" on public.timeline_events;
  drop policy if exists "Auth delete timeline_events" on public.timeline_events;
  drop policy if exists "Auth write timeline_events" on public.timeline_events;
  create policy "Auth insert timeline_events" on public.timeline_events for insert with check (public.is_admin());
  create policy "Auth update timeline_events" on public.timeline_events for update using (public.is_admin());
  create policy "Auth delete timeline_events" on public.timeline_events for delete using (public.is_admin());

  -- organigram_members
  drop policy if exists "Auth insert organigram_members" on public.organigram_members;
  drop policy if exists "Auth update organigram_members" on public.organigram_members;
  drop policy if exists "Auth delete organigram_members" on public.organigram_members;
  drop policy if exists "Auth write organigram_members" on public.organigram_members;
  create policy "Auth insert organigram_members" on public.organigram_members for insert with check (public.is_admin());
  create policy "Auth update organigram_members" on public.organigram_members for update using (public.is_admin());
  create policy "Auth delete organigram_members" on public.organigram_members for delete using (public.is_admin());

  -- reports
  drop policy if exists "Auth insert reports" on public.reports;
  drop policy if exists "Auth update reports" on public.reports;
  drop policy if exists "Auth delete reports" on public.reports;
  drop policy if exists "Auth write reports" on public.reports;
  create policy "Auth insert reports" on public.reports for insert with check (public.is_admin());
  create policy "Auth update reports" on public.reports for update using (public.is_admin());
  create policy "Auth delete reports" on public.reports for delete using (public.is_admin());

  -- governance_council
  drop policy if exists "Auth insert governance_council" on public.governance_council;
  drop policy if exists "Auth update governance_council" on public.governance_council;
  drop policy if exists "Auth delete governance_council" on public.governance_council;
  drop policy if exists "Auth write governance_council" on public.governance_council;
  create policy "Auth insert governance_council" on public.governance_council for insert with check (public.is_admin());
  create policy "Auth update governance_council" on public.governance_council for update using (public.is_admin());
  create policy "Auth delete governance_council" on public.governance_council for delete using (public.is_admin());

  -- mission_orders
  drop policy if exists "Auth insert mission_orders" on public.mission_orders;
  drop policy if exists "Auth update mission_orders" on public.mission_orders;
  drop policy if exists "Auth delete mission_orders" on public.mission_orders;
  drop policy if exists "Auth write mission_orders" on public.mission_orders;
  create policy "Auth insert mission_orders" on public.mission_orders for insert with check (public.is_admin());
  create policy "Auth update mission_orders" on public.mission_orders for update using (public.is_admin());
  create policy "Auth delete mission_orders" on public.mission_orders for delete using (public.is_admin());

  -- member_cards
  drop policy if exists "Auth insert member_cards" on public.member_cards;
  drop policy if exists "Auth update member_cards" on public.member_cards;
  drop policy if exists "Auth delete member_cards" on public.member_cards;
  drop policy if exists "Auth write member_cards" on public.member_cards;
  create policy "Auth insert member_cards" on public.member_cards for insert with check (public.is_admin());
  create policy "Auth update member_cards" on public.member_cards for update using (public.is_admin());
  create policy "Auth delete member_cards" on public.member_cards for delete using (public.is_admin());

  -- card_requests
  drop policy if exists "Auth insert card_requests" on public.card_requests;
  drop policy if exists "Auth update card_requests" on public.card_requests;
  drop policy if exists "Auth delete card_requests" on public.card_requests;
  drop policy if exists "Auth write card_requests" on public.card_requests;
  create policy "Auth insert card_requests" on public.card_requests for insert with check (public.is_admin());
  create policy "Auth update card_requests" on public.card_requests for update using (public.is_admin());
  create policy "Auth delete card_requests" on public.card_requests for delete using (public.is_admin());

  -- transactions
  drop policy if exists "Auth insert transactions" on public.transactions;
  drop policy if exists "Auth update transactions" on public.transactions;
  drop policy if exists "Auth delete transactions" on public.transactions;
  drop policy if exists "Auth write transactions" on public.transactions;
  create policy "Auth insert transactions" on public.transactions for insert with check (public.is_admin());
  create policy "Auth update transactions" on public.transactions for update using (public.is_admin());
  create policy "Auth delete transactions" on public.transactions for delete using (public.is_admin());

  -- blog_comments : voir aussi 3A (public read) et 3D (public insert)
  drop policy if exists "Auth delete blog_comments" on public.blog_comments;
  create policy "Auth delete blog_comments" on public.blog_comments for delete using (public.is_admin());
end $$;

-- ──────────── 3C. NGO TABLES (auth READ + WRITE uniquement) ────
--    Données terrain sensibles : ni lecture ni écriture publique.

do $$ begin
  -- ngo_members
  drop policy if exists "Auth select ngo_members" on public.ngo_members;
  drop policy if exists "Auth insert ngo_members" on public.ngo_members;
  drop policy if exists "Auth update ngo_members" on public.ngo_members;
  drop policy if exists "Auth delete ngo_members" on public.ngo_members;
  drop policy if exists "Auth write ngo_members" on public.ngo_members;
  drop policy if exists "Auth read ngo_members" on public.ngo_members;
  create policy "Auth select ngo_members" on public.ngo_members for select using (public.is_admin());
  create policy "Auth insert ngo_members" on public.ngo_members for insert with check (public.is_admin());
  create policy "Auth update ngo_members" on public.ngo_members for update using (public.is_admin());
  create policy "Auth delete ngo_members" on public.ngo_members for delete using (public.is_admin());

  -- country_leaders
  drop policy if exists "Auth select country_leaders" on public.country_leaders;
  drop policy if exists "Auth insert country_leaders" on public.country_leaders;
  drop policy if exists "Auth update country_leaders" on public.country_leaders;
  drop policy if exists "Auth delete country_leaders" on public.country_leaders;
  drop policy if exists "Auth write country_leaders" on public.country_leaders;
  drop policy if exists "Auth read country_leaders" on public.country_leaders;
  create policy "Auth select country_leaders" on public.country_leaders for select using (public.is_admin());
  create policy "Auth insert country_leaders" on public.country_leaders for insert with check (public.is_admin());
  create policy "Auth update country_leaders" on public.country_leaders for update using (public.is_admin());
  create policy "Auth delete country_leaders" on public.country_leaders for delete using (public.is_admin());

  -- ngo_reports
  drop policy if exists "Auth select ngo_reports" on public.ngo_reports;
  drop policy if exists "Auth insert ngo_reports" on public.ngo_reports;
  drop policy if exists "Auth update ngo_reports" on public.ngo_reports;
  drop policy if exists "Auth delete ngo_reports" on public.ngo_reports;
  drop policy if exists "Auth write ngo_reports" on public.ngo_reports;
  drop policy if exists "Auth read ngo_reports" on public.ngo_reports;
  create policy "Auth select ngo_reports" on public.ngo_reports for select using (public.is_admin());
  create policy "Auth insert ngo_reports" on public.ngo_reports for insert with check (public.is_admin());
  create policy "Auth update ngo_reports" on public.ngo_reports for update using (public.is_admin());
  create policy "Auth delete ngo_reports" on public.ngo_reports for delete using (public.is_admin());

  -- ngo_tasks
  drop policy if exists "Auth select ngo_tasks" on public.ngo_tasks;
  drop policy if exists "Auth insert ngo_tasks" on public.ngo_tasks;
  drop policy if exists "Auth update ngo_tasks" on public.ngo_tasks;
  drop policy if exists "Auth delete ngo_tasks" on public.ngo_tasks;
  drop policy if exists "Auth write ngo_tasks" on public.ngo_tasks;
  drop policy if exists "Auth read ngo_tasks" on public.ngo_tasks;
  create policy "Auth select ngo_tasks" on public.ngo_tasks for select using (public.is_admin());
  create policy "Auth insert ngo_tasks" on public.ngo_tasks for insert with check (public.is_admin());
  create policy "Auth update ngo_tasks" on public.ngo_tasks for update using (public.is_admin());
  create policy "Auth delete ngo_tasks" on public.ngo_tasks for delete using (public.is_admin());

  -- field_surveys
  drop policy if exists "Auth select field_surveys" on public.field_surveys;
  drop policy if exists "Auth insert field_surveys" on public.field_surveys;
  drop policy if exists "Auth update field_surveys" on public.field_surveys;
  drop policy if exists "Auth delete field_surveys" on public.field_surveys;
  drop policy if exists "Auth write field_surveys" on public.field_surveys;
  drop policy if exists "Auth read field_surveys" on public.field_surveys;
  create policy "Auth select field_surveys" on public.field_surveys for select using (public.is_admin());
  create policy "Auth insert field_surveys" on public.field_surveys for insert with check (public.is_admin());
  create policy "Auth update field_surveys" on public.field_surveys for update using (public.is_admin());
  create policy "Auth delete field_surveys" on public.field_surveys for delete using (public.is_admin());
end $$;

-- ──────────── 3D. PUBLIC INSERT + AUTH READ (formulaires publics) ────
--    N'importe qui peut soumettre, seuls les auth peuvent consulter.

do $$ begin
  -- newsletter_subscribers
  drop policy if exists "Public insert newsletter_subscribers" on public.newsletter_subscribers;
  drop policy if exists "Auth select newsletter_subscribers" on public.newsletter_subscribers;
  drop policy if exists "Auth delete newsletter_subscribers" on public.newsletter_subscribers;
  drop policy if exists "Public insert newsletter" on public.newsletter_subscribers;
  drop policy if exists "Auth read newsletter" on public.newsletter_subscribers;
  create policy "Public insert newsletter_subscribers" on public.newsletter_subscribers for insert with check (true);
  create policy "Auth select newsletter_subscribers" on public.newsletter_subscribers for select using (public.is_admin());
  create policy "Auth delete newsletter_subscribers" on public.newsletter_subscribers for delete using (public.is_admin());

  -- contact_messages
  drop policy if exists "Public insert contact_messages" on public.contact_messages;
  drop policy if exists "Auth select contact_messages" on public.contact_messages;
  drop policy if exists "Auth delete contact_messages" on public.contact_messages;
  drop policy if exists "Public insert contact" on public.contact_messages;
  drop policy if exists "Auth read contact" on public.contact_messages;
  create policy "Public insert contact_messages" on public.contact_messages for insert with check (true);
  create policy "Auth select contact_messages" on public.contact_messages for select using (public.is_admin());
  create policy "Auth delete contact_messages" on public.contact_messages for delete using (public.is_admin());

  -- join_requests
  drop policy if exists "Public insert join_requests" on public.join_requests;
  drop policy if exists "Auth select join_requests" on public.join_requests;
  drop policy if exists "Auth read join_requests" on public.join_requests;
  create policy "Public insert join_requests" on public.join_requests for insert with check (true);
  create policy "Auth select join_requests" on public.join_requests for select using (public.is_admin());

  -- donations
  -- Les dons sont créés exclusivement par l'API backend (service_role).
  -- Aucun INSERT public : sinon n'importe quel visiteur pourrait fabriquer
  -- un faux don "completed" avec la clé anon. Voir migrations 016 et 018.
  drop policy if exists "Public insert donations" on public.donations;
  drop policy if exists "Auth select donations" on public.donations;
  drop policy if exists "Auth manage donations" on public.donations;
  drop policy if exists "Auth read donations" on public.donations;
  drop policy if exists "Admin manage donations" on public.donations;
  create policy "Admin manage donations" on public.donations for all using (public.is_admin()) with check (public.is_admin());

  -- blog_comments : voir aussi 3A (public read) et 3B (auth delete)
  drop policy if exists "Public insert blog_comments" on public.blog_comments;
  create policy "Public insert blog_comments" on public.blog_comments for insert with check (true);

  -- qr_scan_logs (journalisation des scans et partages QR Code)
  drop policy if exists "Allow anonymous insert for qr_scan_logs" on public.qr_scan_logs;
  drop policy if exists "Auth select qr_scan_logs" on public.qr_scan_logs;
  create policy "Allow anonymous insert for qr_scan_logs" on public.qr_scan_logs for insert with check (true);
  create policy "Auth select qr_scan_logs" on public.qr_scan_logs for select using (public.is_admin());
end $$;

-- ──────────── 3E. PROFILS DIPLOMATIQUES (auth uniquement) ────

do $$ begin
  -- member_profiles
  drop policy if exists "Auth select member_profiles" on public.member_profiles;
  drop policy if exists "Auth insert member_profiles" on public.member_profiles;
  drop policy if exists "Auth update member_profiles" on public.member_profiles;
  drop policy if exists "Auth delete member_profiles" on public.member_profiles;
  create policy "Auth select member_profiles" on public.member_profiles for select using (public.is_admin());
  create policy "Auth insert member_profiles" on public.member_profiles for insert with check (public.is_admin());
  create policy "Auth update member_profiles" on public.member_profiles for update using (public.is_admin());
  create policy "Auth delete member_profiles" on public.member_profiles for delete using (public.is_admin());

  -- diplomatic_profiles
  drop policy if exists "Auth select diplomatic_profiles" on public.diplomatic_profiles;
  drop policy if exists "Auth insert diplomatic_profiles" on public.diplomatic_profiles;
  drop policy if exists "Auth update diplomatic_profiles" on public.diplomatic_profiles;
  drop policy if exists "Auth delete diplomatic_profiles" on public.diplomatic_profiles;
  create policy "Auth select diplomatic_profiles" on public.diplomatic_profiles for select using (public.is_admin());
  create policy "Auth insert diplomatic_profiles" on public.diplomatic_profiles for insert with check (public.is_admin());
  create policy "Auth update diplomatic_profiles" on public.diplomatic_profiles for update using (public.is_admin());
  create policy "Auth delete diplomatic_profiles" on public.diplomatic_profiles for delete using (public.is_admin());

  -- diplomatic_entities
  drop policy if exists "Auth select diplomatic_entities" on public.diplomatic_entities;
  drop policy if exists "Auth insert diplomatic_entities" on public.diplomatic_entities;
  drop policy if exists "Auth update diplomatic_entities" on public.diplomatic_entities;
  drop policy if exists "Auth delete diplomatic_entities" on public.diplomatic_entities;
  create policy "Auth select diplomatic_entities" on public.diplomatic_entities for select using (public.is_admin());
  create policy "Auth insert diplomatic_entities" on public.diplomatic_entities for insert with check (public.is_admin());
  create policy "Auth update diplomatic_entities" on public.diplomatic_entities for update using (public.is_admin());
  create policy "Auth delete diplomatic_entities" on public.diplomatic_entities for delete using (public.is_admin());

  -- entity_edit_history
  drop policy if exists "Auth select entity_edit_history" on public.entity_edit_history;
  drop policy if exists "Auth insert entity_edit_history" on public.entity_edit_history;
  drop policy if exists "Auth update entity_edit_history" on public.entity_edit_history;
  drop policy if exists "Auth delete entity_edit_history" on public.entity_edit_history;
  create policy "Auth select entity_edit_history" on public.entity_edit_history for select using (public.is_admin());
  create policy "Auth insert entity_edit_history" on public.entity_edit_history for insert with check (public.is_admin());
  create policy "Auth update entity_edit_history" on public.entity_edit_history for update using (public.is_admin());
  create policy "Auth delete entity_edit_history" on public.entity_edit_history for delete using (public.is_admin());
end $$;

-- ================================================================
-- 4. VÉRIFICATION : lister toutes les politiques actives
-- ================================================================
select
  tablename,
  policyname,
  cmd,
  roles
from pg_policies
where schemaname = 'public'
order by tablename, cmd;
