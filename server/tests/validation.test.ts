import { describe, it, expect } from "vitest";
import { validateReading } from "../src/validation.js";

const now = new Date("2026-12-20T10:00:00Z");
const good = { gaugeId: "G1", recordedAt: "2026-12-20T09:55:00Z", value: 1.5 };

describe("validateReading", () => {
  it("accepts a normal stream-height reading", () => {
    expect(validateReading(good, "stream_height", now)).toEqual({ ok: true, reading: good });
  });

  it("rejects a missing value", () => {
    const r = validateReading({ ...good, value: undefined }, "stream_height", now);
    expect(r.ok).toBe(false);
  });

  it("rejects a non-numeric value", () => {
    expect(validateReading({ ...good, value: "1.5" }, "stream_height", now).ok).toBe(false);
  });

  it("rejects a sensor spike outside the physical range", () => {
    const r = validateReading({ ...good, value: 999 }, "stream_height", now);
    expect(r).toMatchObject({ ok: false, reason: expect.stringContaining("outside") });
  });

  it("rejects negative rainfall", () => {
    expect(validateReading({ ...good, value: -1 }, "rainfall", now).ok).toBe(false);
  });

  it("rejects a malformed timestamp", () => {
    expect(validateReading({ ...good, recordedAt: "yesterday" }, "stream_height", now).ok).toBe(
      false,
    );
  });

  it("rejects readings from the future but tolerates small clock drift", () => {
    const drift = { ...good, recordedAt: "2026-12-20T10:03:00Z" };
    const future = { ...good, recordedAt: "2026-12-20T11:00:00Z" };
    expect(validateReading(drift, "stream_height", now).ok).toBe(true);
    expect(validateReading(future, "stream_height", now).ok).toBe(false);
  });
});
