// Pulls the latest readings from Brisbane City Council's open telemetry feed
// (rainfall + stream height, 5-minute readings, rolling 72 hours, CC BY 4.0)
// and upserts them into Postgres. Safe to run repeatedly.
//
// YOUR CODE: the `normalise` function. Step 1 is to look at the real data:
//   open https://data.brisbane.qld.gov.au/explore/dataset/telemetry-sensors-rainfall-and-stream-heights
//   -> "API" tab, run a query, and see what the records look like.
// The URL below follows the portal's usual API pattern; confirm it on that tab.

import { pool } from "../src/db.js";

const FEED_URL =
  "https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/" +
  "telemetry-sensors-rainfall-and-stream-heights/records?limit=100";

type GaugeRow = {
  id: string;
  name: string;
  kind: "stream_height" | "rainfall";
  latitude: number | null;
  longitude: number | null;
};
type ReadingRow = { gaugeId: string; recordedAt: string; value: number };

/**
 * TODO: turn one raw API record into gauge + reading rows.
 * The data might be "long" (one row per sensor per time) or "wide"
 * (one column per sensor). Check, then write this to match.
 * Return null for records you can't use, and count them in the log.
 */
function normalise(record: Record<string, unknown>): {
  gauges: GaugeRow[];
  readings: ReadingRow[];
} | null {
  void record;
  throw new Error("normalise() not implemented yet; inspect the feed first");
}

async function main() {
  // TODO: the API pages results (limit/offset). Loop until you have all records.
  const res = await fetch(FEED_URL);
  if (!res.ok) throw new Error(`Feed returned ${res.status}`);
  const body = (await res.json()) as { results: Record<string, unknown>[] };

  let stored = 0;
  let skipped = 0;
  for (const record of body.results) {
    const rows = normalise(record);
    if (!rows) {
      skipped++;
      continue;
    }
    for (const g of rows.gauges) {
      await pool.query(
        `INSERT INTO gauges (id, name, kind, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name`,
        [g.id, g.name, g.kind, g.latitude, g.longitude],
      );
    }
    for (const r of rows.readings) {
      const result = await pool.query(
        `INSERT INTO readings (gauge_id, recorded_at, value, source)
         VALUES ($1, $2, $3, 'bcc') ON CONFLICT DO NOTHING`,
        [r.gaugeId, r.recordedAt, r.value],
      );
      stored += result.rowCount ?? 0;
    }
  }
  console.log(`Ingest done: ${stored} new readings, ${skipped} records skipped.`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
