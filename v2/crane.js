import { group, box, ball, cyl, bake, ink, sun, red, white, blue, glass } from "../src/toys.js";

export function tower(scene) {
  const x = 4.73,
    z = -2.942;
  const mast = group(scene, x, 0, z);
  box(mast, 0x698495, 0, 0.227, 0, 2.19, 0.442, 2.186, 0.163);
  box(mast, sun, 0, 0.505, 0, 1.79, 0.196, 1.789, 0.066);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) box(mast, sun, 0.541 * s, 3, 0.541 * t, 0.162, 5.52, 0.159);
    for (let i = 0; i < 5; i++) {
      const y = 1.024 + i * 1.026;
      box(mast, 0xff9e14, 0, y, 0.541 * s, 1.56, 0.12, 0.12).rotation.z = i % 2 ? 0.766 : -0.766;
      box(mast, 0xff9e14, 0.541 * s, y, 0, 0.12, 0.12, 1.56).rotation.x = i % 2 ? 0.766 : -0.766;
    }
  }
  cyl(mast, ink, 0, 5.678, 0, 0.873, 0.272);
  box(mast, blue, 0, 3.08, 0.972, 1.987, 0.365, 1.575, 0.113);
  box(mast, glass, 0, 3.991, 0.429, 1.872, 1.698, 0.201, 0.093);
  for (const s of [-1, 1]) box(mast, blue, s * 0.831, 3.985, 1.607, 0.112, 1.712, 0.128);
  box(mast, white, 0, 4.893, 1.019, 2.107, 0.195, 1.728, 0.081);
  box(mast, blue, 0, 3.353, 1.68, 1.874, 0.486, 0.165, 0.071);
  for (let i = 0; i < 9; i++) box(mast, ink, 0.67, 0.653 + i * 0.278, 0.629, 0.457, 0.074, 0.131);
  bake(mast);
  const turn = group(scene, x, 5.957, z);
  box(turn, sun, 0.661, 0, 0, 3.157, 0.492, 0.775, 0.054);
  box(turn, blue, 2.005, -0.182, 0, 1.065, 0.954, 1.006, 0.091);
  for (let i = 0; i < 3; i++)
    box(turn, white, 1.699 + i * 0.317, -0.054, 0.516, 0.133, 0.449, 0.047);
  box(turn, sun, 0, 0.592, 0, 0.775, 1.106, 0.644, 0.056);
  ball(turn, red, 0, 1.24, 0, 0.186);
  bake(turn);
  const boom = group(turn);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 11; j++)
      box(boom, 0xf89c15, -0.418 - j * 0.835, 0.246, side * 0.297, 1.041, 0.114, 0.109).rotation.z =
        j % 2 ? 0.61 : -0.61;
    for (const h of [0, 0.561]) box(boom, sun, -4.615, h, side * 0.297, 9.327, 0.156, 0.156);
  }
  bake(boom);
  const pulley = group(turn);
  box(pulley, red, 0, 0.147, 0, 0.689, 1.029, 0.855, 0.085);
  cyl(pulley, white, 0, 0.179, 0, 0.192, 0.943).rotation.x = Math.PI / 2;
  bake(pulley);
  const cable = cyl(pulley, ink, 0, 0, 0, 0.046, 1);
  const magnet = group(pulley);
  box(magnet, ink, 0, 0.09, 0, 1.041, 0.177, 0.722, 0.052);
  box(magnet, sun, 0, 0.296, 0, 0.84, 0.322, 0.65, 0.054);
  for (const i of [-1, 0, 1])
    box(magnet, ink, i * 0.242, 0.288, 0.33, 0.095, 0.31, 0.031).rotation.z = -0.4;
  bake(magnet);
  const seat = group(mast, 0, 2.943, 1.229);
  function aim(point) {
    const dx = x - point.x,
      dz = point.z - z;
    const length = Math.hypot(dx, dz),
      drop = turn.position.y - point.y;
    turn.rotation.y = Math.atan2(dz, dx);
    boom.scale.x = (length + 0.34) / 9.23;
    pulley.position.x = -length;
    magnet.position.y = -drop;
    cable.scale.y = drop;
    cable.position.y = -drop / 2;
  }
  return { seat, aim };
}
