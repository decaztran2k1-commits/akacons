-- Store website media as CDN-served files rather than base64 inside CMS JSON.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('website-assets', 'website-assets', TRUE, 2097152, ARRAY['image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = TRUE, file_size_limit = 2097152, allowed_mime_types = ARRAY['image/webp'];

DROP POLICY IF EXISTS "Public reads website assets" ON storage.objects;
CREATE POLICY "Public reads website assets" ON storage.objects FOR SELECT
USING (bucket_id = 'website-assets');

DROP POLICY IF EXISTS "CMS uploads website assets" ON storage.objects;
CREATE POLICY "CMS uploads website assets" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'website-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));

DROP POLICY IF EXISTS "CMS updates website assets" ON storage.objects;
CREATE POLICY "CMS updates website assets" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'website-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']))
WITH CHECK (bucket_id = 'website-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));

DROP POLICY IF EXISTS "CMS deletes website assets" ON storage.objects;
CREATE POLICY "CMS deletes website assets" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'website-assets' AND public.has_any_role(ARRAY['super_admin','admin','manager','marketing_manager','content_editor']));
