import { group, ball, box, cyl, white, red, sun, glass, aqua } from "../src/toys.js";
import { wood } from "./kit.js";
export function canopy(o, width, y, z) {
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? white : red,
      w = width / 11;
    box(o, c, i * w, y, z, w + 0.011, 0.174, 1.241, 0.072).rotation.x = 0.363;
    box(o, c, i * w, y - 0.343, z + 0.546, w + 0.012, 0.441, 0.167, 0.079);
    ball(o, c, i * w, y - 0.495, z + 0.546, w * 0.498, 0.139, 0.083);
  }
}
export function market(o) {
  box(o, 0xffad69, 0, 1.409, 0, 4.524, 2.887, 2.516, 0.187);
  box(o, white, 0, 2.899, 0, 4.735, 0.271, 2.795, 0.088);
  box(o, 0xdd3934, 0, 3.104, 0, 4.694, 0.32, 2.773, 0.104);
  box(o, glass, 0, 1.289, 1.239, 4.091, 2.036, 0.135, 0.063);
  for (const x of [-1.88, -0.565, 0.565, 1.88]) box(o, white, x, 1.311, 1.346, 0.123, 2.279, 0.149);
  canopy(o, 4.89, 2.613, 1.611);
  for (const s of [-1, 1]) {
    box(o, wood, s * 1.393, 0.447, 1.707, 1.47, 0.838, 0.802, 0.125);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        ball(
          o,
          s > 0 ? 0x65be35 : sun,
          1.393 * s + i * 0.404,
          0.927 + 0.05 * Math.abs(i),
          1.707 + j * 0.263,
          0.209,
        );
  }
  ball(o, red, -0.214, 3.689, 0.573, 0.593, 0.652, 0.58);
  ball(o, red, 0.214, 3.689, 0.573, 0.593, 0.652, 0.58);
  cyl(o, wood, 0, 4.312, 0.573, 0.075, 0.518);
  ball(o, 0x43ac39, 0.308, 4.467, 0.573, 0.395, 0.15, 0.209).rotation.z = 0.493;
}
