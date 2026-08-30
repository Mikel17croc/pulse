-- ============================================================
-- PULSE — Live World Snapshot Board
-- Database Schema for Supabase (PostgreSQL)
-- ============================================================

-- 1. Create the earthquakes table
-- The USGS earthquake "id" is used as the primary key so that
-- the backend can UPSERT records (insert new, update existing)
-- without ever creating duplicate rows.
CREATE TABLE IF NOT EXISTS earthquakes (
    id TEXT PRIMARY KEY,
    magnitude NUMERIC,
    place TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    depth_km DOUBLE PRECISION,
    occurred_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    mag_type TEXT,
    tsunami BOOLEAN DEFAULT FALSE,
    usgs_url TEXT,
    weather_temperature NUMERIC,
    weather_wind_speed NUMERIC,
    weather_code INTEGER,
    weather_updated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helpful index for sorting/filtering by magnitude and time
CREATE INDEX IF NOT EXISTS idx_earthquakes_magnitude ON earthquakes (magnitude);
CREATE INDEX IF NOT EXISTS idx_earthquakes_occurred_at ON earthquakes (occurred_at);

-- ============================================================
-- 2. Row Level Security (RLS)
-- ============================================================
-- Enable RLS so that, by default, NO ONE can read/write the table
-- unless a policy explicitly allows it.
ALTER TABLE earthquakes ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 3. Public SELECT policy
-- ============================================================
-- Allow anyone (anonymous / public users using the publishable key)
-- to READ earthquake data. This is safe because the data is public
-- earthquake information and contains nothing sensitive.
CREATE POLICY "Public can view earthquakes"
ON earthquakes
FOR SELECT
TO anon, authenticated
USING (true);

-- NOTE: There is intentionally NO policy allowing INSERT, UPDATE,
-- or DELETE for the "anon" role. All writes to this table happen
-- exclusively through the backend fetch script, which uses the
-- Supabase SERVICE ROLE KEY. The service role key bypasses RLS
-- entirely, so it does not need its own policy — it is a secret
-- key that must only ever exist on the server/backend.
