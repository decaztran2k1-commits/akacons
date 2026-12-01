-- Public project portfolio and its gallery are managed independently from CMS posts.
CREATE TABLE IF NOT EXISTS public.cms_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  area_m2 TEXT NOT NULL DEFAULT '',
  effect TEXT NOT NULL DEFAULT '',
  client_name TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  cover_image_alt TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT,
  meta_description TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image_url TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cms_project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.cms_projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS cms_projects_public_idx ON public.cms_projects(status, published_at DESC, sort_order);
CREATE INDEX IF NOT EXISTS cms_project_images_project_idx ON public.cms_project_images(project_id, sort_order);

ALTER TABLE public.cms_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_project_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads published projects" ON public.cms_projects FOR SELECT
USING (status = 'published' AND published_at IS NOT NULL AND published_at <= NOW());
CREATE POLICY "Public reads published project images" ON public.cms_project_images FOR SELECT
USING (EXISTS (SELECT 1 FROM public.cms_projects p WHERE p.id = project_id AND p.status = 'published' AND p.published_at IS NOT NULL AND p.published_at <= NOW()));
CREATE POLICY "CMS staff manages projects" ON public.cms_projects FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']))
WITH CHECK (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));
CREATE POLICY "CMS staff manages project images" ON public.cms_project_images FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']))
WITH CHECK (public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));
