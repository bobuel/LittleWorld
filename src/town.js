import * as T from "../vendor/three.js";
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
  aqua,
  glass,
} from "./toys.js";
import { block, rows, columns } from "./routes.js";
export const places = {
  stop: { x: 5, z: 0 },
  wash: { x: 7, z: 10 },
  station: { x: 6, z: -10 },
  park: { x: -6, z: -10 },
  garage: { x: -6, z: 0 },
  home: { x: -6, z: 10 },
};
export function town(scene) {
  const fixed = group(scene),
    foliage = group(scene),
    nearTrees = group(scene),
    walls = [],
    lights = [],
    brushes = [];
  let seed = 40;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function structure(x, z, w, d) {
    const o = group(scene, x, 0, z);
    if (w) block(x, z, w, d);
    walls.push({ o, x, z, w: w || 4, d: d || 3 });
    return o;
  }
  const green = 0x8fd44e,
    pine = 0x2faa64,
    wood = 0xb45e3d,
    stone = 0xffe2ac;
  box(fixed, 0x70c5df, 0, -0.67, 0, 170, 0.5, 170);
  box(fixed, green, 0, -0.49, 0, 38, 0.93, 38, 0.46);
  for (const x of columns) {
    box(fixed, 0x808695, x, -0.076, 0, 4.15, 0.14, 23.97);
    for (let j = -9; j < 10; j += 2) box(fixed, white, x, 0.007, j, 0.099, 0.016, 0.86);
  }
  for (const z of rows) {
    box(fixed, 0x808695, 0, -0.061, z, 28.152, 0.124, 4.15);
    for (let j = -11; j < 12; j += 2)
      if (Math.abs(j) > 2 && Math.abs(j) < 10) box(fixed, white, j, 0.013, z, 0.942, 0.018, 0.094);
    for (const x of columns) {
      for (const i of [-1, 1])
        if (Math.abs(z + 2.788 * i) < 10)
          for (let j = -2; j <= 2; j++)
            box(fixed, white, x + j * 0.643, 0.018, z + 2.788 * i, 0.361, 0.022, 0.813);
    }
  }
  for (const x of [-6, 6])
    for (const z of [-5, 5]) {
      box(fixed, stone, x, 0.009, z, 8.18, 0.146, 6.26, 0.07);
      box(fixed, green, x, 0.075, z - 0.214, 6.68, 0.089, 4.372, 0.04);
      for (let i = -3; i < 4; i++)
        box(fixed, 0xeec891, x + i, 0.082, z + 2.626, 0.025, 0.006, 0.951);
    }
  for (const x of [-15, 15]) {
    for (const s of [-1, 1]) box(fixed, 0x49586b, x + s * 0.451, 0.064, 1.25, 0.119, 0.111, 28.71);
    for (let i = 0; i < 44; i++) box(fixed, wood, x, 0.026, -12.85 + i * 0.65, 1.519, 0.062, 0.247);
  }
  for (const z of [-13, 15.5]) {
    for (const s of [-1, 1]) box(fixed, 0x49586b, 0, 0.064, z + s * 0.451, 30.15, 0.111, 0.119);
    for (let i = 0; i < 46; i++) box(fixed, wood, -14.65 + i * 0.65, 0.029, z, 0.247, 0.062, 1.53);
  }
  function tree(x, z, h, c) {
    const leaves = z > 16 ? nearTrees : foliage;
    block(x, z, 0.48, 0.48);
    cyl(fixed, wood, x, 0.33 * h, z, 0.112 * h, h * 0.66, 0.6);
    ball(leaves, c, x, h * 0.806, z, h * 0.385, h * 0.493, h * 0.363);
    ball(leaves, c, x - h * 0.235, h * 0.705, z + 0.151, h * 0.222, h * 0.285, h * 0.23);
    for (let i = -1; i <= 1; i++)
      ball(
        leaves,
        c === pine ? green : sun,
        x + i * h * 0.187,
        h * (0.835 + rand() * 0.19),
        z + h * 0.337,
        0.089,
      );
  }
  function shrub(x, z, r) {
    ball(fixed, pine, x, 0.27, z, r, r * 0.83, r * 0.897);
    for (let i = -1; i <= 1; i++)
      ball(fixed, i ? white : sun, x + i * r * 0.43, r * 0.88, z + r * 0.49, 0.106);
  }
  function fence(x, z, n) {
    for (let i = 0; i < n; i++) {
      box(fixed, white, x + i * 0.43, 0.412, z, 0.304, 0.844, 0.128, 0.057);
    }
    box(fixed, white, x + (n - 1) * 0.215, 0.387, z - 0.046, n * 0.43, 0.147, 0.112);
  }
  for (let i = -17; i <= 17; i += 2.5) {
    for (const [x, z] of [
      [i, -16],
      [i, 17.78],
      [17.43, i],
      [-17.43, i],
    ]) {
      tree(x, z, 1.8 + rand() * 1.54, [0x38b460, 0x65be3b, 0xff8584, pine][Math.floor(rand() * 4)]);
      shrub(x + 0.81, z + 0.41, 0.591);
    }
    ball(fixed, 0x7fc975, i * 2, -0.7, -26 - rand() * 6, 5, 1 + rand() * 5, 5);
  }
  for (let j = 0; j < 105; j++) {
    const x = rand() * 28 - 14,
      z = 12.4 + rand() * 2.2;
    ball(fixed, j % 5 === 0 ? white : 0x6bbd3b, x, 0.009, z, 0.134, 0.048, 0.08);
  }
  function house(x, z, c, roof, kind) {
    const o = structure(x, z, 4.486, 3.071);
    box(o, c, 0, 1.324, 0, 4.48, 2.61, 3.063, 0.13);
    box(o, white, 0, 0.288, 0, 4.55, 0.361, 3.14, 0.068);
    box(o, white, 0, 2.635, 0, 4.919, 0.257, 3.58, 0.093);
    for (let i = 0; i < 5; i++)
      box(o, roof, 0, 2.861 + 0.225 * i, 0, 4.913 - 0.356 * i, 0.323, 3.58 - 0.62 * i, 0.135);
    box(o, wood, 1.453, 3.546, -0.413, 0.512, 1, 0.564, 0.065);
    box(o, white, 1.453, 4.037, -0.413, 0.656, 0.197, 0.69, 0.047);
    for (const i of [-1, 1]) {
      box(o, white, i * 2.232, 1.535, 0, 0.105, 1.436, 1.676);
      box(o, glass, i * 2.289, 1.535, 0, 0.042, 1.153, 1.412);
      box(o, white, i * 2.328, 1.535, 0, 0.043, 1.207, 0.111);
      box(o, white, i * 2.328, 1.535, 0, 0.043, 0.11, 1.46);
    }
    if (kind === "home") {
      box(o, white, -0.756, 1.15, 1.561, 2.575, 2.24, 0.201, 0.089);
      box(o, aqua, -0.756, 1.11, 1.675, 2.299, 2.061, 0.114, 0.055);
      for (let j = 0; j < 6; j++)
        box(o, 0x109992, -0.756, 0.35 + j * 0.298, 1.733, 2.296, 0.04, 0.029);
      for (let j = -1; j <= 1; j++)
        box(o, 0xcefff8, -0.756 + j * 0.685, 1.717, 1.749, 0.526, 0.324, 0.056, 0.027);
      box(o, roof, 1.286, 1.043, 1.542, 1.024, 1.929, 0.168, 0.076);
      box(o, glass, 1.286, 1.451, 1.655, 0.773, 0.664, 0.092, 0.041);
      ball(o, sun, 1.561, 0.943, 1.669, 0.081);
    } else {
      for (const i of [-1, 1]) {
        box(o, white, i * 1.016, 1.22, 1.549, 1.905, 2.14, 0.157, 0.069);
        box(o, glass, i * 1.016, 1.29, 1.64, 1.605, 1.718, 0.097, 0.043);
        box(o, white, i * 1.016, 1.29, 1.723, 0.096, 1.735, 0.084);
      }
    }
    for (let i = -4; i <= 4; i++)
      box(o, i % 2 ? white : roof, i * 0.47, 2.34, 1.805, 0.478, 0.229, 0.763, 0.076).rotation.x =
        0.21;
    const badge = group(o, kind === "home" ? -0.758 : 0, 3.204, 1.792);
    cyl(badge, white, 0, 0, 0, 0.692, 0.192).rotation.x = Math.PI / 2;
    cyl(badge, roof, 0, 0, 0.11, 0.574, 0.081).rotation.x = Math.PI / 2;
    if (kind === "station") {
      for (const i of [-1, 1])
        box(badge, white, i * 0.113, 0.113, 0.164, 0.073, 0.394, 0.076).rotation.z = i * -0.687;
    } else {
      box(badge, white, 0, -0.061, 0.166, 0.793, 0.3, 0.085, 0.042);
      box(badge, white, 0, 0.094, 0.166, 0.473, 0.312, 0.085, 0.042);
      for (const s of [-1, 1]) ball(badge, ink, s * 0.23, -0.206, 0.218, 0.1);
    }
    for (const i of [-1, 1]) shrub(x + i * 2.353, z + 1.576, 0.562);
    return o;
  }
  house(-6, 4.824, 0xffca55, red, "home");
  house(6, -5.473, 0xff9761, 0x208fd2, "station");
  tree(-9.063, 4.614, 2.467, 0x44af51);
  tree(-2.925, 4.392, 2.777, 0xff8c8c);
  fence(-9.785, 6.582, 4);
  fence(-3.705, 6.582, 4);
  fence(-9.582, -3.153, 5);
  fence(-5.198, -3.153, 8);
  for (const [x, z] of [
    [-8.776, -6.573],
    [-3.701, -6.49],
    [-8.744, -3.841],
    [8.974, -6.126],
    [3.115, -5.88],
    [3.056, 4.199],
    [9.077, 3.939],
  ])
    tree(x, z, 2.38 + rand() * 0.61, rand() > 0.42 ? pine : 0x72c52d);
  ball(fixed, 0x42cfec, -6, 0.146, -5.614, 1.781, 0.088, 1.297);
  for (const [x, z] of [
    [-6, -5],
    [-6.8, -5.731],
  ]) {
    ball(fixed, sun, x, 0.326, z, 0.29, 0.177, 0.17);
    ball(fixed, sun, x + 0.181, 0.504, z, 0.158);
    ball(fixed, 0xf87628, x + 0.319, 0.476, z, 0.099, 0.061, 0.089);
  }
  block(-6, -5.614, 3.23, 2.17);
  // Bus shelter and sign
  const stop = structure(5.547, -2.873, 3.31, 1.047);
  for (const x of [-1.424, 1.424]) cyl(stop, 0x188288, x, 1, 0.13, 0.095, 2.025);
  box(stop, aqua, 0, 2.076, 0, 3.42, 0.315, 1.51, 0.145);
  box(stop, wood, 0, 0.592, 0, 2.85, 0.182, 0.719, 0.057);
  cyl(stop, ink, 2.082, 1.136, 0.326, 0.066, 2.262);
  cyl(stop, sun, 2.082, 2.138, 0.326, 0.491, 0.151).rotation.x = Math.PI / 2;
  box(stop, ink, 2.082, 2.131, 0.427, 0.621, 0.283, 0.096, 0.042);
  for (const x of [1.89, 2.27]) ball(stop, ink, x, 1.986, 0.441, 0.084);
  // Wash arch spans the road
  const arch = structure(7, 10);
  for (const s of [-1, 1]) {
    box(arch, aqua, 0, 1.27, 1.638 * s, 2.58, 2.54, 0.386, 0.167);
    box(arch, white, 0, 0.339, 1.638 * s, 2.635, 0.531, 0.414, 0.098);
    block(7, 10 + s * 1.638, 2.574, 0.376);
    const b = group(scene, 7, 1.14, 10 + s * 1.083);
    brushes.push(b);
    for (let j = 0; j < 9; j++) {
      const m = box(
        b,
        j % 2 ? 0xff579a : 0xffb6d6,
        0,
        0.21 * j - 0.773,
        0,
        0.982,
        0.241,
        0.671,
        0.099,
      );
      m.rotation.y = j * 0.58;
    }
    bake(b);
  }
  box(arch, blue, 0, 2.633, 0, 2.927, 0.547, 3.927, 0.224);
  for (let j = -2; j <= 2; j++) {
    ball(arch, j % 2 ? glass : white, j * 0.487, 2.985, 1.51, 0.371 - 0.066 * Math.abs(j));
    hoop(arch, white, -1.484, 2.661, j * 0.66, 0.157, 0.034).rotation.y = Math.PI / 2;
  }
  for (const [x, z] of [
    [-2.37, 7.611],
    [2.416, 2.377],
    [-9.648, -2.424],
    [9.591, -7.65],
  ]) {
    const o = group(scene, x, 0, z);
    cyl(o, ink, 0, 1, 0, 0.075, 1.853);
    cyl(o, ink, 0, 0.207, 0, 0.177, 0.369);
    box(o, ink, 0, 2.091, 0, 0.553, 1.285, 0.412, 0.149);
    bake(o);
    const bulbs = [red, sun, 0x3dfa71].map((c, j) =>
      ball(
        o,
        new T.MeshBasicMaterial({ color: c }),
        0,
        2.463 - j * 0.361,
        0.221,
        0.151,
        0.151,
        0.069,
      ),
    );
    lights.push({ x, z, o, bulbs, index: 2 });
  }
  for (const x of [-11, -9, -3, 2, 4, 10, 12]) shrub(x, 14.271, 0.59);
  for (const wall of walls) wall.mesh = bake(wall.o);
  bake(fixed);
  bake(foliage);
  const edge = bake(nearTrees);
  return { walls, lights, brushes, foliage, edge };
}
