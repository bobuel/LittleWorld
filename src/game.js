import * as T from "../vendor/three.js";
import { town, places } from "./town.js";
import { walk, drive, road, rail, step, clamp, distance, clear } from "./routes.js";
import { person, vehicle, group, ball, hoop, white, glass, sun, blue, red } from "./toys.js";
import { unlock, greet, notes, mute, quiet } from "./audio.js";
import { icon } from "./icons.js";

const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
const loading = $("loading");
function unavailable() {
  loading.textContent = "This town needs WebGL 2. Try opening it in an updated browser.";
  loading.hidden = false;
}
if (!canvas.getContext("webgl2", { antialias: true, alpha: false })) unavailable();
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(40, 1, 0.25, 130);
scene.background = new T.Color(0x9ae0f2);
scene.fog = new T.Fog(0xb8eafb, 32, 66);
const day = new T.HemisphereLight(0xfff9ed, 0xffe2c2, 1.91);
const key = new T.DirectionalLight(0xfff3df, 2.04);
key.position.set(-13, 28, 12);
key.castShadow = true;
Object.assign(key.shadow.camera, { left: -24, right: 24, top: 23, bottom: -23, near: 1, far: 69 });
key.shadow.camera.updateProjectionMatrix();
key.shadow.mapSize.set(1536, 1536);
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.029;
key.shadow.radius = 2;
scene.add(day, key);
const { walls, lights, brushes, foliage, edge } = town(scene);
edge.material.transparent = true;
const start = { x: -5.85, z: 12.38 };
const child = { ...person(scene), ...start, angle: -Math.PI / 2, path: [] };
const initial = [
  ["bus", -5.52, 10, 0],
  ["firetruck", 0, 5.05, -Math.PI / 2],
  ["police", -12, 3, -Math.PI / 2],
  ["truck", -5, -10, 0],
  ["ambulance", 12, 1, -Math.PI / 2],
  ["train", -12, -13, 0],
];
const cars = initial.map(([id, x, z, angle]) => ({
  ...vehicle(scene, id),
  id,
  x,
  z,
  angle,
  path: [],
  open: false,
  count: 0,
  active: 0,
  wash: 0,
  loaded: false,
  turn: 1,
}));
const train = cars.at(-1);
const people = [person(scene, red, blue, 0xa55e37), person(scene, 0x41be73, sun)];
people.forEach((p, i) => {
  p.root.scale.setScalar(0.76);
  p.root.position.set(4.696 + i * 0.87, 0.089, -2.146);
});
const ring = hoop(scene, new T.MeshBasicMaterial({ color: 0xfffa7e }), 0, 0.167, 0, 0.55, 0.076);
ring.rotation.x = -Math.PI / 2;
const halo = hoop(scene, new T.MeshBasicMaterial({ color: 0xffffb9 }), 0, 0.133, 0, 1, 0.046);
halo.rotation.x = -Math.PI / 2;
const particles = [],
  dust = group(scene);
for (let j = 0; j < 34; j++) {
  const m = ball(dust, [0xacefff, white, glass, sun][j % 4], 0, 0, 0, 0.116);
  m.castShadow = false;
  m.visible = false;
  particles.push(m);
}
let next = 0;
function puff(x, y, z, tint, vx = 0, vy = 1, vz = 0, r = 1, gravity = 0) {
  const b = particles[next++ % particles.length];
  b.position.set(x, y, z);
  b.material = tint;
  b.visible = true;
  b.userData = { vx, vy, vz, r, gravity, life: 1 };
}
const water = new T.MeshBasicMaterial({ color: 0x4bdeff, transparent: true, opacity: 0.82 });
const foam = new T.MeshBasicMaterial({ color: white, transparent: true, opacity: 0.79 });
const star = new T.MeshBasicMaterial({ color: 0xffea39 });
function burst(p) {
  for (let i = 0; i < 14; i++)
    puff(
      p.x,
      1.72,
      p.z,
      i % 2 ? star : foam,
      Math.sin(i * 2.4) * 1.58,
      2 + Math.random() * 2,
      Math.cos(i * 2.4) * 1.53,
      0.94,
      7,
    );
}
let time = 0,
  selected = null,
  ride = null,
  arrival = null,
  overview = false,
  ringAge = 2,
  collect = 0;
