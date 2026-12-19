import {
  group,
  box,
  ball,
  cyl,
  hoop,
  bake,
  ink,
  white,
  red,
  sun,
  blue,
  glass,
  aqua,
} from "../src/toys.js";
export const leaf = 0x45ae55,
  grass = 0x9dd956,
  sand = 0xffd792,
  wood = 0xba6939,
  cherry = 0xff848b;
export function tree(o, x, z, s = 1, c = leaf) {
  const p = group(o, x, 0, z);
  p.scale.setScalar(s);
  cyl(p, wood, 0, 0.64, 0, 0.166, 1.28, 0.76);
  ball(p, c, 0, 1.63, 0, 0.822, 1.074, 0.828);
  ball(p, c, -0.482, 1.402, 0, 0.51, 0.665, 0.554);
  ball(p, c, 0.44, 1.314, 0.073, 0.498, 0.603, 0.516);
  for (const [u, h, w] of [
    [0.37, 1.853, 0.692],
    [-0.36, 1.536, 0.771],
    [0.12, 1.23, 0.79],
  ])
    ball(p, c === cherry ? white : sun, u, h, w, 0.093);
}
export function bush(o, x, z, s = 0.51) {
  ball(o, 0x39a860, x, 0.16, z, s, 0.91 * s, s);
  for (let i = -1; i < 2; i++)
    ball(
      o,
      i ? white : sun,
      x + s * 0.47 * i,
      0.16 + s * (i ? 0.59 : 0.81),
      z + s * 0.55,
      s * 0.161,
    );
}
export function fence(o, x, z, n) {
  for (let j = 0; j < n; j++) box(o, white, x + 0.37 * j, 0.366, z, 0.234, 0.742, 0.106, 0.049);
  box(o, white, x + 0.185 * (n - 1), 0.34, z - 0.051, 0.37 * n, 0.139, 0.129);
}
export function path(o, a, b, w, color = sand, y = 0.012) {
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  box(o, color, (a.x + b.x) / 2, y, (a.z + b.z) / 2, w, 0.026, d).rotation.y = Math.atan2(
    b.x - a.x,
    b.z - a.z,
  );
  for (const p of [a, b]) cyl(o, color, p.x, y, p.z, w / 2, 0.026);
}
function windowPane(o, x, y, z, w, h) {
  box(o, white, x, y, z, w, h, 0.135, 0.05);
  box(o, glass, x, y, z + 0.073, w - 0.152, h - 0.142, 0.059, 0.029);
  box(o, white, x, y, z + 0.111, 0.064, h - 0.114, 0.042);
  box(o, white, x, y, z + 0.111, w - 0.107, 0.069, 0.042);
  box(o, white, x, y - h / 2, z + 0.08, w + 0.093, 0.103, 0.216, 0.04);
}
export function cottage(parent) {
  const o = group(parent);
  box(o, 0xffbc3c, 0, 1, 0, 3.94, 2.1, 2.62, 0.167);
  box(o, white, 0, 0.152, 0, 4.043, 0.292, 2.717, 0.073);
  for (let i = 0; i < 9; i++)
    box(o, 0xffc657, 0, 2.08 + i * 0.155, 0, 3.88 - i * 0.446, 0.174, 2.514);
  for (const s of [-1, 1]) {
    const roof = group(o, s * 1.077, 2.669, 0);
    roof.rotation.z = -s * 0.591;
    box(roof, white, 0, -0.044, 0, 2.762, 0.235, 3.207, 0.088);
    for (let j = -4; j <= 4; j++)
      box(roof, 0x129991, 0, 0.113, j * 0.355, 2.766, 0.24, 0.407, 0.117);
    windowPane(o, s * 1.236, 1.136, 1.309, 0.91, 1.11);
    box(o, wood, s * 1.236, 0.531, 1.486, 0.989, 0.294, 0.401, 0.069);
    for (let j = -1; j <= 1; j++)
      ball(o, j ? cherry : 0xe94e36, s * 1.236 + j * 0.29, 0.763, 1.477, 0.172);
  }
  cyl(o, white, 0, 2.491, 1.284, 0.326, 0.112).rotation.x = Math.PI / 2;
  cyl(o, glass, 0, 2.491, 1.352, 0.239, 0.073).rotation.x = Math.PI / 2;
  box(o, white, 0, 0.94, 1.346, 1.323, 1.89, 0.153, 0.075);
  box(o, red, 0, 0.892, 1.459, 1.117, 1.763, 0.126, 0.059);
  cyl(o, white, 0, 1.291, 1.549, 0.242, 0.081).rotation.x = Math.PI / 2;
  ball(o, sun, 0.339, 0.777, 1.58, 0.103);
  box(o, wood, -1.422, 2.951, -0.426, 0.471, 1.227, 0.537, 0.065);
  box(o, white, -1.422, 3.582, -0.426, 0.594, 0.182, 0.62, 0.057);
  return o;
}
export function station(parent, fire) {
  const o = group(parent),
    paint = fire ? red : blue;
  box(o, fire ? 0xf35638 : 0xffb62c, 0, 1.236, 0, 4.535, 2.471, 2.871, 0.149);
  box(o, white, 0, 0.158, 0, 4.608, 0.308, 2.96, 0.066);
  box(o, white, 0, 2.467, 0, 4.825, 0.19, 3.173, 0.081);
  box(o, paint, 0, 2.692, 0, 4.885, 0.394, 3.225, 0.129);
  for (const i of [-1, 1]) {
    box(o, white, i * 1.045, 1.11, 1.46, 1.943, 2.238, 0.201, 0.084);
    box(o, fire ? 0x3c6985 : 0x1789b7, i * 1.045, 1.056, 1.563, 1.703, 2.051, 0.11, 0.052);
    for (let j = 0; j < 6; j++)
      box(o, fire ? 0x295670 : 0x125f97, i * 1.045, 0.267 + 0.293 * j, 1.625, 1.666, 0.04, 0.028);
    for (let j = -1; j < 2; j++)
      box(o, glass, i * 1.045 + j * 0.503, 1.576, 1.645, 0.407, 0.374, 0.065, 0.03);
    box(o, sun, i * 2.108, 1.779, 1.444, 0.176, 0.344, 0.174, 0.077);
  }
  if (fire) {
    box(o, 0xe0372e, 0.96, 2.818, -0.407, 1.784, 2.663, 1.946, 0.123);
    box(o, white, 0.96, 4.09, -0.407, 2.032, 0.223, 2.204, 0.075);
    for (let j = 0; j < 4; j++)
      box(
        o,
        0x385993,
        0.96,
        4.262 + 0.162 * j,
        -0.407,
        2.142 - 0.349 * j,
        0.242,
        2.32 - 0.382 * j,
        0.085,
      );
    cyl(o, white, 0.96, 3.479, 0.588, 0.462, 0.118).rotation.x = Math.PI / 2;
    for (const s of [-1, 1])
      box(o, ink, 0.96 + s * 0.102, 3.57, 0.67, 0.066, 0.28, 0.056).rotation.z = -s * 0.788;
    cyl(o, ink, -1.355, 3.424, 0.207, 0.041, 1.176);
    box(o, sun, -1.03, 3.737, 0.207, 0.627, 0.373, 0.077, 0.034);
    cyl(o, white, -0.27, 2.627, 1.691, 0.515, 0.165).rotation.x = Math.PI / 2;
    ball(o, red, -0.27, 2.669, 1.805, 0.301, 0.319, 0.086);
    box(o, red, -0.27, 2.486, 1.814, 0.716, 0.128, 0.159, 0.055);
    ball(o, sun, -0.27, 2.711, 1.9, 0.111, 0.13, 0.05);
  } else {
    for (let j = -4; j < 5; j++)
      for (let k = 0; k < 2; k++)
        box(o, (k + j) % 2 ? ink : white, j * 0.31, 2.586 + k * 0.295, 1.66, 0.312, 0.297, 0.087);
    for (const s of [-1, 1]) {
      cyl(o, ink, s * 1.747, 3.221, 0.654, 0.043, 1.466);
      box(o, red, s * 1.747 + 0.334, 3.682, 0.654, 0.658, 0.407, 0.074, 0.036);
    }
  }
  return o;
}
export function kitten(parent) {
  const cat = group(parent);
  ball(cat, 0xff8b27, 0, 0.317, 0, 0.312, 0.369, 0.294);
  ball(cat, white, 0, 0.298, 0.192, 0.208, 0.248, 0.156);
  ball(cat, 0xffac35, 0, 0.743, 0, 0.435, 0.37, 0.364);
  for (const s of [-1, 1]) {
    cyl(cat, 0xff9f2c, s * 0.26, 1.07, 0, 0.182, 0.331, 0.062).rotation.z = -s * 0.29;
    ball(cat, ink, s * 0.166, 0.766, 0.329, 0.048, 0.069, 0.038);
    ball(cat, white, s * 0.16, 0.1, 0.141, 0.121, 0.082, 0.142);
    ball(cat, white, s * 0.065, 0.646, 0.345, 0.096, 0.076, 0.044);
  }
  ball(cat, red, 0, 0.689, 0.391, 0.055, 0.042, 0.03);
  hoop(cat, 0xf78e2d, 0.373, 0.389, -0.114, 0.208, 0.062);
  bake(cat);
  return cat;
}
export function smoke(scene, x, y, z) {
  const puffs = [0, 1, 2].map(() => ball(scene, white, 0, 0, 0, 1));
  return (t) =>
    puffs.forEach((p, i) => {
      const a = (t * 0.39 + i / 3) % 1;
      p.position.set(x - 0.81 * a * a, y + 1.44 * a, z);
      p.scale.setScalar((0.14 + 0.28 * a) * Math.min(1, (1 - a) * 4, a * 11));
    });
}
