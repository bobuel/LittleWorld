import { moonDisk } from "./moon.js";
import {
  group,
  box,
  ball,
  cyl,
  hoop,
  bake,
  vehicle,
  white,
  red,
  blue,
  sun,
  aqua,
  ink,
  glass,
} from "../src/toys.js";
import { kitten, wood } from "./kit.js";
import { clamp } from "../src/routes.js";
import { icon } from "./pictures.js";
import { effect } from "./sound.js";

export function home({
  scene,
  actor,
  light,
  key,
  kid,
  spawn,
  animate,
  marker,
  walk,
  near,
  ground,
  view,
}) {
  const room = group(scene),
    floor = group(scene);
  scene.background.set(0xfdd69c);
  const skyDecor = group(scene);
  for (const side of [-1, 1])
    for (let i = -3; i <= 3; i++) {
      const cloud = group(
        skyDecor,
        i * 4.83,
        side === -1 ? 3.916 : 0,
        side * (9.354 + 1.692 * Math.sin(i * 2.761)),
      );
      for (let j = -1; j <= 1; j++)
        ball(cloud, white, j * 0.726, 0, 0, 0.987, j ? 0.525 : 1.062, 0.764);
    }
  bake(skyDecor);
  // Open-front dollhouse bedroom.
  box(floor, 0xc57545, 0, -0.412, 0.37, 12.21, 0.636, 10.736, 0.255);
  for (let j = 0; j < 14; j++)
    box(floor, j % 2 ? 0xffcf86 : 0xffc178, 0, -0.068, -4.406 + 0.736 * j, 12, 0.132, 0.74, 0.051);
  box(room, 0x81dbcf, 0, 2.805, -4.71, 12.246, 5.743, 0.436, 0.105);
  for (const s of [-1, 1]) {
    box(room, 0x62b9c7, 5.976 * s, 1.8, -0.441, 0.313, 3.67, 8.286, 0.129);
    box(room, white, 5.976 * s, 3.7, -0.441, 0.424, 0.192, 8.292, 0.089);
    box(room, white, 5.76 * s, 0.281, -0.441, 0.176, 0.55, 8.145);
  }
  box(room, white, 0, 0.282, -4.473, 12.051, 0.553, 0.188);
  box(room, white, 0, 5.717, -4.71, 12.39, 0.212, 0.521, 0.096);
  for (let i = -7; i <= 7; i++)
    box(room, 0x54c7bb, i * 0.795, 0.914, -4.468, 0.659, 0.764, 0.126, 0.061);
  // Window changes with the bedside lamp.
  box(room, white, -0.6, 3.625, -4.413, 4.18, 3.115, 0.296, 0.137);
  const sky = box(scene, glass, -0.6, 3.625, -4.246, 3.838, 2.762, 0.061);
  sky.material = sky.material.clone();
  const daylight = ball(scene, sun, 0.245, 4.208, -4.165, 0.455, 0.455, 0.066);
  daylight.material = daylight.material.clone();
  daylight.material.emissive.set(0xffc320);
  const moon = moonDisk(scene, 0.95);
  moon.disk.position.copy(daylight.position);
  const stars = group(scene);
  for (let j = 0; j < 10; j++)
    ball(stars, white, -2.242 + j * 0.343, 3.043 + Math.sin(j * 2.35) * 0.537, -4.125, 0.069);
  box(room, white, -0.6, 3.625, -4.029, 0.154, 2.927, 0.162);
  box(room, white, -0.6, 3.625, -4.029, 3.83, 0.142, 0.162);
  box(room, white, -0.6, 2.104, -4.126, 4.442, 0.21, 0.655, 0.094);
  for (const i of [-1, 1])
    for (let k = 0; k < 3; k++) {
      cyl(
        room,
        k % 2 ? 0xff986c : 0xf95b50,
        -0.6 + i * (1.733 + k * 0.293),
        3.638,
        -3.943,
        0.198,
        3.206,
      );
    }
  // Low wooden bed, pillow and a patchwork quilt.
  const bed = group(room, -3.721, 0, -1.726);
  box(bed, wood, 0, 0.47, 0, 2.832, 0.417, 4.44, 0.132);
  box(bed, wood, 0, 1.045, -2.109, 2.842, 1.878, 0.267, 0.116);
  box(bed, white, 0, 0.841, 0, 2.755, 0.44, 4.286, 0.213);
  box(bed, 0xffefbb, 0, 1.203, -1.417, 2.211, 0.453, 0.989, 0.218);
  box(bed, blue, 0, 1.036, 0.636, 2.823, 0.534, 3.096, 0.235);
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 3; j++)
      box(
        bed,
        (i + j) % 2 ? 0x64c8f3 : 0x358edc,
        i * 0.868,
        1.304,
        -0.104 + j * 0.762,
        0.842,
        0.034,
        0.733,
        0.015,
      );
  box(bed, white, 0, 1.196, -0.586, 2.868, 0.314, 0.439, 0.15);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) cyl(bed, wood, 1.161 * i, 0.317, 1.892 * j, 0.112, 0.623);
  // Lamp and books.
  box(room, 0xff9251, 3.229, 0.741, -3.238, 3.593, 1.475, 1.474, 0.114);
  for (let i = -1; i <= 1; i++) {
    box(room, 0xffc15a, 3.225 + 1.146 * i, 0.737, -2.469, 1.051, 1.143, 0.16, 0.077);
    ball(room, white, 3.225 + 1.146 * i, 0.928, -2.344, 0.111);
    box(
      room,
      [red, blue, aqua][i + 1],
      3.905,
      1.817 + i * 0.213,
      -3.349,
      1.316,
      0.191,
      0.834,
      0.047,
    );
  }
  cyl(room, ink, 2.29, 1.565, -3.206, 0.369, 0.166);
  cyl(room, ink, 2.29, 2.024, -3.206, 0.083, 1.017);
  const lamp = cyl(scene, sun, 2.29, 2.784, -3.206, 0.717, 0.877, 0.661);
  lamp.material = lamp.material.clone();
  cyl(room, white, 2.29, 2.348, -3.206, 0.73, 0.082);
  const blocks = [red, sun, aqua].map((paint) =>
    box(scene, paint, 0, 0, -0.865, 0.666, 0.666, 0.666, 0.067),
  );
  let tower = false,
    stacking = 0;
  function stack() {
    if (stacking > 0) return;
    tower = !tower;
    stacking = 0.84;
    effect("clunk");
  }
  const rug = cyl(floor, 0xe55450, 0, 0.02, 1.448, 3.389, 0.049);
  rug.scale.z *= 0.591;
  const trim = hoop(floor, white, 0, 0.046, 1.448, 3.036, 0.053);
  trim.rotation.x = -Math.PI / 2;
  trim.scale.y = 0.575;
  bake(room);
  bake(floor);
  const track = group(scene);
  for (const r of [0.87, 1.117]) {
    const m = hoop(track, wood, 0, 0.073, 3.966, r, 0.052);
    m.rotation.x = -Math.PI / 2;
    m.scale.x = 3.845 / r;
    m.scale.x += r - 1;
  }
  for (let i = 0; i < 32; i++) {
    const a = (Math.PI * i) / 16;
    box(
      track,
      ink,
      Math.cos(a) * 3.84,
      0.064,
      3.966 + Math.sin(a),
      0.451,
      0.078,
      0.115,
    ).rotation.y = -Math.atan2(Math.sin(a) * 3.84, Math.cos(a));
  }
  bake(track);
  const train = vehicle(scene, "train");
  train.root.scale.setScalar(0.502);
  const cat = kitten(scene),
    yarn = ball(scene, sun, 0, 0.267, 0, 0.275);
  const dreams = group(scene);
  for (let i = 0; i < 4; i++) ball(dreams, white, 0.414 * i, 0.511 * i, 0, 0.173 + 0.09 * i);
  bake(dreams);
  let bedMarker,
    night = false,
    sleep = false,
    play = 0,
    running = false,
    phase = 0,
    brightness = 1;
  function toggle() {
    night = !night;
    effect("switch");
  }
  function wake() {
    sleep = false;
    kid.root.rotation.x = 0;
    if (bedMarker) icon(bedMarker, "🌙");
  }
  function nap() {
    if (sleep) {
      wake();
      night = false;
      return;
    }
    walk({ x: -2.716, z: 1.079 }, () => {
      sleep = true;
      icon(bedMarker, "☀️");
      night = true;
      play = 0;
      effect("tap");
    });
  }
  function playCat() {
    wake();
    walk({ x: 0.631, z: 1.331 }, () => {
      play = 4.1;
      actor.angle = 0;
      effect("meow");
    });
  }
  function whistle() {
    running = !running;
    if (running) effect("whistle");
    else effect("switch");
  }
  function enter() {
    spawn({ x: -0.584, z: 1.837 }, 1.131);
    wake();
    play = 0;
    bedMarker = marker("Bed", { x: -3.755, y: 3.97, z: -2.718 }, nap, "🌙", 58);
    marker("Lamp", { x: 2.288, y: 3.991, z: -3.21 }, toggle, "💡", 58);
    marker("Play with kitten", { x: 2.641, y: 0.695, z: 1.746 }, playCat, null, 2.24);
    marker("Stack blocks", { x: 4.15, y: 0.94, z: -0.865 }, stack, null, 2.04);
    marker("Run toy train", train.root.position, whistle, null, 1.89);
  }
  function tap(x, y) {
    if (
      near(x, y, [
        { x: -3.661, y: 1.086, z: -1.537, r: 2.061, action: nap },
        { x: 2.285, y: 2.761, z: -3.206, r: 1.081, action: toggle },
        { x: cat.position.x, y: 0.693, z: cat.position.z, r: 1.324, action: playCat },
        { x: yarn.position.x, y: 0.26, z: yarn.position.z, r: 0.723, action: playCat },
        { x: train.root.position.x, y: 0.564, z: train.root.position.z, r: 1.297, action: whistle },
      ])
    )
      return;
    const p = ground(x, y);
    if (p.z > 2.92 && p.z < 5.77 && Math.abs(p.x) < 4.82) return whistle();
    wake();
    walk({
      x: clamp(p.x, -4.819, 4.777),
      z: clamp(p.z, p.x < -1.808 || p.x > 3 ? 0.998 : -1.772, 2.345),
    });
  }
  function tick(dt, t) {
    view(11.876, 12.793, 0.686, -0.392, 0.022);
    skyDecor.position.x = Math.sin(t * 0.297) * 0.861;
    animate(dt, t);
    if (sleep) {
      kid.root.position.set(-3.68, 1.796, -1.068);
      kid.root.rotation.set(-1.028, 0, 0);
    }
    dreams.visible = sleep;
    dreams.position.set(-3.231, 2.189 + 0.151 * Math.sin(t * 2), -2.283);
    brightness += ((night ? 0.465 : 1) - brightness) * Math.min(dt * 6, 1);
    light.intensity = 1.99 * brightness;
    key.intensity = 2.012 * brightness;
    light.color.set(night ? 0xb5c9ff : 0xfff9ed);
    scene.background.set(night ? 0x263868 : 0xfdd69c);
    sky.material.color.set(night ? 0x4764ae : glass);
    daylight.visible = !night;
    moon.disk.visible = night;
    if (night) moon.refresh();
    lamp.material.emissive.set(night ? 0xffc82f : 0x220800);
    stars.visible = night;

    stacking = Math.max(0, stacking - dt);
    blocks.forEach((cube, i) => {
      // Lift each cube in order. Reverse the order when knocking the tower down.
      const u = clamp((0.84 - stacking - (tower ? i : 2 - i) * 0.17) / 0.5, 0, 1);
      const rise = tower ? u : 1 - u;
      const hop = Math.sin(Math.PI * u);
      cube.position.set(
        3.34 + i * 0.81 + (0.81 - i * 0.81) * rise,
        0.351 + 0.67 * i * rise + hop * (0.32 + 0.36 * i),
        -0.865,
      );
      cube.rotation.z = hop * (1 - i) * 0.47;
    });
    if (running) phase += dt * 1.853;
    train.root.position.set(Math.cos(phase) * 3.847, 0.159, 3.966 + Math.sin(phase));
    train.root.rotation.y = Math.atan2(-Math.cos(phase), -Math.sin(phase) * 3.84);
    play = Math.max(0, play - dt);
    const leap = play ? Math.abs(Math.sin(play * 3.065)) : 0;
    cat.position.set(2.536 - leap * 0.793, 0.068 + leap * 0.58, 1.45);
    cat.rotation.y = play ? -0.746 : 0.25 * Math.sin(t * 1.584);
    yarn.position.set(1.682 + leap * 1.493, 0.315 + 0.566 * leap, 2.039);
  }
  return { enter, tick, tap, leave: wake };
}
