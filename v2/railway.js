import {
  group,
  box,
  ball,
  cyl,
  bake,
  white,
  red,
  sun,
  blue,
  ink,
  glass,
  aqua,
} from "../src/toys.js";
import { wood } from "./kit.js";

// Each piece uses distance along the rail. Coach couplings and wheels follow the same curve.
const R = 2.45,
  X = 7.28,
  N = -11.85,
  S = 11.85,
  short = X - R,
  long = S - N - 2 * R,
  arc = (R * Math.PI) / 2;
const pieces = [short, arc, long, arc, 2 * short, arc, long, arc, short];
export const length = pieces.reduce((n, k) => n + k, 0);
export const stations = [
  { id: "trains", symbol: "🚂", name: "Trains", at: 0 },
  { id: "fire", symbol: "🚒", name: "Firehouse", at: short + arc + 6.5 },
  { id: "emergency", symbol: "ambulance", name: "Emergency", at: short + arc + 11.92 },
  { id: "shop", symbol: "market", name: "Shop & Cook", at: length / 2 - 3.62 },
  { id: "home", symbol: "home", name: "Home", at: length / 2 + 3.62 },
  { id: "construction", symbol: "digger", name: "Construction", at: length - short - arc - 11.92 },
  { id: "cars", symbol: "🚍", name: "Cars", at: length - short - arc - 6.5 },
];
export function onRail(distance) {
  let x = 0,
    z = N,
    a = 0,
    left = ((distance % length) + length) % length;
  for (const [i, size] of pieces.entries()) {
    const d = Math.min(size, left);
    if (i % 2) {
      const target = a + d / R;
      x += R * (Math.sin(target) - Math.sin(a));
      z += R * (Math.cos(a) - Math.cos(target));
      a = target;
    } else {
      x += Math.cos(a) * d;
      z += Math.sin(a) * d;
    }
    left -= d;
    if (left <= 0.000001) break;
  }
  return { x, z, a };
}
export function depot(o) {
  const b = group(o, 0, 0, -14.87);
  box(b, 0xffd681, 0, 1.252, 0, 5.721, 2.57, 2.616, 0.136);
  for (const i of [-1, 1]) {
    box(b, white, 1.793 * i, 1.365, 1.317, 1.436, 1.529, 0.147, 0.069);
    box(b, glass, 1.793 * i, 1.37, 1.41, 1.223, 1.308, 0.062);
    box(b, white, 1.793 * i, 1.37, 1.45, 0.092, 1.325, 0.083);
    cyl(b, 0x2b757a, i * 2.556, 1.257, 1.828, 0.09, 2.521);
    box(b, wood, i * 1.947, 0.453, 1.588, 1.554, 0.164, 0.487, 0.064);
  }
  box(b, 0x225567, 0, 1.033, 1.322, 1.536, 2.134, 0.159, 0.067);
  for (let i = -1; i <= 1; i++) box(b, white, i * 0.688, 1.032, 1.427, 0.093, 2.049, 0.079);
  box(b, white, 0, 2.576, 0.157, 6.074, 0.24, 3.88, 0.102);
  for (let j = 0; j < 4; j++)
    box(
      b,
      0x147d85,
      0,
      2.806 + 0.197 * j,
      0.158,
      6.253 - j * 0.63,
      0.312,
      3.963 - 0.788 * j,
      0.134,
    );
  box(b, 0xf28846, 0, 3.293, 1.018, 1.761, 1.812, 1.516, 0.106);
  box(b, 0x1e686e, 0, 4.239, 1, 2.024, 0.261, 1.733, 0.097);
  cyl(b, ink, 0, 3.442, 1.859, 0.665, 0.176).rotation.x = Math.PI / 2;
  cyl(b, white, 0, 3.442, 1.958, 0.569, 0.069).rotation.x = Math.PI / 2;
  for (const i of [-1, 1])
    box(b, ink, 0.129 * i, 3.566, 2, 0.087, 0.411, 0.057).rotation.z = -i * 0.843;
  // Ticket gates face the path. The child walks through to the yellow platform.
  for (const s of [-1, 1]) {
    box(o, aqua, s * 1.007, 0.594, N + 2.563, 0.471, 1.164, 0.984, 0.093);
    box(o, white, s * 1.007, 1.17, N + 2.563, 0.503, 0.142, 1.007, 0.069);
    box(o, 0x61bf2b, s * 1.007, 1.248, N + 2.713, 0.344, 0.039, 0.404);
    box(o, 0x238079, s * 2.018, 0.286, N + 1.903, 1.611, 0.546, 0.461, 0.081);
    box(o, sun, s * 2.018, 0.583, N + 1.903, 1.708, 0.167, 0.53, 0.078);
  }
  for (const stop of stations) {
    const p = onRail(stop.at),
      base = group(o, p.x, 0, p.z);
    base.rotation.y = -p.a;
    box(base, 0xffe0a5, 0, 0.053, 1.136, 3.847, 0.134, 1.128, 0.053);
    for (let i = -4; i <= 4; i++) box(base, 0xfc9f26, i * 0.41, 0.131, 0.748, 0.274, 0.025, 0.119);
  }
}
export function rails(land) {
  const count = 142,
    spacing = length / count;
  for (let i = 0; i < count; i++) {
    const p = onRail(i * spacing),
      o = group(land, p.x, 0.046, p.z);
    o.rotation.y = -p.a;
    box(o, wood, 0, 0, 0, 0.154, 0.064, 1.024);
    for (const i of [-1, 1]) box(o, 0x565966, 0, 0.045, i * 0.339, spacing * 1.17, 0.084, 0.094);
  }
}
export function locomotive(scene) {
  const cars = [],
    wheels = [];
  for (const [i, color] of [blue, 0xffbe1a, 0x08a8a4].entries()) {
    const root = group(scene);
    cars.push(root);
    box(root, red, 0, 0.412, 0, 2.228, 0.224, 1.127, 0.078);
    if (!i) {
      cyl(root, blue, 0.34, 0.889, 0, 0.509, 1.443).rotation.z = Math.PI / 2;
      cyl(root, white, 1.057, 0.896, 0, 0.424, 0.111).rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) ball(root, ink, 1.128, 0.986, s * 0.159, 0.034, 0.067, 0.044);
      for (let j = -2; j <= 2; j++)
        ball(root, ink, 1.128, 0.754 + 0.017 * j * j, j * 0.071, 0.022, 0.027, 0.043);
      cyl(root, ink, 0.696, 1.506, 0, 0.144, 0.497, 1.37);
      cyl(root, red, 0.698, 1.78, 0, 0.23, 0.102);
      box(root, red, -0.65, 1.08, 0, 0.866, 1.189, 1.044, 0.1);
      box(root, glass, -0.655, 1.284, 0, 0.615, 0.512, 1.062, 0.043);
      box(root, red, -0.651, 1.689, 0, 1.133, 0.18, 1.289, 0.069);
      cyl(root, sun, -0.012, 1.399, 0, 0.17, 0.19);
    } else {
      box(root, color, 0, 0.624, 0, 2.135, 0.423, 1.043, 0.095);
      for (const s of [-1, 1]) box(root, color, s * 0.951, 1.11, 0, 0.166, 1.22, 1.028, 0.054);
      if (i === 2) {
        box(root, glass, 0, 1.147, 0, 1.792, 0.733, 0.887, 0.054);
        box(root, color, 0, 1.108, 0, 0.123, 0.764, 0.987);
        box(root, white, 0, 1.658, 0, 2.241, 0.226, 1.175, 0.091);
      } else {
        for (const s of [-1, 1]) box(root, white, s * 0.94, 1.728, 0, 0.356, 0.165, 1.116, 0.076);
      }
    }
    bake(root);
    for (const s of [-1, 1])
      for (const u of [-1, 1]) {
        const wheel = group(root, s * 0.727, 0.269, u * 0.508);
        cyl(wheel, ink, 0, 0, 0, 0.269, 0.163).rotation.x = Math.PI / 2;
        cyl(wheel, sun, 0, 0, 0.084 * u, 0.146, 0.041).rotation.x = Math.PI / 2;
        ball(wheel, white, 0.061, 0.042, u * 0.112, 0.044);
        bake(wheel);
        wheels.push(wheel);
      }
  }
  const mist = Array.from({ length: 5 }, () => ball(scene, white, 0, 0, 0, 0.1));
  function update(pos, t) {
    cars.forEach((o, i) => {
      const p = onRail(pos + (1 - i) * 2.351);
      o.position.set(p.x, 0.135, p.z);
      o.rotation.y = -p.a;
    });
    wheels.forEach((w) => (w.rotation.z = -pos / 0.269));
    mist.forEach((bubble, i) => {
      const life = (t * 0.63 + i / 5) % 1,
        p = onRail(pos + 3.044 - life * 1.058);
      bubble.position.set(p.x + life * 0.611, 1.915 + life * 1.676, p.z);
      bubble.scale.setScalar(Math.sin(life * Math.PI) * (0.113 + life * 0.134));
    });
  }
  return { update, cars };
}
