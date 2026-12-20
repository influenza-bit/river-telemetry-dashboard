-- Gauges: one row per physical sensor site.
CREATE TABLE IF NOT EXISTS gauges (
  id              TEXT PRIMARY KEY,                 -- e.g. the council's sensor ID
  name            TEXT NOT NULL,
  kind            TEXT NOT NULL CHECK (kind IN ('stream_height', 'rainfall')),
  latitude        DOUBLE PRECISION,
  longitude       DOUBLE PRECISION,
  alert_threshold NUMERIC                           -- metres (stream) or mm per 5 min (rain); NULL = no alert
);

-- Readings: one row per gauge per timestamp.
-- The UNIQUE constraint is what makes ingestion safe to re-run (duplicates are ignored).
CREATE TABLE IF NOT EXISTS readings (
  gauge_id     TEXT        NOT NULL REFERENCES gauges(id) ON DELETE CASCADE,
  recorded_at  TIMESTAMPTZ NOT NULL,
  value        NUMERIC     NOT NULL,
  source       TEXT        NOT NULL DEFAULT 'bcc',  -- 'bcc' (council feed) or 'logger' (simulated device)
  received_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (gauge_id, recorded_at)
);

CREATE INDEX IF NOT EXISTS readings_recent_idx ON readings (gauge_id, recorded_at DESC);

-- Rejected readings: keep bad data instead of silently dropping it, so you can show what was caught.
CREATE TABLE IF NOT EXISTS rejected_readings (
  id          BIGSERIAL PRIMARY KEY,
  payload     JSONB       NOT NULL,
  reason      TEXT        NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
