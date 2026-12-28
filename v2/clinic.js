import { CylinderGeometry } from "../vendor/three.js";
import {
  group,
  box,
  ball,
  cyl,
  hoop,
  bake,
  shadow,
  mesh,
  ink,
  white,
  glass,
  aqua,
  blue,
  sun,
} from "../src/toys.js";
import { tree, bush, cherry, fence, wood, grass } from "./kit.js";

const coral = 0xfa5162,
  mint = 0x64e5c5,
  peach = 0xffb477;
export const colors = [0xac6bec, 0x1bba9a],
  skin = [0xad603d, 0xffbd86];
export function roadPoint(a) {
  return {
    x: 5.38 * Math.sin(a),
    z: 1.25 - 3.6 * Math.cos(a),
    yaw: Math.atan2(-3.6 * Math.sin(a), 5.38 * Math.cos(a)),
  };
}

function cross(o, x, y, z, size) {
  for (const s of [1, -1])
    box(o, coral, x, y, z, size * (s > 0 ? 1 : 0.34), size * (s > 0 ? 0.34 : 1), 0.12, 0.044);
}
export function park(parent) {
  const lot = group(parent);
  box(lot, 0x47cce3, 0, -1.4, 0, 140, 0.53, 140);
  box(lot, 0xffd993, 0, -0.839, 0, 18.63, 1.18, 19.47, 0.56);
  box(lot, grass, 0, -0.463, 0, 18.06, 0.92, 18.96, 0.455);
  // Nested ovals keep the path continuous even around the two tight bends.
  const oval = new CylinderGeometry(1, 1, 1, 80);
  for (const [i, c] of [white, 0x758497, white, grass].entries()) {
    const edge = [1.59, 1.43, -1.43, -1.59][i];
    const disc = mesh(lot, oval, c, 0, 0.01 + i * 0.018, 1.25);
    disc.scale.set(5.38 + edge, 0.021, 3.6 + edge);
  }
  for (let i = 0; i < 32; i++) {
    const { x, z, yaw } = roadPoint((Math.PI * i) / 16);
    box(lot, white, x, 0.05, z, 0.43, 0.012, 0.091).rotation.y = yaw;
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      tree(
        lot,
        s * (7.84 - 0.25 * Math.sin(j * 3)),
        j * 3.57 - 7.56,
        0.89 + 0.139 * (j % 2),
        j === 1 ? cherry : 0x44ad61,
      );
    tree(lot, s * 5.35, -6.7, 1.35, cherry);
    fence(lot, s * 5.59 - 1.51, -5, 9);
    for (let i = 0; i < 4; i++)
      bush(lot, s * (1.14 + i * 0.54), 1.26 + 0.34 * Math.sin(i * 2), 0.397);
    for (let i = 0; i < 5; i++) bush(lot, s * (1.3 + 1.18 * i), 8.37 + Math.cos(i) * 0.22, 0.389);
  }
  // Sliding glass doors and a big rooftop badge.
  box(lot, white, 0, 1.662, -6.24, 7.57, 3.32, 3.58, 0.19);
  box(lot, aqua, 0, 3.4, -6.24, 7.89, 0.376, 3.83, 0.17);
  box(lot, white, 0, 3.67, -5.769, 3.2, 2.15, 3.027, 0.19);
  box(lot, coral, 0, 4.778, -5.769, 3.54, 0.31, 3.26, 0.148);
  box(lot, ink, 0, 1.193, -4.442, 2.35, 2.419, 0.11);
  cross(lot, 0, 3.76, -4.187, 1.412);
  box(lot, coral, 0, 2.616, -4.056, 3.01, 0.217, 1.19, 0.102);
  box(lot, white, 0, 0.063, -4.128, 3.08, 0.124, 0.846, 0.055);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      box(lot, glass, s * (2.044 + j * 0.975), 1.98, -4.437, 0.809, 1.49, 0.125, 0.062);
      box(lot, white, s * (2.044 + j * 0.975), 2.167, -4.363, 0.821, 0.08, 0.05);
    }
    box(lot, aqua, s * 2.505, 1.201, -4.358, 2.051, 0.122, 0.298, 0.058);
    bush(lot, s * 2.83, -4.149, 0.682);
  }
  const doors = [-1, 1].map((s) => {
    const d = group(parent);
    box(d, glass, 0, 1.21, 0, 1.128, 2.322, 0.15, 0.071);
    box(d, white, -s * 0.43, 1.25, 0.12, 0.076, 0.539, 0.095, 0.032);
    bake(d);
    return d;
  });
  // The pond and play area make the two calls easy to tell apart.
  ball(lot, 0x56d9f4, -6.16, 0.009, 6.49, 1.34, 0.092, 1.067);
  for (const s of [-1, 1]) {
    const d = group(lot, -6.17 + 0.45 * s, 0.14, 6.38 + s * 0.224);
    ball(d, sun, 0, 0.125, 0, 0.319, 0.193, 0.23);
    ball(d, sun, 0.147, 0.377, 0, 0.18);
    ball(d, 0xff8014, 0.296, 0.342, 0, 0.127, 0.063, 0.094);
    ball(d, ink, 0.207, 0.407, 0.146, 0.036);
  }
  for (const s of [-1, 1]) box(lot, blue, 6.12 + s * 0.72, 1.23, 6.53, 0.135, 2.46, 0.134);
  box(lot, sun, 6.12, 2.49, 6.53, 1.813, 0.197, 0.217, 0.087);
  for (const s of [-1, 1]) cyl(lot, wood, 6.12 + s * 0.396, 1.57, 6.53, 0.04, 1.83);
  box(lot, coral, 6.12, 0.637, 6.53, 0.951, 0.143, 0.58, 0.063);
  ball(lot, coral, 0, 0.546, 1.18, 0.492);
  box(lot, white, 0, 0.15, 1.19, 1.32, 0.174, 1.33, 0.084);
  for (const s of [-1, 1])
    box(lot, aqua, s * 0.347, 0.83, 1.18, 0.81, 0.182, 0.293, 0.084).rotation.z = s * 0.67;
  bake(lot);
  return (amount) =>
    doors.forEach((d, i) => d.position.set((i ? 1 : -1) * (0.574 + 1.09 * amount), 0, -4.287));
}

