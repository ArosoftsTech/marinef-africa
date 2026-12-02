-- =============================================================
-- Script complet : blog_comments + RLS policies
-- Execute tout en une fois dans le Supabase SQL Editor
-- =============================================================

-- ============================================================
-- 1. TABLE: blog_comments (manquante)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.blog_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id TEXT NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_comments_post_id ON public.blog_comments(post_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'blog_comments'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.blog_comments;
  END IF;
END
$$;

ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read blog_comments" ON public.blog_comments;
CREATE POLICY "Public read blog_comments"
  ON public.blog_comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public insert blog_comments" ON public.blog_comments;
CREATE POLICY "Public insert blog_comments"
  ON public.blog_comments FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Auth delete blog_comments" ON public.blog_comments;
CREATE POLICY "Auth delete blog_comments"
  ON public.blog_comments FOR DELETE USING (auth.role() = 'authenticated');

-- =============================================================
-- 2. RLS POLICIES — toutes les tables
-- =============================================================

create or replace function public.is_admin()
returns boolean
language sql stable
as $$
  select coalesce(
    current_setting('request.jwt.claims', true)::json->>'role' = 'admin',
    false
  );
$$;

-- projects
alter table public.projects enable row level security;
drop policy if exists "anon_select_projects" on public.projects;
create policy "anon_select_projects" on public.projects for select using (true);
drop policy if exists "auth_insert_projects" on public.projects;
create policy "auth_insert_projects" on public.projects for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_projects" on public.projects;
create policy "auth_update_projects" on public.projects for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_projects" on public.projects;
create policy "auth_delete_projects" on public.projects for delete using (auth.role() = 'authenticated');

-- blog_posts
alter table public.blog_posts enable row level security;
drop policy if exists "anon_select_blog_posts" on public.blog_posts;
create policy "anon_select_blog_posts" on public.blog_posts for select using (true);
drop policy if exists "auth_insert_blog_posts" on public.blog_posts;
create policy "auth_insert_blog_posts" on public.blog_posts for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_blog_posts" on public.blog_posts;
create policy "auth_update_blog_posts" on public.blog_posts for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_blog_posts" on public.blog_posts;
create policy "auth_delete_blog_posts" on public.blog_posts for delete using (auth.role() = 'authenticated');

-- partners
alter table public.partners enable row level security;
drop policy if exists "anon_select_partners" on public.partners;
create policy "anon_select_partners" on public.partners for select using (true);
drop policy if exists "auth_insert_partners" on public.partners;
create policy "auth_insert_partners" on public.partners for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_partners" on public.partners;
create policy "auth_update_partners" on public.partners for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_partners" on public.partners;
create policy "auth_delete_partners" on public.partners for delete using (auth.role() = 'authenticated');

-- hero_slides
alter table public.hero_slides enable row level security;
drop policy if exists "anon_select_hero_slides" on public.hero_slides;
create policy "anon_select_hero_slides" on public.hero_slides for select using (true);
drop policy if exists "auth_insert_hero_slides" on public.hero_slides;
create policy "auth_insert_hero_slides" on public.hero_slides for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_hero_slides" on public.hero_slides;
create policy "auth_update_hero_slides" on public.hero_slides for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_hero_slides" on public.hero_slides;
create policy "auth_delete_hero_slides" on public.hero_slides for delete using (auth.role() = 'authenticated');

-- country_leaders
alter table public.country_leaders enable row level security;
drop policy if exists "anon_select_country_leaders" on public.country_leaders;
create policy "anon_select_country_leaders" on public.country_leaders for select using (true);
drop policy if exists "auth_insert_country_leaders" on public.country_leaders;
create policy "auth_insert_country_leaders" on public.country_leaders for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_country_leaders" on public.country_leaders;
create policy "auth_update_country_leaders" on public.country_leaders for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_country_leaders" on public.country_leaders;
create policy "auth_delete_country_leaders" on public.country_leaders for delete using (auth.role() = 'authenticated');

-- campaign_stats
alter table public.campaign_stats enable row level security;
drop policy if exists "anon_select_campaign_stats" on public.campaign_stats;
create policy "anon_select_campaign_stats" on public.campaign_stats for select using (true);
drop policy if exists "auth_insert_campaign_stats" on public.campaign_stats;
create policy "auth_insert_campaign_stats" on public.campaign_stats for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_campaign_stats" on public.campaign_stats;
create policy "auth_update_campaign_stats" on public.campaign_stats for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_campaign_stats" on public.campaign_stats;
create policy "auth_delete_campaign_stats" on public.campaign_stats for delete using (auth.role() = 'authenticated');

-- newsletter_subscribers
alter table public.newsletter_subscribers enable row level security;
drop policy if exists "anon_insert_newsletter_subscribers" on public.newsletter_subscribers;
create policy "anon_insert_newsletter_subscribers" on public.newsletter_subscribers for insert with check (true);
drop policy if exists "auth_select_newsletter_subscribers" on public.newsletter_subscribers;
create policy "auth_select_newsletter_subscribers" on public.newsletter_subscribers for select using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_newsletter_subscribers" on public.newsletter_subscribers;
create policy "auth_delete_newsletter_subscribers" on public.newsletter_subscribers for delete using (auth.role() = 'authenticated');

-- contact_messages
alter table public.contact_messages enable row level security;
drop policy if exists "anon_insert_contact_messages" on public.contact_messages;
create policy "anon_insert_contact_messages" on public.contact_messages for insert with check (true);
drop policy if exists "auth_select_contact_messages" on public.contact_messages;
create policy "auth_select_contact_messages" on public.contact_messages for select using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_contact_messages" on public.contact_messages;
create policy "auth_delete_contact_messages" on public.contact_messages for delete using (auth.role() = 'authenticated');

-- donations
alter table public.donations enable row level security;
drop policy if exists "anon_insert_donations" on public.donations;
create policy "anon_insert_donations" on public.donations for insert with check (true);
drop policy if exists "auth_select_donations" on public.donations;
create policy "auth_select_donations" on public.donations for select using (auth.role() = 'authenticated');

-- ngo_members
alter table public.ngo_members enable row level security;
drop policy if exists "auth_select_ngo_members" on public.ngo_members;
create policy "auth_select_ngo_members" on public.ngo_members for select using (auth.role() = 'authenticated');
drop policy if exists "auth_insert_ngo_members" on public.ngo_members;
create policy "auth_insert_ngo_members" on public.ngo_members for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_ngo_members" on public.ngo_members;
create policy "auth_update_ngo_members" on public.ngo_members for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_ngo_members" on public.ngo_members;
create policy "auth_delete_ngo_members" on public.ngo_members for delete using (auth.role() = 'authenticated');

-- ngo_reports
alter table public.ngo_reports enable row level security;
drop policy if exists "auth_select_ngo_reports" on public.ngo_reports;
create policy "auth_select_ngo_reports" on public.ngo_reports for select using (auth.role() = 'authenticated');
drop policy if exists "auth_insert_ngo_reports" on public.ngo_reports;
create policy "auth_insert_ngo_reports" on public.ngo_reports for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_ngo_reports" on public.ngo_reports;
create policy "auth_update_ngo_reports" on public.ngo_reports for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_ngo_reports" on public.ngo_reports;
create policy "auth_delete_ngo_reports" on public.ngo_reports for delete using (auth.role() = 'authenticated');

-- ngo_tasks
alter table public.ngo_tasks enable row level security;
drop policy if exists "auth_select_ngo_tasks" on public.ngo_tasks;
create policy "auth_select_ngo_tasks" on public.ngo_tasks for select using (auth.role() = 'authenticated');
drop policy if exists "auth_insert_ngo_tasks" on public.ngo_tasks;
create policy "auth_insert_ngo_tasks" on public.ngo_tasks for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_ngo_tasks" on public.ngo_tasks;
create policy "auth_update_ngo_tasks" on public.ngo_tasks for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_ngo_tasks" on public.ngo_tasks;
create policy "auth_delete_ngo_tasks" on public.ngo_tasks for delete using (auth.role() = 'authenticated');

-- field_surveys
alter table public.field_surveys enable row level security;
drop policy if exists "auth_select_field_surveys" on public.field_surveys;
create policy "auth_select_field_surveys" on public.field_surveys for select using (auth.role() = 'authenticated');
drop policy if exists "auth_insert_field_surveys" on public.field_surveys;
create policy "auth_insert_field_surveys" on public.field_surveys for insert with check (auth.role() = 'authenticated');
drop policy if exists "auth_update_field_surveys" on public.field_surveys;
create policy "auth_update_field_surveys" on public.field_surveys for update using (auth.role() = 'authenticated');
drop policy if exists "auth_delete_field_surveys" on public.field_surveys;
create policy "auth_delete_field_surveys" on public.field_surveys for delete using (auth.role() = 'authenticated');

-- =============================================================
-- VERIFICATION
-- =============================================================
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, cmd;
