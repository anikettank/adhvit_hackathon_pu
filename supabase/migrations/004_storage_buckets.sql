-- FoodBridge Supabase Storage Buckets & Policies (Phase 14)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('profile-images', 'profile-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('food-images', 'food-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('organisation-documents', 'organisation-documents', FALSE, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png']),
  ('verification-documents', 'verification-documents', FALSE, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

-- Public read for profile-images and food-images
CREATE POLICY "Public read food and profile images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('profile-images', 'food-images'));

-- Authenticated users upload to their own folder (uid/*)
CREATE POLICY "Users upload own images" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND bucket_id IN ('profile-images', 'food-images')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Private document access: only uploader or admin
CREATE POLICY "Private doc upload by owner" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND bucket_id IN ('organisation-documents', 'verification-documents')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Private doc read by owner or admin" ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('organisation-documents', 'verification-documents')
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );
