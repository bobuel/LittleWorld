import test from "node:test";
import assert from "node:assert/strict";
import { moonPhase } from "../v2/moon.js";

// UTC instants from https://aa.usno.navy.mil/api/moon/phases/year?year=2026
test("Moon lighting and direction follow a complete lunar cycle", () => {
  for (const [when, expected, waxing] of [
    ["2026-12-09T00:52Z", 0],
    ["2026-12-17T05:42Z", 0.5, true],
    ["2026-12-24T01:28Z", 1],
    ["2026-12-30T18:59Z", 0.5, false],
  ]) {
    const phase = moonPhase(Date.parse(when));
    assert.ok(Math.abs(phase.fraction - expected) < 0.006, when);
    if (waxing !== undefined) assert.equal(phase.waxing, waxing);
  }
});
// USNO Fraction of the Moon Illuminated, 2026, noon UT. Rounded to 1%.
test("Crescents and gibbous moons match daily illumination on both sides", () => {
  for (const [date, expected, waxing] of [
    ["2026-12-01", 0.47, false],
    ["2026-12-17", 0.53, true],
    ["2026-12-18", 0.63, true],
    ["2026-12-28", 0.74, false],
    ["2026-12-30", 0.53, false],
    ["2026-01-17", 0.02, false],
    ["2026-04-18", 0.02, true],
  ]) {
    const result = moonPhase(Date.parse(date + "T12:00Z"));
    assert.ok(Math.abs(result.fraction - expected) < 0.006, date);
    assert.equal(result.waxing, waxing, date);
  }
});
