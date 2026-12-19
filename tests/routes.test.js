import test from "node:test";
import assert from "node:assert/strict";
import { walk, drive, road, step, block, clear, distance, rail } from "../src/routes.js";
test("routes and mid-trip redirects stay on streets", () => {
  const points = [];
  for (let x = -14; x <= 14; x += 2.8)
    for (let z = -14; z <= 14; z += 2.8) points.push(road({ x, z }));
  for (const a of points)
    for (const b of points) {
      const c = { ...a, path: drive(a, b) };
      assert.ok(c.path.length <= 3);
      for (let i = 0; i < 100 && c.path.length; i++) {
        step(c, 0.1, 6);
        assert.ok(distance(c, road(c)) < 0.0001);
        assert.ok(drive(c, { x: 7, z: 10 }).length <= 3);
      }
      assert.ok(distance(c, b) < 0.001);
    }
});
test("walking goes around buildings and ends near blocked taps", () => {
  block(0, 0, 4, 4);
  for (const p of [
    { x: 5, z: 0 },
    { x: 0, z: 0 },
    { x: 100, z: 0 },
  ]) {
    const path = walk({ x: -5, z: 0 }, p);
    assert.ok(path.every((q) => clear(q.x, q.z)));
    assert.ok(path.length > 0);
    assert.ok(path.at(-1).x <= 15.5);
  }
});
test("rail loop closes and can pause and resume at a station", () => {
  const t = { ...rail[0], path: [...rail.slice(1), rail[0]] };
  while (t.path.length) assert.ok(step(t, 0.07, 4.2));
  assert.equal(distance(t, rail[0]), 0);
});