export function friend(parent, i) {
  const root = group(parent),
    body = group(root),
    hat = colors[i],
    tone = skin[i];
  shadow(root, 0, 0, 1.62, 0.88);
  box(body, hat, 0, 0.654, 0, 0.767, 0.64, 0.495, 0.19);
  ball(body, white, 0, 0.676, 0.241, 0.125, 0.125, 0.033);
  ball(body, tone, 0, 1.333, 0.047, 0.614, 0.562, 0.533);
  ball(body, hat, 0, 1.587, -0.098, 0.659, 0.524, 0.555);
  const brow = group(root),
    smile = group(root),
    arms = [],
    legs = group(root, 0, 0.422, 0);
  for (const s of [-1, 1]) {
    ball(body, tone, s * 0.578, 1.297, 0, 0.133);
    ball(body, ink, s * 0.209, 1.341, 0.55, 0.056, 0.083, 0.031);
    ball(body, white, s * 0.212 - 0.015, 1.372, 0.582, 0.016);
    ball(body, 0xf18071, s * 0.353, 1.202, 0.475, 0.098, 0.05, 0.029);
    box(brow, 0x533635, s * 0.223, 1.519, 0.518, 0.153, 0.046, 0.043, 0.021).rotation.z = -0.35 * s;
    const ear = group(body, s * 0.397, 2.004, -0.068);
    ear.rotation.z = -s * 0.275;
    ball(ear, hat, 0, 0, 0, 0.195, i ? 0.228 : 0.459, 0.168);
    ball(ear, 0xffaa9b, 0, 0, 0.098, 0.125, i ? 0.145 : 0.327, 0.084);
    box(legs, 0x324b82, s * 0.194, -0.12, 0, 0.278, 0.362, 0.37, 0.122);
    box(legs, white, s * 0.194, -0.289, 0.066, 0.291, 0.216, 0.42, 0.102);
    const arm = group(root, s * 0.402, 0.775, 0);
    ball(arm, hat, 0, -0.135, 0, 0.132, 0.213, 0.14);
    ball(arm, tone, 0, -0.344, 0.046, 0.13);
    bake(arm);
    arms.push(arm);
  }
  for (let j = -3; j <= 3; j++) {
    ball(brow, ink, 0.038 * j, 1.191 - 0.004 * j * j, 0.552, 0.029, 0.021, 0.025);
    ball(smile, ink, 0.047 * j, 1.097 + 0.009 * j * j, 0.55, 0.033, 0.027, 0.029);
  }
  bake(body);
  bake(brow);
  bake(smile);
  bake(legs);
  return {
    root,
    pose(t, happy, wave, sitting = false) {
      legs.rotation.x = sitting ? -1.43 : 0;
      brow.visible = !happy;
      smile.visible = happy;
      arms[0].rotation.z = happy ? -1.2 : -0.24;
      arms[1].rotation.z = wave ? 2.04 + 0.364 * Math.sin(7 * t) : 0.25;
    },
  };
}

