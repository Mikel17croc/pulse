// ============================================================
// Supabase client for the FRONTEND ONLY.
//
// This client uses the public/publishable key, which can only
// SELECT data from the "earthquakes" table (see database/schema.sql
// for the Row Level Security policy). It can never insert, update,
// or delete records — all writes happen in the backend fetch script.
// ============================================================
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy frontend/.env.example to frontend/.env and fill in your Supabase project details."
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
