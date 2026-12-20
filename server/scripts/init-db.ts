import { readFileSync } from "node:fs";
import { pool } from "../src/db.js";

const sql = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
await pool.query(sql);

// A demo gauge for the simulated logger, so it works before ingestion is done.
await pool.query(`
  INSERT INTO gauges (id, name, kind, latitude, longitude, alert_threshold)
  VALUES ('SIM-001', 'Simulated Creek Logger', 'stream_height', -27.47, 153.02, 3.0)
  ON CONFLICT (id) DO NOTHING`);

console.log("Database ready.");
await pool.end();
