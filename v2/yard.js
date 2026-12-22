import {
  group,
  box,
  ball,
  cyl,
  bake,
  ink,
  sun,
  red,
  white,
  blue,
  glass,
  aqua,
  shadow,
} from "../src/toys.js";
import { bush, tree, fence, wood, sand } from "./kit.js";

// Each load has a flat underside. The crane magnet meets its top.
export const heights = [1.67, 1.31, 1.52];
export function playhouse(scene) {
  const parts = heights.map(() => group(scene));
  const [base, windows, roof] = parts;
  for (const [i, section] of [base, windows].entries()) {
    const h = heights[i];
    box(section, i ? 0xffba39 : 0x2abdb1, 0, h / 2, 0, 3.01, h, 2.149, 0.105);
    box(section, white, 0, 0.084, 0, 3.118, 0.168, 2.234, 0.062);
    for (const side of [-1, 1]) {
      for (const x of i ? [side * 0.862, 0] : [side * 1.018]) {
        if (x === 0 && side === 1) continue;
        const y = i ? 0.694 : 0.978;
        box(section, white, x, y, 1.076, 0.733, 0.823, 0.126, 0.047);
        box(section, blue, x, y, 1.15, 0.561, 0.635, 0.047);
        box(section, glass, x, y + 0.054, 1.184, 0.522, 0.51, 0.028);
        box(section, white, x, y, 1.212, 0.055, 0.616, 0.025);
        box(section, white, x, y - 0.409, 1.147, 0.812, 0.109, 0.22, 0.031);
      }
      box(section, white, side * 1.516, h * 0.54, 0, 0.095, 0.822, 0.923);
      box(section, glass, side * 1.574, h * 0.54, 0, 0.067, 0.638, 0.755);
    }
  }
  box(base, white, 0, 0.783, 1.117, 1.085, 1.494, 0.152, 0.066);
  box(base, red, 0, 0.723, 1.224, 0.899, 1.413, 0.105, 0.047);
  cyl(base, glass, 0, 1.069, 1.288, 0.243, 0.094).rotation.x = Math.PI / 2;
  ball(base, sun, 0.26, 0.6, 1.321, 0.083);
  for (let j = 0; j < 10; j++)
    box(roof, 0xffcd66, 0, 0.088 + 0.13 * j, 0, 3.01 - 0.297 * j, 0.149, 2.139);
  for (const s of [-1, 1]) {
    const half = group(roof, 0.81 * s, 0.731, 0);
    half.rotation.z = -s * 0.644;
    box(half, white, 0, -0.113, 0, 2.2, 0.202, 2.65, 0.065);
    for (let i = -3; i <= 3; i++)
      box(half, i % 2 ? 0xff5539 : 0xef3c2d, 0, 0.042, i * 0.371, 2.217, 0.216, 0.4, 0.095);
  }
  cyl(roof, white, 0, 0.504, 1.095, 0.321, 0.128).rotation.x = Math.PI / 2;
  cyl(roof, blue, 0, 0.504, 1.186, 0.228, 0.094).rotation.x = Math.PI / 2;
  box(roof, 0xd74b32, 1.003, 0.871, -0.481, 0.461, 1.128, 0.521, 0.052);
  box(roof, white, 1.003, 1.426, -0.481, 0.581, 0.149, 0.652, 0.042);
  parts.forEach(bake);
  return parts;
}

export function truck(scene) {
  const root = group(scene);
  shadow(root, -0.72, 0, 6.15, 2.88);
  box(root, ink, -0.58, 0.548, 0, 4.677, 0.339, 1.877, 0.135);
  box(root, 0x168ac4, -0.69, 0.813, 0, 4.789, 0.397, 2.013, 0.125);
  box(root, sun, 0, 0.957, 0, 3.412, 0.173, 2.352, 0.057);
  box(root, blue, -2.322, 1.463, 0, 1.462, 1.611, 2.032, 0.168);
  box(root, glass, -2.344, 1.8, 0, 1.115, 0.719, 2.081, 0.093);
  box(root, glass, -3.027, 1.811, 0, 0.118, 0.631, 1.819, 0.049);
  box(root, white, -2.33, 2.293, 0, 1.648, 0.173, 2.109, 0.074);
  box(root, white, -3.093, 0.767, 0, 0.176, 0.195, 1.983, 0.077);
  for (let j = -2; j <= 2; j++) box(root, white, j * 0.646, 0.778, 1.015, 0.325, 0.151, 0.055);
  for (const s of [-1, 1]) {
    ball(root, ink, -2.31 + s * 0.264, 1.339, 1.026, 0.055, 0.092, 0.032);
    ball(root, sun, -3.066, 1.12, s * 0.735, 0.081, 0.128, 0.171);
  }
  for (let i = -3; i <= 3; i++)
    ball(root, ink, -2.31 + i * 0.067, 1.111 + i * i * 0.011, 1.03, 0.041, 0.028, 0.029);
  bake(root);
  const wheels = [];
  for (const x of [-2.344, -0.546, 0.973])
    for (const s of [-1, 1]) {
      const w = group(root, x, 0.476, s * 1.004);
      cyl(w, ink, 0, 0, 0, 0.461, 0.325).rotation.x = Math.PI / 2;
      cyl(w, white, 0, 0, 0.169 * s, 0.253, 0.081).rotation.x = Math.PI / 2;
      cyl(w, blue, 0, 0, 0.215 * s, 0.121, 0.065).rotation.x = Math.PI / 2;
      ball(w, ink, 0.146, 0.111, 0.224 * s, 0.045);
      bake(w);
      wheels.push(w);
    }
  const bin = group(root, 0, 1.044, 0);
  for (const s of [-1, 1]) {
    box(bin, sun, 0, 0.317, s * 1.067, 3.367, 0.629, 0.141, 0.061);
    box(bin, sun, s * 1.607, 0.317, 0, 0.144, 0.629, 2.181, 0.059);
    for (let i = -2; i <= 2; i++)
      box(bin, 0xe99012, i * 0.613, 0.326, s * 1.143, 0.084, 0.526, 0.052);
  }
  bake(bin);
  return { root, bin, wheels };
}

