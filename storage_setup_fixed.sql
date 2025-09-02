-- Create storage bucket for chat images (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('chat-images', 'chat-images', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist, then recreate them
DROP POLICY IF EXISTS "Public read access for chat images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload chat images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update chat images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete chat images" ON storage.objects;

-- Create new policies
CREATE POLICY "Public read access for chat images" ON storage.objects
FOR SELECT USING (bucket_id = 'chat-images');

CREATE POLICY "Anyone can upload chat images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'chat-images');

CREATE POLICY "Anyone can update chat images" ON storage.objects
FOR UPDATE USING (bucket_id = 'chat-images');

CREATE POLICY "Anyone can delete chat images" ON storage.objects
FOR DELETE USING (bucket_id = 'chat-images');
