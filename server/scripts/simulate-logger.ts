// Pretends to be a field data logger: posts a stream-height reading every few
// seconds, and deliberately mixes in the faults real loggers produce, so you can
// watch the API accept good data and reject bad data.
//
// Usage: npm run simulate            (talks to http://localhost:3001)
//        API_URL=https://... npm run simulate

const API_URL = process.env.API_URL ?? "http://localhost:3001";
const GAUGE_ID = "SIM-001";
const INTERVAL_MS = 3000;

let level = 1.2; // metres
let last: Record<string, unknown> | null = null;

function nextPayload(): { label: string; body: Record<string, unknown> } {
  // Random walk with a slow rise, like a creek after rain.
  level = Math.max(0, level + (Math.random() - 0.4) * 0.15);
  const good = {
    gaugeId: GAUGE_ID,
    recordedAt: new Date().toISOString(),
    value: Number(level.toFixed(3)),
  };

  const roll = Math.random();
  if (roll < 0.06) return { label: "fault: missing value", body: { ...good, value: undefined } };
  if (roll < 0.12) return { label: "fault: spike (bad sensor)", body: { ...good, value: 999 } };
  if (roll < 0.18 && last) return { label: "retry: duplicate", body: last };
  if (roll < 0.22)
    return {
      label: "fault: clock in future",
      body: { ...good, recordedAt: new Date(Date.now() + 3_600_000).toISOString() },
    };
  if (roll < 0.25) return { label: "fault: unknown gauge", body: { ...good, gaugeId: "NOPE-999" } };
  return { label: "ok", body: good };
}

async function tick() {
  const { label, body } = nextPayload();
  try {
    const res = await fetch(`${API_URL}/api/readings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    console.log(`${res.status}  ${label.padEnd(26)} ${text}`);
    if (label === "ok") last = body;
  } catch (err) {
    console.log(`network error (${(err as Error).message}). A real logger would buffer and retry.`);
  }
}

console.log(`Simulating ${GAUGE_ID} -> ${API_URL}  (Ctrl+C to stop)`);
setInterval(tick, INTERVAL_MS);
