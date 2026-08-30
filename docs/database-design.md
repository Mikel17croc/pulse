# Database Design — Pulse

## The `earthquakes` table

I designed the earthquakes table around the information that the Pulse
dashboard actually needs rather than storing every field returned by
the external APIs. The USGS earthquake ID is used as the primary key
because it uniquely identifies each earthquake and allows the
application to use UPSERT to prevent duplicate records. I stored the
magnitude, location, latitude, longitude, depth and timestamps because
these are important for displaying and filtering earthquake
information. I also included weather fields such as temperature, wind
speed and weather code because Open-Meteo is used to enrich each
earthquake with current weather information at its coordinates. This
design keeps the database simple and focused while still storing
enough information for the dashboard, filtering, sorting and map
functionality.

## Column reference

| Column                 | Type          | Purpose                                              |
|-------------------------|---------------|-------------------------------------------------------|
| `id`                    | TEXT (PK)     | USGS unique earthquake ID — used as the UPSERT key    |
| `magnitude`              | NUMERIC       | Earthquake magnitude, used for filtering/sorting      |
| `place`                  | TEXT          | Human-readable location description                   |
| `latitude` / `longitude` | DOUBLE PRECISION | Coordinates, used for the map and weather lookup    |
| `depth_km`               | DOUBLE PRECISION | Depth of the earthquake in kilometers                |
| `occurred_at`            | TIMESTAMPTZ   | When the earthquake occurred                          |
| `updated_at`             | TIMESTAMPTZ   | Last time USGS updated this record                    |
| `mag_type`               | TEXT          | Magnitude scale used (e.g. "md", "mb")                |
| `tsunami`                | BOOLEAN       | Whether a tsunami warning was associated               |
| `usgs_url`               | TEXT          | Link to the full USGS event page                      |
| `weather_temperature`    | NUMERIC       | Current temperature (°C) at the epicenter              |
| `weather_wind_speed`     | NUMERIC       | Current wind speed (km/h) at the epicenter             |
| `weather_code`           | INTEGER       | Open-Meteo weather code, translated in the UI          |
| `weather_updated_at`     | TIMESTAMPTZ   | Timestamp of the weather observation                   |
| `created_at`             | TIMESTAMPTZ   | When the row was first inserted into Supabase          |

## Row Level Security

Row Level Security is enabled on the table. A single policy allows
anyone (the `anon` role, used by the publishable frontend key) to run
`SELECT` queries. There is no policy allowing `INSERT`, `UPDATE`, or
`DELETE` for that role — all writes are performed exclusively by the
backend script using the Supabase **service role key**, which bypasses
RLS entirely and never touches the browser.

## Why UPSERT

The USGS feed returns the same earthquakes repeatedly as it updates
throughout the day (magnitudes get revised, tsunami flags change,
etc.). Using `id` as the primary key and performing an UPSERT with
`onConflict: 'id'` means running the fetch script again does not create
duplicate rows — it simply updates the existing row for that
earthquake, or inserts a new row if the earthquake hasn't been seen
before.
