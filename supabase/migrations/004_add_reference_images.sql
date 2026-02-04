-- Add reference_images column to store attached images for recreate functionality
-- Stored as JSONB array of { base64, mimeType, name? } objects

ALTER TABLE generations
ADD COLUMN IF NOT EXISTS reference_images JSONB DEFAULT '[]'::jsonb;

-- Add index for faster queries if needed
CREATE INDEX IF NOT EXISTS idx_generations_has_reference_images
ON generations ((reference_images != '[]'::jsonb));
