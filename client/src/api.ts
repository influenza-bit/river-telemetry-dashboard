const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export type Gauge = {
  id: string;
  name: string;
  kind: "stream_height" | "rainfall";
  alert_threshold: string | null; // pg returns NUMERIC as string
  latest_value: string | null;
  latest_at: string | null;
};

export type Point = { recorded_at: string; value: string };

export async function getGauges(): Promise<Gauge[]> {
  const res = await fetch(`${API_URL}/api/gauges`);
  if (!res.ok) throw new Error(`GET /api/gauges failed: ${res.status}`);
  return res.json();
}

export async function getReadings(id: string, hours = 24): Promise<Point[]> {
  const res = await fetch(`${API_URL}/api/gauges/${encodeURIComponent(id)}/readings?hours=${hours}`);
  if (!res.ok) throw new Error(`GET readings failed: ${res.status}`);
  return res.json();
}
