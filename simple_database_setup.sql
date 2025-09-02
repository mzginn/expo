-- Simple database setup for your chat app

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

-- Create messages table  
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  room_id TEXT NOT NULL,
  author_id TEXT NOT NULL,
  text TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert initial data
INSERT INTO rooms (id, name) VALUES 
  ('general', 'General Chat'),
  ('random', 'Random'),
  ('tech', 'Tech Talk')
ON CONFLICT (id) DO NOTHING;

-- Insert sample messages
INSERT INTO messages (room_id, author_id, text) VALUES 
  ('general', 'system', 'Welcome to the General Chat!'),
  ('general', 'system', 'Start chatting with your friends!'),
  ('random', 'system', 'This is the Random channel - anything goes!'),
  ('tech', 'system', 'Discuss technology, programming, and more!');
