-- Add location field to users table for workers
-- This allows workers to have a location/address for distance calculation

-- Add location column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS location TEXT;

-- Add index for location searches
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location) WHERE location IS NOT NULL;

-- Update existing workers with sample locations (optional - for testing)
-- You can remove this if you don't want to set default locations
-- UPDATE users 
-- SET location = 'Sample Location' 
-- WHERE role = 'worker' AND location IS NULL;

