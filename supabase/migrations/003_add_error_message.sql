-- Add error_message column to generations table for debugging failed generations
ALTER TABLE generations ADD COLUMN IF NOT EXISTS error_message TEXT;
