-- Simple storage bucket setup for chat images

-- Create storage bucket for chat images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('chat-images', 'chat-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to images
CREATE POLICY "Public read access for chat images" ON storage.objects
FOR SELECT USING (bucket_id = 'chat-images');

-- Allow anyone to upload images (for testing - less secure)
CREATE POLICY "Anyone can upload chat images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'chat-images');

-- Allow anyone to update images (for testing - less secure)
CREATE POLICY "Anyone can update chat images" ON storage.objects
FOR UPDATE USING (bucket_id = 'chat-images');

-- Allow anyone to delete images (for testing - less secure)
CREATE POLICY "Anyone can delete chat images" ON storage.objects
FOR DELETE USING (bucket_id = 'chat-images');
