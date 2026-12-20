import { z } from "zod";

// Physical limits. Anything outside these is a faulty sensor or a bad transmission, not real data.
export const LIMITS = {
  stream_height: { min: -5, max: 30 }, // metres
  rainfall: { min: 0, max: 200 }, // mm per 5-minute interval
} as const;

export const readingSchema = z.object({
  gaugeId: z.string().min(1, "gaugeId is required"),
  recordedAt: z
    .string()
    .datetime({ offset: true, message: "recordedAt must be an ISO-8601 timestamp" }),
  value: z.number({ invalid_type_error: "value must be a number" }).finite(),
});

export type Reading = z.infer<typeof readingSchema>;
export type GaugeKind = keyof typeof LIMITS;

export type ValidationResult =
  | { ok: true; reading: Reading }
  | { ok: false; reason: string };

/**
 * Checks one incoming reading against the payload shape, the physical range
 * for that kind of gauge, and the clock (no readings from the future).
 */
export function validateReading(
  payload: unknown,
  kind: GaugeKind,
  now: Date = new Date(),
): ValidationResult {
  const parsed = readingSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, reason: parsed.error.issues.map((i) => i.message).join("; ") };
  }

  const reading = parsed.data;
  const { min, max } = LIMITS[kind];
  if (reading.value < min || reading.value > max) {
    return { ok: false, reason: `value ${reading.value} outside ${kind} range [${min}, ${max}]` };
  }

  // Allow 5 minutes of clock drift between the logger and the server.
  if (new Date(reading.recordedAt).getTime() > now.getTime() + 5 * 60 * 1000) {
    return { ok: false, reason: "recordedAt is in the future" };
  }

  return { ok: true, reading };
}
