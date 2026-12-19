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
} from "../src/toys.js";
import {
  tree,
  bush,
  path,
  station,
  cottage,
  smoke,
  fence,
  grass,
  cherry,
  wood,
  sand,
} from "./kit.js";
import { clamp, distance } from "../src/routes.js";
import { notes } from "../src/audio.js";

const leftTop = { x: -5.003, z: 0.536 },
  leftBottom = { x: -5.003, z: 6.759 };
const spots = {
  cars: { x: -3.69, z: -4.15, y: 4.85, label: "Cars", symbol: "🚍" },
  fire: { x: 3.69, z: -4.15, y: 5.44, label: "Firehouse", symbol: "🚒" },
  home: { x: -1.56, z: 3.56, y: 3.203, label: "Home", symbol: "home" },
};
const doors = {
  cars: { x: -4.461, z: -0.188 },
  fire: { x: 3.054, z: 0.114 },
  home: { x: -1.55, z: 6.759 },
};
const junction = { x: 1.796, z: 1.015 };
const bend = { x: 1.796, z: 6.759 };
export function world({ scene, actor, spawn, animate, marker, walk, near, ground, view, travel }) {
  const land = group(scene),
    decor = group(scene);
  box(land, 0x42c9e4, 0, -1.04, 0, 150, 0.4, 150);
  box(land, sand, 0, -0.846, 0, 18.782, 1.24, 20.796, 0.61);
  box(land, grass, 0, -0.595, 0, 18.171, 1.18, 20.122, 0.581);
  const ripple = [];
  for (let i = 0; i < 24; i++) {
    const wave = group(scene, ((i * 8.1) % 26) - 13, -0.826, (i % 2 ? 1 : -1) * (11.5 + (i % 7)));
    ball(wave, 0xb5f6ee, 0, 0, 0, 0.52, 0.034, 0.109);
    ripple.push(wave);
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const x = side * (7.86 + 0.28 * Math.sin(j * 2)),
        z = j * 1.91 - 8.64;
      tree(
        decor,
        x,
        z,
        0.77 + 0.21 * Math.cos(j * 4),
        [0x4cb846, 0x2caa77, cherry, 0x71c735][j % 4],
      );
      bush(decor, x - side * 0.692, z + 0.44);
    }
    fence(decor, side * 4.08 - 1.74, -6.404, 11);
    for (let j = 0; j < 4; j++)
      tree(decor, side * (1.42 + j * 1.89), -8.76, 0.92 + 0.17 * j, j === 1 ? cherry : 0x42b36b);
    for (let j = 0; j < 4; j++) bush(decor, side * (1.87 + j * 1.67), 8.944, 0.612);
  }
  for (const [x, z, s] of [
    [-6.49, 3.61, 1.23],
    [-6.45, 6.21, 0.79],
    [6.461, 1.862, 0.86],
    [6.646, 6.66, 1.03],
    [0.56, -4.93, 0.789],
  ])
    tree(decor, x, z, s, s > 1 ? cherry : 0x5eb637);
  for (let j = 0; j < 88; j++) {
    const x = Math.sin(j * 19) * 7.48,
      z = Math.cos(j * 17) * 8.51;
    if (Math.abs(z) < 2 || Math.abs(x - 1.8) < 1 || Math.abs(z - 6) < 1) continue;
    ball(land, j % 6 ? 0x80bf39 : white, x, 0.011, z, 0.143, 0.041, 0.081);
  }
  // Both sides of the cottage form a walkable loop.
  for (const [a, b] of [
    [doors.home, bend],
    [bend, junction],
    [junction, doors.fire],
    [doors.fire, doors.cars],
    [doors.cars, leftTop],
    [leftTop, leftBottom],
    [leftBottom, doors.home],
  ])
    path(land, a, b, 1.286);
  for (const [id, p] of Object.entries(spots)) {
    const base = group(decor, p.x, 0, p.z);
    if (id === "home") {
      cottage(base);
      fence(base, -2.491, 1.865, 5);
      bush(base, 2.01, 1.622);
      cyl(base, wood, 1.29, 0.499, 2.089, 0.093, 1.048);
      box(base, blue, 1.29, 1.068, 2.089, 0.642, 0.476, 0.448, 0.113);
      box(base, white, 1.29, 1.092, 2.324, 0.408, 0.073, 0.046);
      box(base, red, 1.612, 1.346, 2.092, 0.078, 0.482, 0.074);
    } else {
      station(base, id === "fire");
      box(base, 0x83909e, 0, 0.032, 2.609, 5.322, 0.056, 2.048, 0.027);
      for (const i of [-1, 1]) bush(base, i * 2.543, 1.32, 0.497);
    }
  }
  const chimney = smoke(scene, -2.982, 3.584, 3.134);
  const bus = vehicle(scene, "bus"),
    truck = vehicle(scene, "firetruck");
  for (const [v, x] of [
    [bus, -3.69],
    [truck, 3.69],
  ]) {
    v.root.position.set(x, 0.06, -1.56);
    v.root.rotation.y = x < 0 ? -0.352 : -0.68;
    v.root.scale.setScalar(1.03);
  }
  const pond = group(land, 4.641, 0.026, 4.46);
  ball(pond, 0x56cfef, 0, 0, 0, 1.799, 0.039, 2.043);
  const ducks = [];
  for (let i = 0; i < 3; i++) {
    const d = group(scene);
    ball(d, sun, 0, 0.207, 0, 0.304, 0.213, 0.244);
    ball(d, sun, 0.187, 0.413, 0, 0.181);
    ball(d, 0xf47c26, 0.346, 0.404, 0, 0.116, 0.05, 0.087);
    for (const j of [-1, 1]) ball(d, 0x272850, 0.25, 0.465, 0.147 * j, 0.025);
    bake(d);
    d.scale.setScalar(i ? 0.659 : 1.25);
    ducks.push(d);
  }
  const boat = group(scene, 0, -0.79, 12.55);
  box(boat, red, 0, 0.131, 0, 1.612, 0.34, 0.691, 0.168);
  box(boat, white, 0, 0.306, 0, 1.711, 0.133, 0.722, 0.063);
  cyl(boat, wood, 0, 0.964, 0, 0.05, 1.535);
  for (let i = 0; i < 8; i++)
    box(boat, i % 2 ? white : sun, 0.047 * i, 1.67 - 0.145 * i, 0, 0.114 + i * 0.081, 0.151, 0.068);
  bake(boat);
  for (const x of [-6, 4]) {
    const rock = group(land, x, -0.75, -14.34);
    ball(rock, grass, 0, 0, 0, 3.44, 0.784, 2.648);
    for (let i = -1; i <= 1; i++) tree(rock, 1.315 * i, 0, 0.88 + 0.14 * i, 0x34a669);
  }
  bake(land);
  bake(decor);
  const markers = {};
  const loop = [
    doors.home,
    bend,
    junction,
    doors.fire,
    doors.cars,
    leftTop,
    leftBottom,
    doors.home,
  ];
  const lengths = [0];
  for (let i = 1; i < loop.length; i++)
    lengths.push(lengths[i - 1] + distance(loop[i - 1], loop[i]));
  const total = lengths.at(-1);
  function onPath(p) {
    let best = Infinity,
      result;
    for (let i = 1; i < loop.length; i++) {
      const a = loop[i - 1],
        b = loop[i],
        dx = b.x - a.x,
        dz = b.z - a.z;
      const u = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      const q = { x: a.x + dx * u, z: a.z + dz * u };
      if (distance(p, q) < best) {
        best = distance(p, q);
        result = { point: q, at: lengths[i - 1] + distance(a, q) };
      }
    }
    return result;
  }
  function follow(p, then) {
    const start = onPath(actor).at,
      end = onPath(p);
    const direction = (end.at - start + total) % total < total / 2 ? 1 : -1;
    const along = (s) => ((s - start) * direction + total) % total;
    const steps = loop
      .slice(0, -1)
      .map((q, i) => ({ q, d: along(lengths[i]) }))
      .filter((s) => s.d > 0.005 && s.d < along(end.at) - 0.005)
      .sort((a, b) => a.d - b.d);
    walk([...steps.map((s) => s.q), end.point], then);
  }
  function visit(id) {
    for (const [key, elem] of Object.entries(markers)) elem.classList.toggle("chosen", key === id);
    notes([440, 659], 0.093);
    follow(doors[id], () => travel(id));
  }
  function enter(from) {
    spawn(doors[from], 1.17);
    for (const [id, p] of Object.entries(spots))
      markers[id] = marker(p.label, p, () => visit(id), p.symbol, 72);
  }
  function tap(x, y) {
    const choices = [];
    for (const [id, p] of Object.entries(spots)) {
      choices.push({ x: p.x, y: 1.776, z: p.z, r: 2.863, action: () => visit(id) });
      if (id !== "home")
        choices.push({ x: p.x, y: 1.027, z: -1.576, r: 1.999, action: () => visit(id) });
    }
    if (near(x, y, choices)) return;
    const p = ground(x, y);
    if (distance(p, pond.position) < 2.12) {
      notes([392, 310, 392, 310], 0.118, "triangle");
      return;
    }
    Object.values(markers).forEach((m) => m.classList.remove("chosen"));
    follow(p);
  }
  return {
    enter,
    tap,
    leave() {
      actor.path = [];
    },
    tick(dt, t) {
      view(14.688, 15.626, 0.841, 0.935, 0.067, actor);
      animate(dt, t, 6.556);
      chimney(t);
      markers.home.style.opacity = actor.z < 1.35 && Math.abs(actor.x + 1.45) < 1.51 ? 0.18 : 1;
      boat.position.x = Math.sin(0.244 * t) * 5.127;
      boat.rotation.z = 0.075 * Math.sin(2 * t);
      ripple.forEach((m, i) => (m.position.y = -0.82 + 0.037 * Math.sin(t * 1.62 + i)));
      bus.root.position.x = -3.69 + 0.379 * Math.sin(t * 1.46);
      truck.special.rotation.z = 0.363 + 0.203 * Math.sin(t * 1.635);
      truck.flash.visible = Math.sin(t * 3.72) > 0.03;
      ducks.forEach((d, i) => {
        const a = t * 0.736 - i * 0.71;
        d.position.set(4.61 + Math.sin(a) * 1.014, 0.081, 4.483 + Math.cos(a) * 1.32);
        d.rotation.y = a;
      });
    },
  };
}
