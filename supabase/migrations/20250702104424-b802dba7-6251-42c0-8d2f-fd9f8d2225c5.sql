
-- Create storage bucket for order pictures
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'order-pictures',
  'order-pictures', 
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- Create storage policy for order pictures - allow authenticated users to upload
CREATE POLICY "Authenticated users can upload order pictures" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);

-- Allow authenticated users to view order pictures
CREATE POLICY "Authenticated users can view order pictures" ON storage.objects
FOR SELECT USING (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);

-- Allow users to delete their own uploaded pictures
CREATE POLICY "Users can delete their own order pictures" ON storage.objects
FOR DELETE USING (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);