export function teddy(parent) {
  const toy = group(parent);
  for (const s of [-1, 1]) {
    ball(toy, wood, 0.318 * s, 0.435, 0, 0.165);
    ball(toy, wood, 0.282 * s, -0.318, 0, 0.148, 0.189, 0.136);
    ball(toy, peach, 0.207 * s, -0.603, 0.095, 0.172);
  }
  ball(toy, wood, 0, -0.347, 0, 0.319);
  ball(toy, peach, 0, -0.367, 0.13, 0.206);
  ball(toy, wood, 0, 0.176, 0, 0.418, 0.38, 0.32);
  for (const s of [-1, 1]) ball(toy, ink, s * 0.159, 0.208, 0.307, 0.036);
  ball(toy, peach, 0, 0.077, 0.3, 0.179, 0.125, 0.063);
  ball(toy, ink, 0, 0.107, 0.358, 0.064, 0.042, 0.032);
  bake(toy);
  return toy;
}

export function ward(parent) {
  const room = group(parent);
  box(room, 0xffd59e, 0, -0.23, 0, 10.94, 0.46, 8.46, 0.212);
  for (let j = -4; j <= 4; j++) box(room, 0xf3bf82, 0, 0.008, j * 0.91, 10.51, 0.01, 0.038);
  box(room, 0xadede5, 0, 2.529, -3.52, 10.76, 5.492, 0.42, 0.198);
  box(room, aqua, 0, 0.836, -3.265, 10.59, 1.691, 0.199, 0.095);
  box(room, white, 0, 1.69, -3.125, 10.617, 0.103, 0.234, 0.05);
  // A picture window and a potted flower.
  box(room, white, -2.794, 3.369, -3.252, 3.578, 2.835, 0.245, 0.112);
  box(room, glass, -2.794, 3.369, -3.119, 3.23, 2.552, 0.111, 0.054);
  ball(room, sun, -3.696, 3.977, -3.028, 0.418, 0.416, 0.07);
  for (let j = -1; j <= 1; j++)
    ball(room, white, -1.96 + 0.293 * j, 3.327, -3.019, 0.335, j ? 0.156 : 0.318, 0.095);
  box(room, white, -2.794, 3.369, -2.962, 0.089, 2.676, 0.102);
  box(room, white, -2.794, 1.961, -2.965, 3.839, 0.166, 0.557, 0.081);
  cyl(room, coral, -3.794, 2.301, -2.83, 0.231, 0.526, 1.38);
  cyl(room, 0x43a554, -3.794, 2.82, -2.83, 0.044, 0.574);
  for (let i = 0; i < 6; i++)
    ball(
      room,
      white,
      -3.794 + 0.207 * Math.cos(i * 1.047),
      3.146 + 0.207 * Math.sin(i * 1.047),
      -2.806,
      0.139,
    );
  ball(room, sun, -3.794, 3.146, -2.724, 0.161);
  box(room, white, 2.849, 3.412, -3.03, 3.161, 2.118, 0.526, 0.226);
  box(room, ink, 2.849, 3.412, -2.758, 2.854, 1.811, 0.135, 0.067);
  const trace = [
    [1.66, 3.32],
    [2, 3.32],
    [2.23, 3.69],
    [2.52, 2.908],
    [2.848, 4],
    [3.06, 3.32],
    [3.24, 3.32],
  ];
  for (let j = 1; j < trace.length; j++) {
    const [x, y] = trace[j - 1],
      [u, v] = trace[j];
    box(
      room,
      mint,
      (x + u) / 2,
      (y + v) / 2,
      -2.648,
      Math.hypot(u - x, v - y) + 0.045,
      0.078,
      0.037,
    ).rotation.z = Math.atan2(v - y, u - x);
  }
  // Bed, quilt, floor rug and bedside trolley.
  ball(room, 0x73d8d2, 0, 0.032, 0.66, 4.12, 0.026, 2.29);
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) cyl(room, wood, s * 1.289, 0.433, d * 1.098, 0.113, 0.804);
    box(room, white, s * 1.41, 1.06, 0, 0.12, 0.518, 2.743, 0.055);
  }
  box(room, aqua, 0, 0.703, 0, 3.08, 0.293, 2.95, 0.128);
  box(room, white, 0, 1.521, -1.262, 3.062, 1.945, 0.247, 0.118);
  box(room, 0x8ccefe, 0, 1.74, -0.88, 2.666, 1.321, 0.514, 0.204);
  box(room, white, 0, 1.006, 0, 2.942, 0.445, 2.893, 0.187);
  box(room, 0x57b8ed, 0, 1.223, 0.941, 2.827, 0.212, 0.964, 0.105);
  for (let i = -3; i <= 3; i++) box(room, white, 0.386 * i, 1.321, 0.932, 0.126, 0.025, 0.91);
  box(room, white, 3.052, 0.671, 0.121, 2.074, 1.29, 1.717, 0.137);
  box(room, aqua, 3.052, 1.363, 0.121, 2.193, 0.175, 1.856, 0.084);
  cross(room, 3.052, 0.746, 0.979, 0.675);
  bake(room);
  const pulse = group(parent, 3.73, 3.409, -2.62);
  for (const s of [-1, 1])
    ball(pulse, coral, 0.124 * s, 0, 0, 0.215, 0.333, 0.113).rotation.z = -0.693 * s;
  bake(pulse);
  const scope = group(parent);
  hoop(scope, ink, 0, 0, 0, 0.382, 0.056);
  for (const s of [-1, 1]) ball(scope, blue, 0.34 * s, 0.221, 0, 0.092);
  box(scope, ink, 0.232, -0.454, 0, 0.68, 0.09, 0.092).rotation.z = -0.504;
  for (const [size, z, c] of [
    [0.24, 0, ink],
    [0.182, 0.079, white],
  ])
    cyl(scope, c, 0.54, -0.6, z, size, 0.11).rotation.x = Math.PI / 2;
  bake(scope);
  const plaster = group(parent);
  box(plaster, 0xff9e3f, 0, 0, 0, 0.784, 0.319, 0.127, 0.062);
  box(plaster, white, 0, 0, 0.066, 0.312, 0.249, 0.039, 0.016);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) ball(plaster, wood, 0.262 * s, 0.055 * t, 0.062, 0.026);
  bake(plaster);
  const cool = group(parent);
  box(cool, 0x32bdfa, 0, 0, 0, 1.185, 0.391, 0.256, 0.127);
  for (let i = 0; i < 3; i++)
    box(cool, white, 0, 0, 0.126, 0.048, 0.325, 0.044).rotation.z = (i * Math.PI) / 3;
  bake(cool);
  return { pulse, scope, plaster, cool, bear: teddy(parent) };
}
