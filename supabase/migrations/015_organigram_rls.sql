-- ============================================================
-- 015 — Sécurisation des écritures de l'organigramme
-- ------------------------------------------------------------
-- La migration 014 avait ouvert l'écriture au rôle `public` pour
-- permettre la première synchronisation. La clé anon étant publique,
-- n'importe quel visiteur pouvait modifier ou supprimer les fiches.
-- Les écritures passent désormais par la session admin authentifiée
-- (le dashboard enregistre directement dans Supabase).
-- La lecture publique reste ouverte.
-- ============================================================

drop policy if exists "Public write organigram_members" on public.organigram_members;
drop policy if exists "Public update organigram_members" on public.organigram_members;
drop policy if exists "Public delete organigram_members" on public.organigram_members;

drop policy if exists "Admin insert organigram_members" on public.organigram_members;
drop policy if exists "Admin update organigram_members" on public.organigram_members;
drop policy if exists "Admin delete organigram_members" on public.organigram_members;

create policy "Admin insert organigram_members"
  on public.organigram_members
  for insert
  to authenticated
  with check (true);

create policy "Admin update organigram_members"
  on public.organigram_members
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Admin delete organigram_members"
  on public.organigram_members
  for delete
  to authenticated
  using (true);

-- Vérification : une seule politique de lecture publique doit rester.
select policyname, cmd, roles::text
from pg_policies
where schemaname = 'public' and tablename = 'organigram_members'
order by cmd;
