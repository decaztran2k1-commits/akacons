-- Optimized project gallery files are stored separately from material assets.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('project-assets', 'project-assets', TRUE, 20971520, ARRAY['image/webp'])
ON CONFLICT (id) DO UPDATE SET public = TRUE, file_size_limit = 20971520, allowed_mime_types = ARRAY['image/webp'];

ALTER TABLE public.cms_project_images ADD COLUMN IF NOT EXISTS storage_path TEXT NOT NULL DEFAULT '';

DROP POLICY IF EXISTS "Public reads project assets" ON storage.objects;
CREATE POLICY "Public reads project assets" ON storage.objects FOR SELECT USING (bucket_id = 'project-assets');
DROP POLICY IF EXISTS "CMS uploads project assets" ON storage.objects;
CREATE POLICY "CMS uploads project assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'project-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));
DROP POLICY IF EXISTS "CMS updates project assets" ON storage.objects;
CREATE POLICY "CMS updates project assets" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'project-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor'])) WITH CHECK (bucket_id = 'project-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));
DROP POLICY IF EXISTS "CMS deletes project assets" ON storage.objects;
CREATE POLICY "CMS deletes project assets" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'project-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));

-- Register the existing legacy gallery so it can be managed from CMS immediately.
INSERT INTO public.cms_project_images (project_id, image_url, alt, sort_order)
SELECT p.id, format('/project-reference/img/vinhomes-royal-island/%s.jpg', lpad(i::text, 2, '0')), format('Vinhomes Royal Island – ảnh %s', i), i
FROM public.cms_projects p CROSS JOIN generate_series(1, 40) AS i
WHERE p.slug = 'vinhomes-royal-island'
  AND NOT EXISTS (SELECT 1 FROM public.cms_project_images image WHERE image.project_id = p.id);

INSERT INTO public.cms_project_images (project_id, image_url, alt, sort_order)
SELECT p.id, format('/project-reference/img/the-fullton/%s.jpg', lpad(i::text, 2, '0')), format('The Fullton – ảnh %s', i), i
FROM public.cms_projects p CROSS JOIN generate_series(1, 50) AS i
WHERE p.slug = 'the-fullton'
  AND NOT EXISTS (SELECT 1 FROM public.cms_project_images image WHERE image.project_id = p.id);
