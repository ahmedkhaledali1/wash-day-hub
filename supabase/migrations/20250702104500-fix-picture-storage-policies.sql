
-- Update storage policies for better permissions
DROP POLICY IF EXISTS "Authenticated users can upload order pictures" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can view order pictures" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own order pictures" ON storage.objects;

-- Create more permissive policies for order pictures
CREATE POLICY "Company users can upload order pictures" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Company users can view order pictures" ON storage.objects
FOR SELECT USING (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Company users can delete order pictures" ON storage.objects
FOR DELETE USING (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Company users can update order pictures" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'order-pictures' AND 
  auth.role() = 'authenticated'
);