export function mound(parent, index) {
  const pile = group(parent);
  ball(pile, 0xc18145, 0, 0.107, 0, 1.24, 0.58, 0.958);
  ball(pile, 0xe9a257, 0.018, 0.434, 0.03, 0.912, 0.582, 0.717);
  for (let i = 0; i < 9; i++) {
    const a = 2.4 * i + index;
    ball(
      pile,
      i % 2 ? 0xffbc64 : 0xad673b,
      Math.cos(a) * 0.878,
      0.28 + 0.166 * Math.cos(2 * a),
      Math.sin(a) * 0.69,
      0.263,
      0.204,
      0.259,
    );
  }
  bake(pile);
  return pile;
}

export function yard(scene) {
  const lot = group(scene);
  box(lot, 0x52d5e9, 0, -1.04, 0, 136, 0.415, 136);
  box(lot, 0x96d960, 0, -0.564, 0, 19.68, 0.915, 15.49, 0.438);
  box(lot, sand, 0, -0.201, 0.055, 16.958, 0.392, 13.345, 0.186);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      if (side < 0 && i >= 3) continue;
      tree(
        lot,
        side * (8.53 + 0.457 * Math.sin(i)),
        i * 2.77 - 5.77,
        1.04 + 0.283 * Math.cos(i * 4),
        i % 2 ? aqua : 0x66bb4b,
      );
      bush(lot, 7.443 * side, i * 2.92 - 5.681, 0.595);
    }
    for (let j = 0; j < 4; j++)
      tree(
        lot,
        side * (1 + j * 1.985),
        -6.656,
        1.21 + 0.171 * Math.sin(j * 3),
        j % 2 ? 0x71c841 : 0x39aa68,
      );
    fence(lot, side < 0 ? -6.29 : 1.678, -5.493, 14);
  }
  for (let i = 0; i < 8; i++)
    ball(
      lot,
      i % 2 ? 0x8dd882 : 0x65c6a5,
      -16 + i * 4.35,
      -0.82,
      -11,
      3.89,
      1.4 + 1.632 * Math.abs(Math.sin(i * 4)),
      3.12,
    );
  // Tire impressions and a timber pallet with space for a spare section.
  box(lot, sand, -12, -0.21, 3.92, 8, 0.39, 3.567, 0.087);
  for (let i = -30; i <= 10; i++)
    for (const s of [-1, 1])
      box(lot, 0xe9b56e, i * 0.49, 0.01, 3.92 + 1.044 * s, 0.219, 0.015, 0.285);
  for (let i = -1; i <= 1; i++)
    box(lot, wood, 2.849 + i * 1.397, 0.117, 3.92, 0.27, 0.226, 2.327, 0.043);
  for (let i = -2; i <= 2; i++)
    box(lot, 0xea9e56, 2.849, 0.263, 3.92 + i * 0.49, 3.461, 0.134, 0.447, 0.043);
  for (const [x, z] of [
    [-6.36, -3.65],
    [5.973, 2.138],
    [5.983, 5.45],
    [-1.972, -3.643],
    [1.992, -3.644],
  ]) {
    box(lot, 0xe55e21, x, 0.083, z, 0.63, 0.167, 0.63, 0.069);
    cyl(lot, 0xff6a18, x, 0.542, z, 0.279, 0.86, 0.183);
    cyl(lot, white, x, 0.588, z, 0.168, 0.17, 0.763);
  }
  for (let i = 0; i < 2; i++) {
    for (let j = -1; j <= 1; j += 2) box(lot, ink, j * 1.081, 0.431, -4.864, 0.135, 0.897, 0.147);
    box(lot, white, 0, 0.516 + i * 0.339, -4.8, 3.006, 0.319, 0.113, 0.04);
    for (let j = -3; j <= 3; j++)
      box(lot, 0xff681b, j * 0.404, 0.518 + i * 0.339, -4.728, 0.191, 0.302, 0.038).rotation.z =
        -0.435;
  }
  // A darker rectangle is gradually uncovered by the bucket.
  box(lot, 0x9d6341, 0, 0.027, -0.376, 3.893, 0.084, 3.108, 0.041);
  for (const s of [-1, 1]) box(lot, wood, s * 1.94, 0.117, -0.377, 0.125, 0.237, 3.2, 0.038);
  bake(lot);
}
