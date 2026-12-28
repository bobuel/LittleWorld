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
