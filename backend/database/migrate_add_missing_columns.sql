-- Migration: Add missing columns to users table
-- Run this script in your Supabase SQL editor if you're getting "column does not exist" errors

-- Add location column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS location TEXT;

-- Add portfolio_link column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS portfolio_link TEXT;

-- Add profile_complete column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS profile_complete BOOLEAN DEFAULT FALSE;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location) WHERE location IS NOT NULL;

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('location', 'portfolio_link', 'profile_complete');


