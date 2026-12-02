DROP POLICY IF EXISTS "anyone reads photos" ON public.photos;
DROP POLICY IF EXISTS "anyone adds photos" ON public.photos;
DROP POLICY IF EXISTS "anyone removes photos" ON public.photos;
REVOKE SELECT, INSERT, DELETE ON public.photos FROM anon, authenticated;
DROP POLICY IF EXISTS "upload favorite photos" ON storage.objects;