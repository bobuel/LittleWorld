import { group, box, cyl, ball, bake, ink, white, sun, glass, shadow } from "../src/toys.js";
import { clamp } from "../src/routes.js";

// The same articulated toy is used at the work site and in miniature on the map.
export function excavator(parent) {
  const root = group(parent);
  shadow(root, 0, 0, 4.15, 2.42);
  const tracks = group(root);
  for (const s of [-1, 1]) {
    box(tracks, ink, 0, 0.447, 0.77 * s, 3.53, 0.86, 0.49, 0.24);
    for (let j = -2; j <= 2; j++) {
      cyl(tracks, 0x5b7184, j * 0.643, 0.452, 1.021 * s, 0.323, 0.082).rotation.x = Math.PI / 2;
      cyl(tracks, sun, j * 0.643, 0.452, 1.076 * s, 0.176, 0.084).rotation.x = Math.PI / 2;
    }
    for (let j = -6; j <= 6; j++)
      box(tracks, 0x394866, j * 0.238, 0.825, 0.77 * s, 0.142, 0.12, 0.538, 0.026);
  }
  cyl(tracks, ink, 0, 0.918, 0, 1.03, 0.343);
  bake(tracks);
  const cab = group(root),
    body = group(cab);
  box(body, 0xf09513, -0.263, 1.224, 0, 2.999, 0.55, 1.945, 0.153);
  box(body, sun, -1.307, 1.694, 0, 0.861, 0.864, 1.864, 0.141);
  for (let i = 0; i < 3; i++) box(body, ink, -1.56 + 0.19 * i, 1.727, 0.942, 0.081, 0.374, 0.035);
  box(body, ink, -0.445, 1.509, 0.302, 1.142, 0.198, 1.047, 0.065);
  box(body, glass, -0.5, 2.221, -0.547, 1.526, 1.574, 0.111, 0.053);
  for (let s of [-1, 1]) {
    box(body, sun, -0.455 + s * 0.796, 2.178, 0.818, 0.146, 1.568, 0.134, 0.043);
    box(body, ink, -0.455 + s * 0.796, 2.178, -0.57, 0.17, 1.568, 0.149);
  }
  box(body, ink, -0.44, 2.959, 0.122, 1.892, 0.16, 1.723, 0.07);
  box(body, sun, -0.44, 3.082, 0.122, 1.997, 0.19, 1.814, 0.083);
  cyl(body, 0xfa5433, -0.963, 3.296, 0.165, 0.147, 0.278);
  box(body, sun, -0.422, 1.61, 0.862, 1.728, 0.61, 0.135, 0.06);
  for (const s of [-1, 1]) {
    ball(body, ink, -0.423 + s * 0.325, 1.707, 0.945, 0.059, 0.096, 0.035);
    ball(body, white, -0.448 + s * 0.325, 1.747, 0.98, 0.019);
  }
  for (let i = -3; i <= 3; i++)
    ball(body, ink, -0.422 + 0.065 * i, 1.505 + 0.009 * i * i, 0.947, 0.039, 0.032, 0.027);
  bake(body);
  const seat = group(cab, -0.437, 1.264, 0.36);
  const pivot = group(cab, 0.467, 1.561, -0.18);
  const boom = group(pivot),
    stick = group(boom, 2.74, 0, 0),
    scoop = group(stick, 2.36, 0, 0);
  function link(o, len, w) {
    const rigid = group(o);
    box(rigid, sun, len / 2, 0, 0, len + 0.27, w, 0.434, 0.106);
    box(rigid, ink, len * 0.36, 0.036, 0.255, len * 0.51, 0.154, 0.12, 0.051);
    box(rigid, white, len * 0.712, 0.038, 0.255, len * 0.262, 0.087, 0.074);
    for (const x of [0, len]) {
      cyl(rigid, 0xf19615, x, 0, 0, w * 0.578, 0.549).rotation.x = Math.PI / 2;
      cyl(rigid, ink, x, 0, 0, w * 0.328, 0.578).rotation.x = Math.PI / 2;
      cyl(rigid, white, x, 0, 0, w * 0.166, 0.601).rotation.x = Math.PI / 2;
    }
    bake(rigid);
  }
  link(boom, 2.74, 0.483);
  link(stick, 2.36, 0.36);
  const shell = group(scoop);
  box(shell, ink, 0.16, -0.29, 0, 0.212, 0.782, 1.102, 0.068);
  box(shell, ink, -0.291, -0.608, 0, 1.023, 0.2, 1.1, 0.063);
  for (const s of [-1, 1])
    box(shell, 0x455973, -0.19, -0.38, s * 0.534, 0.85, 0.5, 0.114, 0.054).rotation.z = 0.245;
  for (let j = -1; j <= 1; j++) box(shell, sun, -0.887, -0.608, j * 0.36, 0.288, 0.12, 0.18, 0.037);
  bake(shell);
  const dirt = group(scoop, -0.383, -0.316, 0);
  ball(dirt, 0xb4743e, 0, 0, 0, 0.45, 0.33, 0.49);
  ball(dirt, 0xe2a053, 0.05, 0.201, -0.125, 0.29, 0.188, 0.3);
  bake(dirt);
  dirt.visible = false;
  function reach(radius, height, yaw, tilt) {
    cab.rotation.y = -yaw;
    const x = radius - 0.467,
      y = height - 1.561;
    const elbow = -Math.acos(
      clamp((x * x + y * y - 2.74 ** 2 - 2.36 ** 2) / (2 * 2.74 * 2.36), -1, 1),
    );
    const shoulder =
      Math.atan2(y, x) - Math.atan2(2.36 * Math.sin(elbow), 2.74 + 2.36 * Math.cos(elbow));
    boom.rotation.z = shoulder;
    stick.rotation.z = elbow;
    scoop.rotation.z = tilt - shoulder - elbow;
  }
  return { root, seat, reach, dirt };
}
