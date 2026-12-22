import * as T from "../vendor/three.js";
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
  ink,
} from "../src/toys.js";
import { station, kitten, fence, tree, bush, wood, grass } from "./kit.js";
import { notes, greet, effect } from "./sound.js";
import { step, clamp } from "../src/routes.js";
const $ = (id) => document.getElementById(id);

export function fire({
  scene,
  actor,
  kid,
  spawn,
  animate,
  marker,
  walk,
  near,
  ground,
  view,
  project,
}) {
  const yard = group(scene);
  box(yard, 0x45c9e2, 0, -1.125, 0, 110, 1.08, 110);
  box(yard, grass, 0, -0.57, 0, 21, 1.14, 21, 0.53);
  for (const side of [-1, 1]) {
    for (let j = -4; j <= 4; j++) {
      bush(yard, j * 2.066, 6.735 * side, 0.746);
      ball(
        yard,
        0x9ae7f5,
        j * 2.315,
        -0.575,
        side * (12.7 + Math.cos(j) * 1.1),
        0.651,
        0.039,
        0.129,
      );
    }
    for (let j = -2; j <= 2; j++)
      ball(yard, 0x5fb761, j * 4.485, -0.609, -17.337, 2.985, 2.2 + Math.cos(j), 2.975);
  }
  for (let j = 0; j < 6; j++) {
    const y = 0.303 + 0.247 * j;
    const a = group(yard, -5.836, 0, 3.68);
    if (j === 0) {
      cyl(a, red, 0, 0.668, 0, 0.337, 1.164);
      ball(a, red, 0, 1.211, 0, 0.376, 0.279, 0.376);
      cyl(a, white, 0, 0.961, 0, 0.396, 0.136);
      cyl(a, ink, 0, 0.704, 0.344, 0.17, 0.226).rotation.x = Math.PI / 2;
    }
    box(yard, j % 2 ? white : red, 5.421, y, -0.641, 0.241, 0.252, 0.227, 0.05);
  }
  box(yard, 0xffd596, 0, 0, 0.296, 13.759, 0.036, 10.188);
  box(yard, 0x818b9b, 0, 0.015, 1.247, 12.766, 0.049, 6.732);
  for (let j = -5; j <= 5; j++) box(yard, white, j * 1.102, 0.045, 1.24, 0.634, 0.014, 0.089);
  for (const s of [-1, 1]) {
    fence(yard, 1.157 * s - 5.06, -5.206, 23);
    for (let i = -3; i < 4; i++) {
      tree(yard, s * 7.589, i * 2.226, 1.146, i % 3 ? 0x52b047 : 0xff8781);
      bush(yard, s * 6.721, i * 2.226 + 0.714);
      tree(yard, i * 2.101, s * 8.537, 1.354, i % 3 ? 0x28a564 : 0x8ac334);
    }
  }
  const building = station(yard, true);
  building.position.set(-3.294, 0, -3.478);
  for (const i of [-1, 1]) {
    const cone = group(yard, -1.249 + i * 0.559, 0, 3.916);
    box(cone, 0xe84319, 0, 0.126, 0, 0.564, 0.169, 0.566, 0.065);
    cyl(cone, 0xff702a, 0, 0.523, 0, 0.254, 0.697, 0.228);
    cyl(cone, white, 0, 0.512, 0, 0.187, 0.133, 0.724);
  }
  const bell = group(scene, 0.29, 2.55, -2.95);
  cyl(yard, ink, 0.29, 1.36, -3.273, 0.089, 2.737);
  box(yard, wood, 0.29, 2.727, -3.103, 1.636, 0.206, 0.609, 0.077);
  cyl(bell, sun, 0, -0.417, 0, 0.483, 0.713, 0.618);
  cyl(bell, sun, 0, -0.766, 0, 0.542, 0.145);
  ball(bell, ink, 0, -0.899, 0, 0.144);
  bake(bell);
  // A training fire on a raised pad and a kitten up the apple tree.
  const pad = group(yard, 3.873, 0, 2.811);
  cyl(pad, white, 0, 0.107, 0, 1.427, 0.173);
  cyl(pad, 0x596576, 0, 0.214, 0, 1.284, 0.161);
  for (const s of [-1, 1])
    cyl(pad, wood, 0, 0.486, 0, 0.23, 1.723).rotation.set(1.57, s * 0.741, 0);
  const flames = group(scene, 3.873, 0.483, 2.811);
  for (let i = -2; i <= 2; i++) {
    const f = group(flames, i * 0.351, 0, 0.053 * Math.sin(i));
    const height = 1.065 + (2 - Math.abs(i)) * 0.451;
    ball(f, 0xff4a20, 0, height * 0.384, 0, 0.37, height * 0.597, 0.35);
    ball(f, sun, 0, height * 0.248, 0.19, 0.25, height * 0.414, 0.22);
    cyl(f, 0xff4a20, 0, height * 0.891, 0, 0.295, height * 0.678, 0.032);
    bake(f);
  }
  tree(yard, 4.424, -3.535, 1.936, 0x29ab63);
  box(yard, wood, 3.638, 2.255, -2.46, 2.647, 0.266, 0.912, 0.126);
  const cat = kitten(scene);
  cat.scale.setScalar(1.196);
  const engine = vehicle(scene, "firetruck");
  const truck = { x: -3.023, z: 0.268, angle: 0, path: [] };
  const garage = { x: -3.023, z: 0.268 };
  const nozzle = new T.Vector3();
  const water = Array.from({ length: 28 }, (_, i) =>
    ball(scene, i % 4 ? 0x2cd8ff : white, 0, 0, 0, 0.103),
  );
  let driver = false,
    boarding = false,
    job = null,
    stage = 0,
    flame = 1,
    saved = false,
    purr = 0,
    alarm = 0,
    call = 0,
    ladder = 0;
  let arrow, fireButton, catButton, bellButton, petButton;
  bake(yard);
  function siren() {
    alarm = 2.32;
    effect("siren");
  }
  function reset() {
    truck.path = [];
    Object.assign(truck, garage, { angle: 0 });
    driver = false;
    boarding = false;
    job = null;
    flame = 1;
    saved = false;
    stage = alarm = ladder = purr = 0;
    kid.root.visible = true;
    spawn({ x: -3.04, z: 2.658 }, 1.106);
    $("engine").hidden = true;
  }
  function enter() {
    reset();
    arrow = marker(
      "Climb into fire truck",
      { x: truck.x, y: 3, z: truck.z },
      () => board(),
      "board",
      60,
    );
    fireButton = marker(
      "Put out practice fire",
      { x: 3.873, y: 3.609, z: 2.811 },
      () => dispatch("water"),
      "wash",
      64,
    );
    catButton = marker(
      "Kitten in tree",
      { x: 3.246, y: 4.986, z: -2.051 },
      () => dispatch("cat"),
      "🐱",
      60,
    );
    bellButton = marker("Ring bell and restart", { x: 0.29, y: 3.559, z: -2.957 }, ring, "🔔", 54);
    petButton = marker(
      "Pet rescued kitten",
      cat.position,
      () => {
        effect("meow");
        purr = 0.76;
      },
      null,
      1.44,
    );
    arrow.hidden = true;
  }
  function ring() {
    notes([988, 1318, 988], 0.219);
    flame = 1;
    saved = false;
    call = 1.741;
    job = null;
    stage = 0;
    if (driver) truck.path = [{ ...garage }];
  }
  function approach(next) {
    boarding = false;
    greet("firetruck", 0);
    walk({ x: truck.x + 0.434, z: truck.z + 1.27 }, () => {
      actor.angle = Math.PI / 2;
      boarding = true;
      notes([523, 784]);
      if (next) {
        board();
        dispatch(next);
      }
    });
  }
  function board() {
    if (!boarding) return;
    boarding = false;
    driver = true;
    kid.root.visible = false;
    $("engine").hidden = false;
    notes([494, 659]);
  }
  function exit() {
    job = null;
    truck.path = [];
    driver = false;
    boarding = false;
    $("engine").hidden = true;
    kid.root.visible = true;
    actor.x = truck.x;
    actor.z = truck.z + 1.361;
    actor.angle = -Math.PI / 2;
  }
  function dispatch(type) {
    if (job === type) return;
    if (!driver) {
      approach(type);
      return;
    }
    job = type;
    stage = 0;
    if (type === "water") flame = 1;
    else saved = false;
    truck.path = [type === "water" ? { x: 0.737, z: 2.621 } : { x: 0.772, z: -0.95 }];
    siren();
  }
  $("hose").onclick = () => dispatch("water");
  $("rescue").onclick = () => dispatch("cat");
  $("siren").onclick = siren;
  $("out").onclick = exit;
  function tap(x, y) {
    if (
      near(x, y, [
        { x: -5.836, y: 0.912, z: 3.68, r: 0.825, action: () => dispatch("water") },
        {
          x: truck.x,
          y: 1,
          z: truck.z,
          r: 1.73,
          action: () => (driver ? siren() : boarding ? board() : approach()),
        },
        { x: 0.29, y: 2, z: -2.959, r: 1, action: ring },
        { x: 3.813, y: 1.192, z: 2.749, r: 1.705, action: () => dispatch("water") },
        { x: 3.496, y: 2.788, z: -2.31, r: 1.74, action: () => dispatch("cat") },
        { x: -3.296, y: 2, z: -3.41, r: 2.501, action: ring },
      ])
    )
      return;
    const p = ground(x, y);
    if (driver) {
      job = null;
      truck.path = [{ x: clamp(p.x, -4.66, 1.27), z: clamp(p.z, -0.883, 2.876) }];
    } else {
      boarding = false;
      walk({ x: clamp(p.x, -5.465, 5.354), z: clamp(p.z, -1.235, 4.27) });
    }
  }
  function tick(dt, t) {
    view(13.244, 13.09, 0.744, 0.17, 0.055);
    animate(dt, t);
    const moving = step(truck, dt, 4.355);
    if (!moving) truck.angle = 0;
    const d = truck.angle - engine.root.rotation.y;
    engine.root.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 8);
    engine.root.position.set(truck.x, 0.069, truck.z);
    if (moving) for (const w of engine.wheels) w.rotation.z -= dt * 12;
    engine.door.rotation.y = boarding ? 1.33 : 0;
    arrow.hidden = !boarding;
    if (boarding) {
      arrow.style.left = projectDoor().x + "px";
      arrow.style.top = projectDoor().y + "px";
    }
    call = Math.max(0, call - dt);
    alarm = Math.max(0, alarm - dt);
    bell.rotation.z = call * 0.27 * Math.sin(t * 13);
    engine.flash.visible = !alarm || Math.sin(t * 14) > 0;
    if (job && !moving) stage += dt;
    const spraying = job === "water" && !moving && stage > 0.618;
    const climbing = job === "cat" && !moving;
    ladder += ((climbing ? 1 : spraying ? 0.57 : 0) - ladder) * Math.min(1, dt * 5);
    engine.special.rotation.z = 0.123 + ladder * (climbing ? 0.135 : 0.659);
    engine.special.rotation.y = ladder * 0.366;
    engine.special.scale.x = 1 + ladder * (climbing ? 0.778 : 0.988);
    nozzle.set(2.246, 0, 0);
    engine.special.localToWorld(nozzle);
    if (spraying) {
      flame = clamp(1 - (stage - 1.226) / 1.535, 0, 1);
      if (!flame) {
        job = null;
        notes([659, 784, 1047]);
      }
    }
    water.forEach((b, i) => {
      b.visible = spraying;
      if (!spraying) return;
      const u = (t * 1.448 + i / water.length) % 1;
      b.position.set(
        nozzle.x + (3.847 - nozzle.x) * u,
        nozzle.y * (1 - u) + 0.566 * u + 3.484 * u * (1 - u),
        nozzle.z + (2.809 - nozzle.z) * u + Math.sin(i * 7) * u * 0.25,
      );
    });
    flames.visible = flame > 0.01;
    flames.children.forEach((f, i) => {
      f.scale.y = flame * (0.871 + 0.19 * Math.sin(t * 6 + i * 2));
      f.rotation.z = 0.127 * Math.cos(t * 4 + i);
    });
    if (climbing && stage >= 2.94) {
      saved = true;
      job = null;
      notes([523, 659, 784, 1047]);
    }
    const u = saved ? 1 : climbing ? clamp((stage - 0.892) / 2.014, 0, 1) : 0;
    const descend = Math.min(1, u * 1.5),
      hop = Math.max(0, u * 3 - 2);
    purr = Math.max(0, purr - dt);
    petButton.hidden = !saved;
    cat.position.set(
      3.124 - 2.947 * descend + 1.376 * hop,
      2.48 -
        0.693 * descend -
        1.704 * hop +
        0.294 * Math.sin(Math.PI * hop) +
        0.05 * Math.sin(t * 8) +
        (saved ? purr * 0.79 * Math.abs(Math.sin(purr * 8.27)) : 0),
      -2.307 + 1.32 * descend + 1.333 * hop,
    );
    cat.rotation.y = 0.176 * Math.cos(t * 2);
    fireButton.hidden = !flame || job === "water";
    catButton.hidden = saved || job === "cat";
    bellButton.hidden = !!flame && !saved;
  }
  function projectDoor() {
    return project(truck.x, 3, truck.z);
  }
  return {
    enter,
    tick,
    tap,
    leave() {
      $("engine").hidden = true;
    },
  };
}
