import express from "express";
import cors from "cors";
import type { Pool } from "pg";
import { validateReading, type GaugeKind } from "./validation.js";

export function createApp(pool: Pool) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  // All gauges with their most recent reading.
  app.get("/api/gauges", async (_req, res) => {
    const { rows } = await pool.query(`
      SELECT g.*, r.value AS latest_value, r.recorded_at AS latest_at
      FROM gauges g
      LEFT JOIN LATERAL (
        SELECT value, recorded_at FROM readings
        WHERE gauge_id = g.id ORDER BY recorded_at DESC LIMIT 1
      ) r ON true
      ORDER BY g.name`);
    res.json(rows);
  });

  // Time series for one gauge, default last 24 hours.
  app.get("/api/gauges/:id/readings", async (req, res) => {
    const hours = Math.min(Number(req.query.hours) || 24, 72);
    const { rows } = await pool.query(
      `SELECT recorded_at, value FROM readings
       WHERE gauge_id = $1 AND recorded_at > now() - make_interval(hours => $2)
       ORDER BY recorded_at`,
      [req.params.id, hours],
    );
    res.json(rows);
  });

  // Endpoint a data logger posts to. Validates, stores, and records rejects.
  app.post("/api/readings", async (req, res) => {
    const gaugeId = req.body?.gaugeId;
    const gauge = gaugeId
      ? (await pool.query<{ kind: GaugeKind }>("SELECT kind FROM gauges WHERE id = $1", [gaugeId]))
          .rows[0]
      : undefined;

    const result = gauge
      ? validateReading(req.body, gauge.kind)
      : ({ ok: false, reason: `unknown gauge '${gaugeId ?? ""}'` } as const);

    if (!result.ok) {
      await pool.query("INSERT INTO rejected_readings (payload, reason) VALUES ($1, $2)", [
        req.body ?? {},
        result.reason,
      ]);
      return res.status(422).json({ error: result.reason });
    }

    const { reading } = result;
    const insert = await pool.query(
      `INSERT INTO readings (gauge_id, recorded_at, value, source)
       VALUES ($1, $2, $3, 'logger')
       ON CONFLICT (gauge_id, recorded_at) DO NOTHING`,
      [reading.gaugeId, reading.recordedAt, reading.value],
    );
    // 201 = stored, 200 = duplicate we already had (safe for loggers to retry).
    res.status(insert.rowCount ? 201 : 200).json({ stored: Boolean(insert.rowCount) });
  });

  return app;
}
