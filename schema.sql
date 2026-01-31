-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create pets table
CREATE TABLE IF NOT EXISTS pets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'DOG', 'CAT', 'OTHER'
  breed TEXT,
  age TEXT,
  gender TEXT,
  weight TEXT,
  color TEXT,
  energy TEXT,
  tags TEXT[],
  description TEXT,
  image_url TEXT,
  thumbnails TEXT[],
  location TEXT,
  shelter TEXT,
  health_records TEXT[],
  requirements TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  pet_id UUID REFERENCES pets(id),
  status TEXT DEFAULT '审核中', -- '审核中', '面试中', '家访中', '已完成', '待处理'
  step INTEGER DEFAULT 1,
  
  -- Form data from AdoptionFormPage
  home_type TEXT,
  has_fence BOOLEAN,
  has_balcony BOOLEAN,
  adults INTEGER,
  children INTEGER,
  has_experience TEXT,
  challenges TEXT[],
  daily_exercise FLOAT,
  home_alone_plan TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insert some sample data (Mock Data from constants.ts)
INSERT INTO pets (name, type, breed, age, gender, weight, color, energy, tags, description, image_url, thumbnails, location, shelter, health_records, requirements)
VALUES 
(
  'Buddy', 
  'DOG', 
  'Golden Retriever', 
  '2岁', 
  '公', 
  '28kg', 
  '金色', 
  '充沛', 
  ARRAY['友善', '聪明', '适合新手'], 
  'Buddy 是一只性格超级好的金毛，非常喜欢和人互动。', 
  'https://images.unsplash.com/photo-1552053831-71594a27632d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80', 
  ARRAY['https://images.unsplash.com/photo-1552053831-71594a27632d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'], 
  '上海', 
  '阳光流浪动物救助站', 
  ARRAY['已绝育', '疫苗齐全', '定期驱虫'], 
  ARRAY['需要每天遛弯', '最好有陪伴时间']
),
(
  'Luna', 
  'CAT', 
  'British Shorthair', 
  '1岁', 
  '母', 
  '4kg', 
  '蓝灰色', 
  '慵懒', 
  ARRAY['安静', '粘人', '室内猫'], 
  'Luna 是一只优雅的英短，喜欢在窗边晒太阳。', 
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80', 
  ARRAY['https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'], 
  '北京', 
  '爱猫之家', 
  ARRAY['已绝育', '疫苗齐全'], 
  ARRAY['封窗', '科学喂养']
);
