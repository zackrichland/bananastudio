-- Banana Studio Initial Schema
-- Run this in Supabase SQL Editor

-- ============================================
-- TABLES
-- ============================================

-- 1. Profiles (auto-created on signup via trigger)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Element Folders
CREATE TABLE IF NOT EXISTS element_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Elements (reusable image buckets)
CREATE TABLE IF NOT EXISTS elements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES element_folders(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name) -- Element names must be unique per user for @ lookup
);

-- 4. Element Images
CREATE TABLE IF NOT EXISTS element_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  element_id UUID NOT NULL REFERENCES elements(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Generations
CREATE TABLE IF NOT EXISTS generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt_text TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL DEFAULT '16:9',
  preset_key TEXT, -- nullable, stores preset identifier
  status TEXT NOT NULL DEFAULT 'generating', -- 'generating' | 'completed' | 'failed'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Generation Images (the output)
CREATE TABLE IF NOT EXISTS generation_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generation_id UUID NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Generation Elements (join table: which elements were used)
CREATE TABLE IF NOT EXISTS generation_elements (
  generation_id UUID NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  element_id UUID NOT NULL REFERENCES elements(id) ON DELETE CASCADE,
  PRIMARY KEY (generation_id, element_id)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generations_status ON generations(status);
CREATE INDEX IF NOT EXISTS idx_elements_user_id ON elements(user_id);
CREATE INDEX IF NOT EXISTS idx_elements_name ON elements(name);
CREATE INDEX IF NOT EXISTS idx_element_images_element_id ON element_images(element_id);
CREATE INDEX IF NOT EXISTS idx_element_folders_user_id ON element_folders(user_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE element_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE element_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE generation_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE generation_elements ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only access their own
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Element Folders: users can only CRUD their own
CREATE POLICY "Users can select own folders" ON element_folders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own folders" ON element_folders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own folders" ON element_folders
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own folders" ON element_folders
  FOR DELETE USING (auth.uid() = user_id);

-- Elements: users can only CRUD their own
CREATE POLICY "Users can select own elements" ON elements
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own elements" ON elements
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own elements" ON elements
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own elements" ON elements
  FOR DELETE USING (auth.uid() = user_id);

-- Element Images: users can only CRUD their own
CREATE POLICY "Users can select own element images" ON element_images
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own element images" ON element_images
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own element images" ON element_images
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own element images" ON element_images
  FOR DELETE USING (auth.uid() = user_id);

-- Generations: users can only CRUD their own
CREATE POLICY "Users can select own generations" ON generations
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own generations" ON generations
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own generations" ON generations
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own generations" ON generations
  FOR DELETE USING (auth.uid() = user_id);

-- Generation Images: users can only CRUD their own
CREATE POLICY "Users can select own generation images" ON generation_images
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own generation images" ON generation_images
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own generation images" ON generation_images
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own generation images" ON generation_images
  FOR DELETE USING (auth.uid() = user_id);

-- Generation Elements: users can only access joins for their own generations
CREATE POLICY "Users can select own generation elements" ON generation_elements
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM generations WHERE id = generation_id AND user_id = auth.uid())
  );
CREATE POLICY "Users can insert own generation elements" ON generation_elements
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM generations WHERE id = generation_id AND user_id = auth.uid())
  );
CREATE POLICY "Users can delete own generation elements" ON generation_elements
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM generations WHERE id = generation_id AND user_id = auth.uid())
  );

-- ============================================
-- TRIGGER: Auto-create profile on signup
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists (for idempotency)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- STORAGE BUCKETS (run separately in dashboard or via API)
-- ============================================

-- Create buckets: generations, elements
-- These should be created in Supabase dashboard under Storage

-- Storage policies (to be configured in dashboard):
--
-- Bucket: generations
--   - SELECT: (bucket_id = 'generations') AND (auth.uid()::text = (storage.foldername(name))[1])
--   - INSERT: (bucket_id = 'generations') AND (auth.uid()::text = (storage.foldername(name))[1])
--   - DELETE: (bucket_id = 'generations') AND (auth.uid()::text = (storage.foldername(name))[1])
--
-- Bucket: elements
--   - SELECT: (bucket_id = 'elements') AND (auth.uid()::text = (storage.foldername(name))[1])
--   - INSERT: (bucket_id = 'elements') AND (auth.uid()::text = (storage.foldername(name))[1])
--   - DELETE: (bucket_id = 'elements') AND (auth.uid()::text = (storage.foldername(name))[1])
--
-- File path convention: {user_id}/{uuid}.{ext}
