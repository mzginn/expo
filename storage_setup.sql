-- Create storage bucket for chat images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('chat-images', 'chat-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create policy to allow public read access to images
CREATE POLICY "Public read access for chat images" ON storage.objects
FOR SELECT USING (bucket_id = 'chat-images');

-- Create policy to allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload chat images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'chat-images' 
  AND auth.role() = 'authenticated'
);

-- Create policy to allow users to update their own images
CREATE POLICY "Users can update their own chat images" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'chat-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create policy to allow users to delete their own images
CREATE POLICY "Users can delete their own chat images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'chat-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Alternative: If you want to allow anonymous uploads (less secure but easier for testing)
-- Uncomment the following policy and comment out the authenticated upload policy above

-- CREATE POLICY "Anyone can upload chat images" ON storage.objects
-- FOR INSERT WITH CHECK (bucket_id = 'chat-images');
