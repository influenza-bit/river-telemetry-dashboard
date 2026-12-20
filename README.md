# River Telemetry Dashboard

A full-stack environmental monitoring app that ingests live rainfall and stream-height readings from Brisbane City Council's telemetry gauges, validates data posted by field data loggers, and flags readings approaching flood thresholds.

**Live demo:** _TODO_ · **Stack:** React, TypeScript, Node.js, Express, PostgreSQL, Vitest, GitHub Actions

<!-- TODO: screenshot of the dashboard here -->

## Why I built it

<!-- TODO: 2-3 sentences in your own words. Why monitoring and flood-warning data interests you, and what you wanted to learn. -->

## Architecture

```
 BCC open data API ──(ingest script, scheduled)──┐
                                                  ▼
 Field data logger ──POST /api/readings──► Express API ──► PostgreSQL
   (simulated)          validate → store            │      readings / gauges /
                        or reject (422)             │      rejected_readings
                                                    ▼
                                         React dashboard (charts + alerts)
```

## Data quality

Real sensor data is messy. Every reading posted to the API is checked before it's stored:

| Problem | How it's handled |
|---|---|
| Missing or non-numeric value | Rejected (422), logged in `rejected_readings` |
| Value outside physical range (sensor spike) | Rejected, logged |
| Timestamp in the future (logger clock wrong) | Rejected; 5 min drift tolerated |
| Duplicate (logger retried a send) | Accepted once; repeat returns 200 and is not stored again |
| Unknown gauge ID | Rejected, logged |

## Run it locally

Requires Node 22 and Docker.

```bash
docker compose up -d                 # Postgres on :5432
cd server
cp .env.example .env
npm install
npm run db:init                      # create tables + a simulated gauge
npm run dev                          # API on http://localhost:3001

# in a second terminal
npm run simulate                     # fake data logger posting readings

# in a third terminal
cd client && npm install && npm run dev
```

Run tests: `cd server && npm test`

## What I'd do next

<!-- TODO: e.g. deploy on AWS (RDS + Lambda for scheduled ingestion), receive logger data over MQTT, email/SMS alerts, rate-of-rise alerts. -->

## Data attribution

Telemetry data © Brisbane City Council, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
