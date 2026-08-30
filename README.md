# 🌍 Pulse — Live World Snapshot Board

## Description

Pulse is a public, no-login dashboard that shows "what's happening on
Earth right now." It combines live earthquake data from the **USGS
Earthquake Hazards Program** with real-time weather from **Open-Meteo**
for each earthquake's location, stores the combined data in a
**Supabase PostgreSQL** database, and displays it in a modern,
dark-themed React dashboard with filtering, sorting, and an interactive
map.

There is no user login, signup, or authentication of any kind — this
is intentionally a public monitoring dashboard.

## Features

- 🌎 Live USGS earthquake data (last 24 hours)
- 🌤️ Open-Meteo weather enrichment for every earthquake location
- 🗄️ Supabase PostgreSQL storage
- 🔁 UPSERT logic that prevents duplicate records
- 🎚️ Magnitude filtering (All / 2.0+ / 4.0+ / 5.0+)
- ↕️ Sorting (strongest/weakest first, newest/oldest first)
- 🌡️ Human-readable weather descriptions
- 🗺️ Interactive Leaflet map with color-coded markers
- 📱 Fully responsive, modern dark dashboard design
- 🔓 Public dashboard — no login required

## Technologies

**Frontend:** React, Vite, JavaScript, CSS, Leaflet, React-Leaflet
**Backend:** Node.js, JavaScript, `@supabase/supabase-js`, `dotenv`
**Database:** Supabase (PostgreSQL) with Row Level Security
**External APIs:** USGS Earthquake GeoJSON feed, Open-Meteo

## Architecture

```
USGS API
    ↓
Node.js Fetch Script (backend/fetchData.js)
    ↓
Open-Meteo (weather enrichment)
    ↓
Data Transformation
    ↓
Supabase PostgreSQL (earthquakes table)
    ↓
React (reads via publishable key, SELECT only)
    ↓
Pulse Dashboard
```

The frontend **never** calls USGS or Open-Meteo directly — it only
queries Supabase. All external API calls and all database writes
happen exclusively in the backend fetch script.

## Database

A single table, `earthquakes`, stores one row per USGS earthquake ID.
The ID is the primary key, which is what makes UPSERT-based duplicate
prevention possible. See [`database/schema.sql`](database/schema.sql)
for the full schema, and [`docs/database-design.md`](docs/database-design.md)
for the design rationale.

## Installation

### 1. Clone / download the project

```powershell
cd path\to\where\you\want\the\project
# (place the extracted pulse folder here)
cd pulse
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Paste the contents of `database/schema.sql` and run it. This
   creates the `earthquakes` table, enables Row Level Security, and
   adds the public `SELECT` policy.
4. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **service_role key** (secret — backend only)
   - **anon / publishable key** (safe for the frontend)

## Environment Variables

Copy each `.env.example` file to `.env` and fill in your real values.
**Never commit `.env` files** — they are already excluded via
`.gitignore`.

**`backend/.env`**
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**`frontend/.env`**
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

⚠️ The service role key must **only** ever appear in
`backend/.env`. It has full read/write access and bypasses Row Level
Security. Never put it in the frontend, in code, or in any file you
commit to GitHub.

## Running the Backend

```powershell
cd backend
npm install
copy .env.example .env
# edit .env with your real Supabase URL + service role key
node fetchData.js
```

You should see output like:

```
🌍 Pulse data fetch started...

📡 Fetching USGS earthquake data...
✅ Received 45 earthquakes.

🌤️ Fetching weather information...
✅ Weather data retrieved.

🗄️ Saving records to Supabase...
✅ Records successfully upserted.

🌍 Pulse update complete!
```

## Running the Frontend

```powershell
cd frontend
npm install
copy .env.example .env
# edit .env with your real Supabase URL + publishable key
npm run dev
```

Then open the local URL shown in the terminal (typically
`http://localhost:5173`).

## Testing UPSERT

1. Run `node fetchData.js` once and note how many rows exist in the
   `earthquakes` table (check the **Table Editor** in Supabase, or run
   `select count(*) from earthquakes;` in the SQL editor).
2. Run `node fetchData.js` again immediately.
3. Check the row count again — it should **not** have doubled. The
   same earthquakes get updated in place rather than duplicated,
   because the upsert uses `id` as the conflict key. Only genuinely
   new earthquakes (new IDs) add new rows.

## Future Improvements

- Schedule the backend fetch script to run automatically (e.g. with a
  cron job or Supabase Edge Function) instead of running it manually.
- Add pagination or infinite scroll for very large result sets.
- Add a historical trend chart (earthquakes per hour/day).
- Add more filters, such as filtering by region or by tsunami flag.
- Cache Open-Meteo responses briefly to avoid duplicate weather
  lookups for earthquakes that are geographically close together.
