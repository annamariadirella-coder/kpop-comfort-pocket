DROP POLICY IF EXISTS "upload idol photos" ON storage.objects;
DROP POLICY IF EXISTS "delete idol photos" ON storage.objects;
COMMENT ON COLUMN public.photos.path IS 'Image URL from the internet';