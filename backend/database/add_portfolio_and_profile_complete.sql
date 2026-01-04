-- Add portfolio_link and profile_complete fields to users table
-- This allows workers to have a portfolio link and track profile completion

-- Add portfolio_link column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS portfolio_link TEXT;

-- Add profile_complete column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS profile_complete BOOLEAN DEFAULT FALSE;

-- Update existing workers to have profile_complete = false if they don't have experience or skills
-- This ensures existing workers need to complete their profile
UPDATE users 
SET profile_complete = FALSE 
WHERE role = 'worker' AND (experience IS NULL OR experience = '');

