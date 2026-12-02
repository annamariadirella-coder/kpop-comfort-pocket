CREATE POLICY "read favorite photos" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'favorite-photos');
CREATE POLICY "upload favorite photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'favorite-photos');
CREATE POLICY "delete favorite photos" ON storage.objects FOR DELETE TO anon, authenticated USING (bucket_id = 'favorite-photos');