let trainRunning = true,
  trainWait = 0,
  focus = { ...start },
  zoom = 0,
  locked = false;
const target = new T.Vector3(),
  ray = new T.Raycaster();
const board = $("board"),
  controls = $("ride"),
  pins = $("pins");
const symbols = {
  bus: "🚍",
  firetruck: "🚒",
  truck: "🚚",
  ambulance: "🚑",
  police: "🚓",
  train: "🚂",
  station: "🚉",
  home: "home",
  park: "park",
  wash: "wash",
  stop: "stop",
};
const actions = {
  bus: "Bus stop",
  firetruck: "Spray water",
  truck: "Move boxes",
  ambulance: "Open rear doors",
  police: "Siren",
  train: "Ride train",
};
for (const id of ["home", "sound", "map", "exit", "horn", "wash", "board"]) icon($(id), id);
function resize() {
  const w = innerWidth,
    h = innerHeight;
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(2000000 / (w * h))));
  renderer.setSize(w, h, false);
}
resize();
addEventListener("resize", resize);
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  locked = true;
  loading.hidden = false;
});
canvas.addEventListener("webglcontextrestored", () => location.reload());
function project(x, y, z) {
  const v = new T.Vector3(x, y, z).project(cam);
  return { x: ((v.x + 1) * innerWidth) / 2, y: ((1 - v.y) * innerHeight) / 2 };
}
function camera(dt) {
  const a = ride || child,
    alpha = 1 - Math.exp(-6 * dt);
  focus.x += (a.x - focus.x) * alpha;
  focus.z += (a.z - focus.z) * alpha;
  zoom += ((overview ? 1 : 0) - zoom) * (1 - Math.exp(-12 * dt));
  const aspect = cam.aspect,
    dist = Math.max(17, Math.min(31, 14.6 / Math.pow(aspect, 0.68))) + (ride ? 2 : 0);
  const tilt = 0.737 + zoom * 0.791,
    az = 0.315 * (1 - zoom),
    d = T.MathUtils.lerp(dist, Math.max(47, 48 / aspect), zoom);
  target.set(focus.x * (1 - zoom), 0.66 * (1 - zoom), (focus.z - 2.34) * (1 - zoom) + zoom);
  cam.far = Math.max(130, d + 70);
  cam.updateProjectionMatrix();
  cam.position
    .set(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt))
    .multiplyScalar(d)
    .add(target);
  cam.lookAt(target);
  cam.updateMatrixWorld();
  scene.fog.near = d + 7;
  scene.fog.far = d + 32;

  edge.material.opacity = zoom < 0.5 ? clamp((16 - a.z) * 0.54, 0.18, 1) : 1;
  for (const w of walls) {
    const depth = w.z - a.z;
    const fade =
      zoom < 0.5 &&
      depth > -w.d * 0.5 &&
      depth < 5.4 &&
      Math.abs(a.x + 0.32 * depth - w.x) < w.w / 2 + 0.57;
    const mat = w.mesh.material;
    if (mat.transparent !== fade) {
      mat.transparent = fade;
      mat.depthWrite = !fade;
      mat.needsUpdate = true;
    }
    mat.opacity = fade ? 0.24 : 1;
  }
  if (!board.hidden) {
    const p = project(selected.x, 2.35, selected.z);
    board.style.visibility =
      p.x < 25 || p.x > innerWidth - 25 || p.y > innerHeight + 15 ? "hidden" : "visible";
    board.style.left = p.x + "px";
    board.style.top = Math.max(62, p.y - 32) + "px";
  }
  if (overview) layoutPins();
}
function layoutPins() {
  const taken = [],
    size = pins.firstChild?.offsetWidth || 48;
  for (const b of pins.children) {
    const p = project(b.point.x, 1, b.point.z);
    let x, y;
    for (let j = 0; j < 120; j++) {
      const r = Math.sqrt(j) * size * 0.42;
      x = clamp(p.x + Math.cos(j * 2.4) * r, size * 0.58, innerWidth - size * 0.58);
      y = clamp(p.y + Math.sin(j * 2.4) * r, size * 0.58, innerHeight - size * 0.67);
      if (y < size + 40 && (x < size + 36 || x > innerWidth - size * 2 - 65)) continue;
      if (taken.every((q) => Math.hypot(q.x - x, q.y - y) > size + 4)) break;
    }
    taken.push({ x, y });
    b.style.left = x + "px";
    b.style.top = y + "px";
  }
}
function map(open) {
  overview = open;
  pins.replaceChildren();
  $("map").classList.toggle("on", open);
  icon($("map"), open ? "close" : "map");
  if (open) {
    function pin(point, name, place) {
      const b = document.createElement("button");
      b.point = point;
      b.className = "pin" + (place ? " place" : "");
      b.setAttribute("aria-label", name);
      icon(b, symbols[name]);
      b.onclick = () => {
        map(false);
        place ? go(point, name) : approach(point);
      };
      pins.append(b);
    }
    if (!ride) for (const car of cars) pin(car, car.id, false);
    if (ride !== train)
      for (const name of ["stop", "wash", "park", "station", "home"]) pin(places[name], name, true);
    else pin(places.station, "station", true);
  }
  refresh();
}
function refresh() {
  controls.hidden = !ride || overview;
  board.hidden = !selected?.open || overview || !!ride;
  if (!ride) return;
  $("wash").hidden = ride === train;
  $("action").setAttribute("aria-label", actions[ride.id]);
  icon(
    $("action"),
    ride.id === "bus" ? "stop" : ride === train ? (trainRunning ? "⏸" : "▶️") : ride.id,
  );
}
function signal(p) {
  ring.position.set(p.x, 0.167, p.z);
  ringAge = 0;
}
function cancel() {
  if (selected) selected.open = false;
  selected = null;
  arrival = null;
  child.path = [];
  refresh();
}
function obstacles(except) {
  return cars
    .filter((c) => c !== except && c !== train)
    .map((c) => (Math.abs(Math.sin(c.angle)) > 0.7 ? [c.x, c.z, 1, 1.74] : [c.x, c.z, 1.74, 1]));
}
function doorSpot(c) {
  const parts = obstacles(c);
  for (const [dx, dz] of [
    [0.41, 1.25],
    [0.41, -1.25],
    [2, 0],
    [-2, 0],
    [0, 1.78],
    [0, -1.78],
  ]) {
    const x = c.x + dx * Math.cos(c.angle) + dz * Math.sin(c.angle);
    const z = c.z - dx * Math.sin(c.angle) + dz * Math.cos(c.angle);
    if (Math.abs(x) < 15.61 && z < 15.61 && z > -13.61 && clear(x, z) && clear(x, z, parts))
      return { x, z };
  }
  return road(c);
}
function approach(c) {
  if (ride) return;
  if (selected === c && c.open) {
    enter();
    return;
  }
  cancel();
  selected = c;
  if (c === train) {
    trainRunning = false;
    trainWait = 0;
  }
  const p = doorSpot(c);
  child.path = walk(child, p, obstacles(c));
  signal(p);
  greet(c.id, c.count++);
  arrival = () => {
    c.open = true;
    child.angle = Math.atan2(child.z - c.z, c.x - child.x);
    notes([523, 784]);
    refresh();
  };
}
function enter() {
  if (!selected?.open || ride) return;
  ride = selected;
  ride.open = false;
  selected = null;
  child.root.visible = false;
  notes([523, 659, 784]);
  burst(ride);
  refresh();
  if (ride === train) {
    trainRunning = true;
    trainWait = 0;
    refresh();
  }
}
function exit() {
  if (!ride) return;
  const c = ride;
  if (c !== train) {
    c.path = [];
    makeRoom(c, c);
  }
  child.root.visible = true;
  Object.assign(child, doorSpot(c));
  child.angle = -Math.PI / 2;
  c.open = false;
  c.active = 0;
  ride = null;
  collect = 0;
  arrival = null;
  notes([659, 523]);
  refresh();
}
function reset() {
  exit();
  cancel();
  map(false);
  quiet();
  Object.assign(child, start, { angle: -Math.PI / 2 });
  focus = { ...start };
  for (const p of particles) p.visible = false;
  for (const l of lights) l.index = 2;
  for (const [i, c] of cars.entries()) {
    const [, x, z, angle] = initial[i];
    Object.assign(c, {
      x,
      z,
      angle,
      path: [],
      turn: 1,
      active: 0,
      open: false,
      wash: 0,
      loaded: false,
    });
    c.root.rotation.y = angle;
  }
  ringAge = 2;
  trainRunning = true;
  trainWait = 0;
}
function wash(c) {
  if (c === train) return;
  c.wash = 3.4;
  notes([392, 523, 659, 784, 1047], 0.14);
}
function stopBus(c) {
  c.open = true;
  c.loaded = false;
  collect = 2.6;
  notes([523, 659, 784]);
}
function go(point, name) {
  if (ride === train) {
    trainRunning = true;
    trainWait = 0;
    refresh();
    notes([440, 659]);
    return;
  }
  if (!ride) {
    cancel();
    child.path = walk(child, point, obstacles());
    signal(child.path.at(-1) || point);
    notes([540], 0.085);
    if (name)
      arrival = () => {
        burst(child);
        notes([659, 784]);
      };
    return;
  }
  const c = ride;
  c.open = false;
  collect = 0;
  c.wash = 0;
  let end = road(point);
  if (distance(end, places.wash) < 1.61) end = places.wash;
  if (distance(end, places.stop) < 1.72 && c.id === "bus") end = places.stop;
  makeRoom(c, end);
  c.path = drive(c, end);
  signal(end);
  notes([330, 494], 0.08);
  arrival = () => {
    if (distance(c, places.wash) < 0.3) {
      c.angle = 0;
      wash(c);
    } else if (c.id === "bus" && distance(c, places.stop) < 0.3) {
      c.angle = Math.PI;
      stopBus(c);
    } else notes([659, 784]);
  };
}
function makeRoom(c, end) {
  // Avoid parking toys on top of each other, including at popular stops.
  for (const other of cars) {
    if (other === c || other === train || distance(other, end) > 2.85) continue;
    const [, x, z, angle] = initial[cars.indexOf(other)];
    const spots = [{ x, z, angle }, ...rowsForParking()];
    const free = spots.find(
      (p) => distance(p, end) > 3.1 && cars.every((k) => k === other || distance(k, p) > 3.1),
    );
    if (free) Object.assign(other, free, { active: 0, wash: 0, open: false });
  }
}
// Move passing toys into opposite lanes without changing their route.
function passParkedCars() {
  if (!ride || ride === train || !ride.path.length) return;
  const horizontal = Math.abs(Math.sin(ride.angle)) < 0.5;
  const axis = horizontal ? "z" : "x";
  let offset = 0;
  for (const other of cars) {
    if (other === ride || other === train) continue;
    const separation = distance(other, ride);
    if (separation > 5 || Math.abs(other[axis] - ride[axis]) > 0.2) continue;
    const shift = 0.93 * T.MathUtils.smoothstep(5 - separation, 0, 2);
    other.root.position[axis] -= shift;
    offset = Math.max(offset, shift);
  }
  ride.root.position[axis] += offset;
}
function rowsForParking() {
  return [-10, 0, 10].flatMap((z) => [-12, -6, 0, 6, 12].map((x) => ({ x, z, angle: 0 })));
}
function horn() {
  if (!ride) return;
  notes(ride === train ? [440, 659, 880] : [392, 494], ride === train ? 0.31 : 0.135, "triangle");
  ride.bounce = 0.39;
}
function act() {
  const c = ride;
  if (!c) return;
  if (c.id === "bus") {
    go(places.stop, "stop");
    return;
  }
  if (c === train) {
    trainRunning = !trainRunning;
    trainWait = 0;
    horn();
    refresh();
    return;
  }
  c.active = 3.2;
  if (c.id === "truck") {
    c.loaded = !c.loaded;
    notes([260, 330, 520]);
    burst(c);
  } else if (c.id === "firetruck") notes([392, 523, 659, 784]);
  else notes([620, 880, 620, 880], 0.23, "triangle");
}
document.addEventListener("pointerdown", unlock, true);
$("home").onclick = reset;
$("map").onclick = () => map(!overview);
$("sound").onclick = () => {
  const off = mute();
  icon($("sound"), off ? "mute" : "sound");
  $("sound").setAttribute("aria-pressed", String(off));
  notes([659, 880]);
};
$("exit").onclick = exit;
board.onclick = enter;
$("action").onclick = act;
$("horn").onclick = horn;
$("wash").onclick = () => go(places.wash, "wash");

