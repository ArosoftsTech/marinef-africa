-- ================================================================
-- MIGRATION 005 — FIX RECURSION RLS SUR public.members
-- Marine Foundation Africa — Supabase PostgreSQL
-- ================================================================
-- PROBLÈME
--   La connexion admin échouait avec l'erreur PostgreSQL 42P17 :
--     "infinite recursion detected in policy for relation members"
--   Les politiques admin_full_read / admin_full_write (migration 001)
--   contenaient une sous-requête sur public.members DANS la politique
--   de la même table → chaque évaluation de la politique relançait RLS
--   sur members → récursion infinie → 500 sur /rest/v1/members pour
--   TOUT utilisateur connecté (le panneau admin était inutilisable).
--
-- CORRECTIF
--   Utiliser la fonction helper public.is_admin() (SECURITY DEFINER),
--   déjà présente dans rls_unified.sql / 004_security_hardening.sql.
--   Elle contourne RLS dans sa sous-requête interne (définie par le
--   propriétaire de la fonction) et casse la récursion.
--
-- Idempotent : peut être ré-exécuté sans erreur.
-- ================================================================

-- 1. S'assurer que le helper is_admin() existe (idempotent)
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

-- 2. Remplacer les politiques récursives par le helper non-récursif
DROP POLICY IF EXISTS "admin_full_read" ON public.members;
CREATE POLICY "admin_full_read" ON public.members
  FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "admin_full_write" ON public.members;
CREATE POLICY "admin_full_write" ON public.members
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Vérification : lister les politiques de la table members
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'members'
ORDER BY cmd;
