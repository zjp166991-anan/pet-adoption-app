CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insert some sample messages
INSERT INTO messages (sender_id, receiver_id, content, created_at, read)
VALUES 
('admin', 'user', '您好，您的领养申请（Buddy）已收到，我们将尽快审核。', NOW() - INTERVAL '1 day', TRUE),
('admin', 'user', '请问您方便本周六进行视频面试吗？', NOW() - INTERVAL '2 hours', FALSE);
