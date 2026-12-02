-- ============================================================
-- TABLE: blog_comments (Realtime-enabled)
-- Crée la table manquante dans Supabase
-- ============================================================

CREATE TABLE IF NOT EXISTS public.blog_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id TEXT NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups by post_id
CREATE INDEX IF NOT EXISTS idx_blog_comments_post_id ON public.blog_comments(post_id);

-- Enable Realtime for blog_comments (checking if it is already added to avoid errors)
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

-- RLS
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
