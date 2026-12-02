CREATE TABLE public.photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL,
  caption text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.photos TO anon, authenticated;
GRANT ALL ON public.photos TO service_role;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone reads photos" ON public.photos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "anyone adds photos" ON public.photos FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anyone removes photos" ON public.photos FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "upload idol photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'idol-photos');
CREATE POLICY "delete idol photos" ON storage.objects FOR DELETE TO anon, authenticated USING (bucket_id = 'idol-photos');