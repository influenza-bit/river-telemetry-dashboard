// Starter dashboard: lists gauges and charts the selected one.
// YOUR CODE (see TODOs): alert badges, auto-refresh, loading/error states, styling.
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { getGauges, getReadings, type Gauge, type Point } from "./api";

export default function App() {
  const [gauges, setGauges] = useState<Gauge[]>([]);
  const [selected, setSelected] = useState<Gauge | null>(null);
  const [points, setPoints] = useState<Point[]>([]);

  // TODO: refresh every 60 seconds so the dashboard stays live.
  useEffect(() => {
    getGauges().then(setGauges).catch(console.error);
  }, []);

  useEffect(() => {
    if (selected) getReadings(selected.id).then(setPoints).catch(console.error);
  }, [selected]);

  const data = points.map((p) => ({
    time: new Date(p.recorded_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    value: Number(p.value),
  }));
  const threshold = selected?.alert_threshold ? Number(selected.alert_threshold) : null;

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 1000, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>River Telemetry Dashboard</h1>
      <p>Live rainfall and stream-height readings. Data: Brisbane City Council (CC BY 4.0).</p>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1.5rem" }}>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {gauges.map((g) => (
            <li key={g.id}>
              <button
                onClick={() => setSelected(g)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "0.5rem",
                  marginBottom: 4,
                  fontWeight: selected?.id === g.id ? 700 : 400,
                }}
              >
                {g.name}
                <br />
                <small>
                  {g.latest_value ?? "-"} {g.kind === "stream_height" ? "m" : "mm"}
                  {/* TODO: show an alert badge using alertLevel logic (normal / watch / alert) */}
                </small>
              </button>
            </li>
          ))}
        </ul>

        <section>
          {selected ? (
            <>
              <h2>{selected.name}</h2>
              <ResponsiveContainer width="100%" height={360}>
                <LineChart data={data}>
                  <XAxis dataKey="time" minTickGap={40} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" dot={false} strokeWidth={2} />
                  {threshold !== null && (
                    <ReferenceLine y={threshold} strokeDasharray="4 4" label="Alert threshold" />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </>
          ) : (
            <p>Select a gauge.</p>
          )}
        </section>
      </div>
    </main>
  );
}
