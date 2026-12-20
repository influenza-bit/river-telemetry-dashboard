# River Telemetry Dashboard

A full-stack environmental monitoring app that ingests live rainfall and stream-height readings from Brisbane City Council's telemetry gauges, validates data posted by field data loggers, and flags readings approaching flood thresholds.

**Live demo:** _Coming Soon_ · **Stack:** React, TypeScript, Node.js, Express, PostgreSQL, Vitest, GitHub Actions

<!-- TODO: screenshot of the dashboard here -->

## Why I built it

 I built this project to explore how real-world environmental data can be collected, validated and presented to support better flood monitoring. Working with telemetry data introduced me to the challenges of handling unreliable sensor readings, duplicate submissions and inconsistent timestamps. I wanted to build a full-stack application that goes beyond displaying data, incorporating backend validation, persistent storage and threshold-based alerts.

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

- Deploy the application to AWS using RDS and Lambda for scheduled ingestion.
- Integrate MQTT for real-time communication with field data loggers.
- Implement automated email/SMS alerts for gauges approaching flood thresholds.
- Introduce rate-of-rise detection to identify rapidly increasing water levels.

## Data attribution

Telemetry data © Brisbane City Council, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
