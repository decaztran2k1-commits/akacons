CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120), phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 8 AND 30), project TEXT, message TEXT, status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'handled')), handled_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS contact_submissions_created_at_idx ON public.contact_submissions (created_at DESC);
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public creates contact submissions" ON public.contact_submissions FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "CMS staff reads contact submissions" ON public.contact_submissions FOR SELECT TO authenticated USING (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor','lead_manager','viewer']));
CREATE POLICY "CMS staff updates contact submissions" ON public.contact_submissions FOR UPDATE TO authenticated USING (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor','lead_manager'])) WITH CHECK (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor','lead_manager']));
