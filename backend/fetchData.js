// ============================================================
// PULSE — Backend Fetch Script
// ============================================================
// This script is the ONLY part of the project that talks to the
// outside world's write path. It:
//   1. Fetches the latest earthquakes from USGS (last 24 hours).
//   2. Looks up current weather for each earthquake's coordinates
//      using Open-Meteo (no API key required).
//   3. Combines the two into a single record.
//   4. UPSERTs each record into Supabase, using the earthquake's
//      unique USGS id as the conflict key so that re-running this
//      script never creates duplicate rows — it only inserts new
//      earthquakes and updates existing ones.
//
// Run it with:
//   node fetchData.js
// ============================================================

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

// ------------------------------------------------------------
// 1. Environment variables & Supabase client
// ------------------------------------------------------------
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    "❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env and fill in your Supabase credentials."
  );
  process.exit(1);
}

// The service role key is used here because this script runs on
// the backend/server only and needs to bypass Row Level Security
// in order to write data. This key must NEVER be used in the frontend.
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const USGS_FEED_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

// ------------------------------------------------------------
// 2. Helper: fetch current weather for a coordinate pair
// ------------------------------------------------------------
async function getWeather(latitude, longitude) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Open-Meteo responded with status ${response.status}`);
    }

    const data = await response.json();
    const current = data.current_weather;

    if (!current) {
      return null;
    }

    return {
      weather_temperature: current.temperature,
      weather_wind_speed: current.windspeed,
      weather_code: current.weathercode,
      weather_updated_at: current.time ? new Date(current.time).toISOString() : null,
    };
  } catch (error) {
    // Weather failures should never stop the whole script —
    // we just save the earthquake without weather data.
    console.warn(
      `⚠️  Could not fetch weather for (${latitude}, ${longitude}): ${error.message}`
    );
    return null;
  }
}

// ------------------------------------------------------------
// 3. Helper: turn a single USGS GeoJSON feature into our row shape
// ------------------------------------------------------------
function mapFeatureToEarthquake(feature) {
  const props = feature.properties || {};
  const coords = (feature.geometry && feature.geometry.coordinates) || [];

  // GeoJSON coordinate order is [longitude, latitude, depth]
  const [longitude, latitude, depth] = coords;

  return {
    id: feature.id,
    magnitude: props.mag,
    place: props.place,
    latitude,
    longitude,
    depth_km: depth,
    occurred_at: props.time ? new Date(props.time).toISOString() : null,
    updated_at: props.updated ? new Date(props.updated).toISOString() : null,
    mag_type: props.magType,
    tsunami: props.tsunami === 1,
    usgs_url: props.url,
  };
}

// ------------------------------------------------------------
// 4. Main workflow
// ------------------------------------------------------------
async function main() {
  console.log("🌍 Pulse data fetch started...\n");

  // Step 1: Fetch earthquakes from USGS
  console.log("📡 Fetching USGS earthquake data...");
  const usgsResponse = await fetch(USGS_FEED_URL);

  if (!usgsResponse.ok) {
    console.error(`❌ USGS request failed with status ${usgsResponse.status}`);
    process.exit(1);
  }

  const geojson = await usgsResponse.json();
  const features = geojson.features || [];
  console.log(`✅ Received ${features.length} earthquakes.\n`);

  if (features.length === 0) {
    console.log("🌍 No earthquakes reported in the last 24 hours. Nothing to save.");
    return;
  }

  // Step 2: Enrich each earthquake with current weather
  console.log("🌤️  Fetching weather information...");

  const enrichedRecords = [];

  for (const feature of features) {
    const earthquake = mapFeatureToEarthquake(feature);

    // Skip malformed records that are missing coordinates or an id
    if (!earthquake.id || earthquake.latitude == null || earthquake.longitude == null) {
      console.warn(`⚠️  Skipping malformed earthquake record: ${feature.id}`);
      continue;
    }

    const weather = await getWeather(earthquake.latitude, earthquake.longitude);

    enrichedRecords.push({
      ...earthquake,
      weather_temperature: weather ? weather.weather_temperature : null,
      weather_wind_speed: weather ? weather.weather_wind_speed : null,
      weather_code: weather ? weather.weather_code : null,
      weather_updated_at: weather ? weather.weather_updated_at : null,
    });
  }

  console.log("✅ Weather data retrieved.\n");

  // Step 3: Upsert everything into Supabase
  console.log("🗄️  Saving records to Supabase...");

  const { data, error } = await supabase
    .from("earthquakes")
    .upsert(enrichedRecords, {
      onConflict: "id",
    })
    .select("id");

  if (error) {
    console.error("❌ Failed to upsert records into Supabase:");
    console.error(error.message);
    process.exit(1);
  }

  console.log(`✅ Records successfully upserted (${data ? data.length : enrichedRecords.length} rows).\n`);
  console.log("🌍 Pulse update complete!");
}

main().catch((error) => {
  console.error("❌ Unexpected error while running Pulse fetch script:");
  console.error(error);
  process.exit(1);
});