function pick(x, y) {
  if (overview) {
    map(false);
    return;
  }
  ray.setFromCamera({ x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight }, cam);
  const at = ray.ray.origin
    .clone()
    .addScaledVector(ray.ray.direction, -ray.ray.origin.y / ray.ray.direction.y);
  const near = (p, h, r) => {
    const a = project(p.x, h, p.z),
      b = project(p.x + r, h, p.z);
    return Math.hypot(x - a.x, y - a.y) / Math.max(28, Math.abs(a.x - b.x));
  };
  const hit = cars.map((c) => [c, near(c, 1, 1.55)]).sort((a, b) => a[1] - b[1])[0];
  if (hit[1] < 1) {
    if (!ride) return approach(hit[0]);
    if (ride === hit[0]) return horn();
  }
  for (const l of lights)
    if (near(l, 1.89, 0.656) < 1) {
      l.index = (l.index + 1) % 3;
      notes([392 + 130 * l.index]);
      return;
    }
  if (near(places.wash, 1.76, 1.91) < 1) return go(places.wash, "wash");
  if (near({ x: 5.55, z: -2.87 }, 1.22, 1.66) < 1) return go(places.stop, "stop");
  if (near({ x: -6, z: -5.58 }, 0.51, 1.682) < 1) {
    notes([392, 330, 392, 330], 0.094, "triangle");
    burst({ x: -6, z: -5.6 });
    return;
  }
  if (near({ x: 6, z: -5.5 }, 1.5, 2.295) < 1) return go(places.station, "station");
  go(at);
}
let down = null;
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  down = e.pointerId;
  canvas.setPointerCapture(down);
};
canvas.onpointercancel = () => {
  down = null;
};
canvas.onpointerup = (e) => {
  if (e.pointerId === down) {
    down = null;
    pick(e.clientX, e.clientY);
  }
};
function turn(o, angle, dt) {
  const d = angle - o.rotation.y;
  o.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-13 * dt));
}
function simulate(dt) {
  if (overview) return;
  if (trainRunning && (ride || distance(child, train) > 2.08)) {
    if (trainWait > 0) trainWait = Math.max(0, trainWait - dt);
    else {
      if (!train.path.length) train.path = [rail[train.turn]];
      step(train, dt, 4.2);
      if (!train.path.length) {
        if (train.turn === 1) trainWait = 3.6;
        train.turn = (train.turn + 1) % rail.length;
      }
    }
  } else if (ride !== train && selected !== train && (ride || distance(child, train) > 4))
    trainRunning = true;
  const obj = ride || child;
  const moving = obj !== train && step(obj, dt, ride ? 6.4 : 4.45);
  if (!obj.path.length && arrival) {
    const fn = arrival;
    arrival = null;
    fn();
  }
  child.root.position.set(child.x, 0.06, child.z);
  turn(child.root, child.angle + Math.PI / 2, dt);
  child.body.position.y =
    0.027 * Math.sin(time * 4) + (moving && !ride ? 0.055 * Math.abs(Math.sin(time * 12)) : 0);
  child.legs.forEach(
    (leg, i) => (leg.rotation.x = moving ? Math.sin(time * 16 + i * Math.PI) * 0.755 : 0),
  );
  collect = Math.max(0, collect - dt);
  if (!collect && ride?.id === "bus") ride.open = false;
  people.forEach((p, i) => {
    const t = collect ? clamp((2.6 - collect - i * 0.74) * 1.07, 0, 1) : 0;
    p.root.position.set(
      4.696 + i * 0.87 + t * (-0.195 - i * 0.87),
      0.089 + 0.348 * t + Math.abs(Math.sin(t * 10)) * 0.083,
      -2.146 + t * 1.478,
    );
    p.root.visible = t < 1;
  });
  for (const c of cars) {
    c.active = Math.max(0, c.active - dt);
    c.bounce = Math.max(0, (c.bounce || 0) - dt);
    c.root.position.set(c.x, c === train ? 0.091 : 0, c.z);
    turn(c.root, c.angle, dt);
    c.body.position.y = c.bounce * 0.38 * Math.abs(Math.sin(time * 19));
    c.door.rotation.y += ((c.open ? 1.36 : 0) - c.door.rotation.y) * Math.min(1, dt * 10);
    if (c.path.length) for (const w of c.wheels) w.rotation.z -= dt * 10;
    const intensity = Math.min(1, c.active * 2, (3.2 - c.active) * 2);
    if (c.id === "bus") {
      if (collect > 0 && collect < 0.83) c.loaded = true;
      c.special.visible = c.loaded;
    }
    c.flash.visible = true;
    for (const b of c.flash.children)
      if (b.material?.transparent)
        b.visible = !!c.active && Math.sin(time * 15) > 0 === b.position.z > 0;
    c.flash.scale.y = 1 + intensity * 0.15;
    if (c.id === "firetruck") {
      c.special.rotation.z = 0.156 + intensity * 0.893;
      if (intensity > 0.4) {
        const v = c.special.localToWorld(new T.Vector3(2.261, 0, 0));
        puff(
          v.x,
          v.y,
          v.z,
          water,
          Math.cos(c.angle) * 3.2 + 2.83,
          2.4,
          -Math.sin(c.angle) * 1.95 + 0.62 * Math.sin(time * 14),
          0.96,
          14,
        );
      }
    }
    if (c.id === "ambulance") c.special.rotation.y = -intensity * 1.971;
    if (c.id === "truck") {
      c.special.visible = c.loaded || c.active > 1.71;
      const t = clamp((3.2 - c.active) / 1.45, 0, 1);
      c.special.position.set(
        0,
        Math.sin(Math.PI * t) * 1.63 - (c.loaded ? 1 - t : t) * 1.141,
        (c.loaded ? 1 - t : t) * 1.8,
      );
    }
    if (c.wash > 0) {
      c.wash = Math.max(0, c.wash - dt);
      for (const b of brushes) b.rotation.y += dt * 11;
      for (const i of [-1, 1])
        puff(
          7 + Math.random() * 2 - 1,
          1.38,
          10 + i * 0.86,
          Math.random() < 0.5 ? foam : water,
          Math.random() - 0.5,
          1 + Math.random() * 2,
          i * 0.51,
          Math.random() * 1.55 + 0.5,
        );
      if (!c.wash) {
        burst(c);
        notes([784, 988, 1175]);
      }
    }
  }
  passParkedCars();
  for (const p of particles)
    if (p.visible) {
      const d = p.userData;
      d.life -= dt;
      d.vy -= d.gravity * dt;
      p.position.x += d.vx * dt;
      p.position.y += d.vy * dt;
      p.position.z += d.vz * dt;
      p.scale.setScalar(0.13 * d.r * Math.sqrt(Math.max(0, d.life)));
      p.visible = d.life > 0 && p.position.y > 0;
    }
  for (const l of lights)
    l.bulbs.forEach((b, i) =>
      b.material.color.set(i === l.index ? [0xff3526, 0xffdf24, 0x4eff74][i] : 0x444455),
    );
  ringAge += dt;
  ring.visible = ringAge < 0.78;
  ring.scale.setScalar(0.5 + ringAge);
  const h = selected || (!ride && distance(child, cars[0]) < 4 ? cars[0] : null);
  halo.visible = !!h;
  if (h) {
    halo.position.set(h.x, 0.147, h.z);
    halo.scale.set(1.948 + 0.106 * Math.sin(time * 4), 1.327, 1);
    halo.rotation.z = h.angle;
  }
  foliage.position.x = Math.sin(time * 1.61) * 0.049;
}
let last = 0,
  frame = 0;
document.addEventListener("visibilitychange", () => {
  last = 0;
  down = null;
  if (document.hidden) quiet();
});
for (const c of cars) c.root.rotation.y = c.angle;
function tick(ms) {
  if (locked) return;
  if (last && ms - last < 14) return requestAnimationFrame(tick);
  const dt = last ? clamp((ms - last) * 0.001, 0, 0.07) : 0.016;
  last = ms;
  time += dt;
  simulate(dt);
  camera(dt);
  renderer.shadowMap.needsUpdate = frame++ % 4 === 0;
  renderer.render(scene, cam);
  loading.hidden = true;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
