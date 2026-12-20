import { describe, it, expect } from "vitest";
import { alertLevel } from "../src/alerts.js";

// These start as `it.todo`. Change each to `it(...)` as you implement alertLevel().
// Add your own edge cases too (exactly at threshold, exactly at 80%, zero threshold...).
describe("alertLevel", () => {
  it.todo("returns 'normal' when the gauge has no threshold");
  it.todo("returns 'alert' at or above the threshold");
  it.todo("returns 'watch' at or above 80% of the threshold");
  it.todo("returns 'normal' below 80% of the threshold");

  // Example of a finished test, to copy once alertLevel works:
  // it("returns 'alert' at or above the threshold", () => {
  //   expect(alertLevel(3.0, 3.0)).toBe("alert");
  //   expect(alertLevel(3.4, 3.0)).toBe("alert");
  // });
  void alertLevel;
  void expect;
});
