-- Allow anonymous users for personal use
-- This migration removes the auth.users foreign key constraints
-- and adds RLS policies for the anonymous user

-- ============================================
-- DROP EXISTING FOREIGN KEY CONSTRAINTS
-- ============================================

-- Drop FK constraints on generations table
ALTER TABLE generations DROP CONSTRAINT IF EXISTS generations_user_id_fkey;

-- Drop FK constraints on generation_images table
ALTER TABLE generation_images DROP CONSTRAINT IF EXISTS generation_images_user_id_fkey;

-- Drop FK constraints on elements table
ALTER TABLE elements DROP CONSTRAINT IF EXISTS elements_user_id_fkey;

-- Drop FK constraints on element_images table
ALTER TABLE element_images DROP CONSTRAINT IF EXISTS element_images_user_id_fkey;

-- Drop FK constraints on element_folders table
ALTER TABLE element_folders DROP CONSTRAINT IF EXISTS element_folders_user_id_fkey;

-- ============================================
-- ADD RLS POLICIES FOR ANONYMOUS USER
-- ============================================

-- Anonymous user ID constant
-- 1c78dec1-f169-4b72-81ae-0f0edec96c54

-- Generations: allow anonymous user
DROP POLICY IF EXISTS "Allow anonymous user select generations" ON generations;
CREATE POLICY "Allow anonymous user select generations" ON generations
  FOR SELECT USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user insert generations" ON generations;
CREATE POLICY "Allow anonymous user insert generations" ON generations
  FOR INSERT WITH CHECK (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user update generations" ON generations;
CREATE POLICY "Allow anonymous user update generations" ON generations
  FOR UPDATE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user delete generations" ON generations;
CREATE POLICY "Allow anonymous user delete generations" ON generations
  FOR DELETE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

-- Generation Images: allow anonymous user
DROP POLICY IF EXISTS "Allow anonymous user select generation images" ON generation_images;
CREATE POLICY "Allow anonymous user select generation images" ON generation_images
  FOR SELECT USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user insert generation images" ON generation_images;
CREATE POLICY "Allow anonymous user insert generation images" ON generation_images
  FOR INSERT WITH CHECK (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user update generation images" ON generation_images;
CREATE POLICY "Allow anonymous user update generation images" ON generation_images
  FOR UPDATE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user delete generation images" ON generation_images;
CREATE POLICY "Allow anonymous user delete generation images" ON generation_images
  FOR DELETE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

-- Elements: allow anonymous user
DROP POLICY IF EXISTS "Allow anonymous user select elements" ON elements;
CREATE POLICY "Allow anonymous user select elements" ON elements
  FOR SELECT USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user insert elements" ON elements;
CREATE POLICY "Allow anonymous user insert elements" ON elements
  FOR INSERT WITH CHECK (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user update elements" ON elements;
CREATE POLICY "Allow anonymous user update elements" ON elements
  FOR UPDATE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user delete elements" ON elements;
CREATE POLICY "Allow anonymous user delete elements" ON elements
  FOR DELETE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

-- Element Images: allow anonymous user
DROP POLICY IF EXISTS "Allow anonymous user select element images" ON element_images;
CREATE POLICY "Allow anonymous user select element images" ON element_images
  FOR SELECT USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user insert element images" ON element_images;
CREATE POLICY "Allow anonymous user insert element images" ON element_images
  FOR INSERT WITH CHECK (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user update element images" ON element_images;
CREATE POLICY "Allow anonymous user update element images" ON element_images
  FOR UPDATE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user delete element images" ON element_images;
CREATE POLICY "Allow anonymous user delete element images" ON element_images
  FOR DELETE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

-- Element Folders: allow anonymous user
DROP POLICY IF EXISTS "Allow anonymous user select element folders" ON element_folders;
CREATE POLICY "Allow anonymous user select element folders" ON element_folders
  FOR SELECT USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user insert element folders" ON element_folders;
CREATE POLICY "Allow anonymous user insert element folders" ON element_folders
  FOR INSERT WITH CHECK (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user update element folders" ON element_folders;
CREATE POLICY "Allow anonymous user update element folders" ON element_folders
  FOR UPDATE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

DROP POLICY IF EXISTS "Allow anonymous user delete element folders" ON element_folders;
CREATE POLICY "Allow anonymous user delete element folders" ON element_folders
  FOR DELETE USING (user_id = '1c78dec1-f169-4b72-81ae-0f0edec96c54'::uuid);

-- ============================================
-- STORAGE POLICIES FOR ANONYMOUS USER
-- ============================================

-- These need to be run in the Supabase dashboard or via storage API:
--
-- For bucket 'generations':
--   SELECT: (bucket_id = 'generations') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--   INSERT: (bucket_id = 'generations') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--   UPDATE: (bucket_id = 'generations') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--   DELETE: (bucket_id = 'generations') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--
-- For bucket 'elements':
--   SELECT: (bucket_id = 'elements') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--   INSERT: (bucket_id = 'elements') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--   UPDATE: (bucket_id = 'elements') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
--   DELETE: (bucket_id = 'elements') AND ((storage.foldername(name))[1] = '1c78dec1-f169-4b72-81ae-0f0edec96c54')
