// YOUR CODE: this file is the flood-alert logic. Write it yourself. It's the
// part you'll be asked about in interviews. Tests are in tests/alerts.test.ts.

export type AlertLevel = "normal" | "watch" | "alert";

/**
 * Decide the alert level for a gauge given its latest reading and threshold.
 *
 * Suggested rules (change them if you like, but update the tests):
 *   - threshold is null           -> "normal" (gauge has no alerting)
 *   - value >= threshold          -> "alert"
 *   - value >= 80% of threshold   -> "watch"
 *   - otherwise                   -> "normal"
 *
 * Stretch goal: add a "rising fast" rule using the last few readings
 * (e.g. stream height up more than 0.5 m in 30 minutes -> at least "watch").
 */
export function alertLevel(value: number, threshold: number | null): AlertLevel {
  // TODO: implement
  throw new Error("alertLevel not implemented yet");
}
