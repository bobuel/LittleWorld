import { InstancedMesh, SphereGeometry, MeshBasicMaterial, Matrix4 } from "../vendor/three.js";
import { group, box, ball, cyl, bake, vehicle, white, red, sun } from "../src/toys.js";
import { tree, bush, path, station, cottage, smoke, grass, cherry, wood, sand } from "./kit.js";
import { greet, quiet, effect } from "./sound.js";
import { icon } from "./pictures.js";
import { clamp, distance } from "../src/routes.js";
import { stations, length, onRail, depot, rails, locomotive } from "./railway.js";
import { market } from "./market-model.js";
import { excavator } from "./excavator.js";

const buildings = {
  trains: [0, -14.8],
  fire: [3.76, -6.53],
  cars: [-3.76, -6.53],
  construction: [-3.65, 0.5],
  emergency: [3.65, 0.5],
  shop: [3.62, 6.72],
  home: [-3.62, 6.72],
};
const doors = {
  trains: { x: 0, z: -7.763 },
  fire: { x: 3.76, z: -2.9 },
  cars: { x: -3.76, z: -2.9 },
  construction: { x: -3.65, z: 2.52 },
  emergency: { x: 3.65, z: 2.52 },
  home: { x: -3.62, z: 9.53 },
  shop: { x: 3.62, z: 9.53 },
};
const fork = { x: 0, z: -2.9 },
  junction = { x: 0, z: 2.52 },
  bend = { x: 0, z: 9.53 };
const streets = [
  [fork, doors.fire],
  [fork, doors.cars],
  [fork, doors.trains],
  [fork, junction],
  [junction, doors.construction],
  [junction, doors.emergency],
  [junction, bend],
  [bend, doors.home],
  [bend, doors.shop],
];
const platform = stations.map(({ at }) => {
  const { x, z, a } = onRail(at);
  return { x: x - Math.sin(a) * 1.348, z: z + Math.cos(a) * 1.348 };
});
stations.forEach((stop, i) => {
  if (i) streets.push([platform[i], doors[stop.id]]);
});

// The paths form a tree. Rejoin the nearest segment on a mid-walk tap.
function route(start, goal) {
  function find(p) {
    let nearest,
      d = Infinity;
    for (const [a, b] of streets) {
      const dx = b.x - a.x,
        dz = b.z - a.z;
      const u = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      const point = { x: a.x + u * dx, z: a.z + u * dz };
      if (distance(point, p) < d) {
        d = distance(point, p);
        nearest = { a, b, point };
      }
    }
    return nearest;
  }
  const s = find(start),
    e = find(goal);
  if (s.a === e.a && s.b === e.b) return [e.point];
  const queue = [[s.a], [s.b]],
    seen = new Set([s.a, s.b]);
  for (const path of queue) {
    const last = path.at(-1);
    if (last === e.a || last === e.b) return [...path, e.point];
    for (const [a, b] of streets) {
      const next = last === a ? b : last === b ? a : null;
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push([...path, next]);
      }
    }
  }
}
// Work back from the door so the dots stay put as the walker catches up.
function steppingStones(scene) {
  const dots = new InstancedMesh(
    new SphereGeometry(1, 10, 6),
    new MeshBasicMaterial({ color: 0x088eb6 }),
    48,
  );
  const matrix = new Matrix4();
  dots.frustumCulled = false;
  scene.add(dots);
  return (walker, t) => {
    dots.count = 0;
    let offset = 0;
    for (let i = walker.path.length - 1; i >= 0; i--) {
      const start = walker.path[i],
        end = walker.path[i - 1] || walker;
      const span = distance(start, end);
      while (offset < span && dots.count < 48) {
        const r = dots.count ? 0.136 + 0.023 * Math.sin(6 * t + dots.count * 0.63) : 0.23;
        matrix
          .makeScale(r, 0.048, r)
          .setPosition(
            start.x + ((end.x - start.x) * offset) / span,
            0.073,
            start.z + ((end.z - start.z) * offset) / span,
          );
        dots.setMatrixAt(dots.count++, matrix);
        offset += 0.65;
      }
      offset -= span;
    }
    dots.visible = dots.count > 0;
    if (dots.visible) dots.instanceMatrix.needsUpdate = true;
  };
}
export function world({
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
  travel,
}) {
  const land = group(scene),
    decor = group(scene);
  box(land, 0x48cce5, 0, -1.04, 0, 150, 0.4, 150);
  box(land, sand, 0, -0.846, -1.768, 18.49, 1.24, 33.628, 0.61);
  box(land, 0x9cdb67, 0, -0.595, -1.768, 17.74, 1.18, 32.99, 0.581);
  for (const [a, b] of streets) path(land, a, b, 0.961);
  path(land, doors.trains, platform[0], 1.27);
  rails(land);
  depot(decor);
  for (const [id, [x, z]] of Object.entries(buildings)) {
    if (id === "trains") continue;
    const base = group(decor, x, 0, z);
    if (id === "emergency") {
      box(base, 0x98a5ae, 0, 0.021, 0, 4.48, 0.068, 2.55, 0.034);
      for (const side of [-1, 1]) box(base, white, side * 2.032, 0.06, 0, 0.092, 0.02, 2.25);
      continue;
    }
    if (id === "construction") {
      box(base, sand, 0, 0.008, 0, 5.06, 0.09, 3.04, 0.045);
      for (let i = 0; i < 4; i++)
        ball(base, 0xca823e, 1.32 + i * 0.19, 0.06, 0.38, 0.58, 0.28 + 0.14 * Math.sin(i), 0.52);
      continue;
    }
    if (id === "home") cottage(base);
    else if (id === "shop") market(base);
    else {
      base.position.z += 0.541;
      base.scale.setScalar(0.852);
      station(base, id === "fire");
      box(base, 0x959faa, 0, 0.024, 2.536, 5.076, 0.054, 1.975, 0.024);
    }
    for (const s of [-1, 1]) bush(base, 2.282 * s, 1.54, 0.371);
  }
  const digger = excavator(scene);
  digger.root.position.set(-4.67, 0.06, 0.63);
  digger.root.scale.setScalar(0.671);
  const chimney = smoke(scene, -5.04, 3.58, 6.294);
  const bus = vehicle(scene, "bus"),
    truck = vehicle(scene, "firetruck");
  for (const [v, x] of [
    [bus, -3.76],
    [truck, 3.76],
  ]) {
    v.root.position.set(x, 0.06, -3.971);
    v.root.rotation.y = x < 0 ? -0.206 : -0.451;
    v.root.scale.setScalar(0.824);
  }
  const ambulance = vehicle(scene, "ambulance");
  ambulance.root.position.set(3.65, 0.06, 0.5);
  ambulance.root.rotation.y = -0.27;
  ambulance.root.scale.setScalar(1.04);
  const pond = group(land, 0, 0.023, 13.47);
  ball(pond, 0x53cfea, 0, 0, 0, 1.33, 0.042, 0.836);
  for (const [x, z, s] of [
    [-5.76, -14.85, 1.34],
    [-4.03, -15.35, 0.843],
    [5.218, -14.86, 1.167],
    [-5.63, -1.44, 0.67],
    [5.833, 3.016, 0.566],
    [-5.414, 13.934, 0.56],
    [5.455, 13.966, 0.616],
  ]) {
    tree(decor, x, z, s, s > 0.8 ? cherry : 0x38a566);
  }
  for (let j = 0; j < 57; j++) {
    const x = Math.sin(j * 11.546) * 6.459,
      z = Math.cos(j * 7.73) * 9.34;
    if (Math.abs(x) < 1 || Math.abs(z + 0.65) < 0.71 || Math.abs(z - 8.883) < 0.71) continue;
    ball(land, j % 3 ? 0x7bc450 : white, x, 0.018, z, 0.123, 0.033, 0.074);
  }
  const ripple = [];
  for (let i = 0; i < 24; i++) {
    const wave = group(scene, ((i * 8.1) % 26) - 13, -0.826, (i % 2 ? 1 : -1) * (15.5 + (i % 7)));
    ball(wave, 0xb5f6ee, 0, 0, 0, 0.52, 0.034, 0.109);
    ripple.push(wave);
  }
  // Ducks circle the pond.
  const ducks = [];
  for (let i = 0; i < 3; i++) {
    const d = group(scene);
    ball(d, sun, 0, 0.207, 0, 0.304, 0.213, 0.244);
    ball(d, sun, 0.187, 0.413, 0, 0.181);
    ball(d, 0xf47c26, 0.346, 0.404, 0, 0.116, 0.05, 0.087);
    for (const j of [-1, 1]) ball(d, 0x272850, 0.25, 0.465, 0.147 * j, 0.025);
    bake(d);
    d.scale.setScalar(i ? 0.483 : 0.815);
    ducks.push(d);
  }
  const boat = group(scene, 0, -0.79, 16.15);
  box(boat, red, 0, 0.131, 0, 1.612, 0.34, 0.691, 0.168);
  box(boat, white, 0, 0.306, 0, 1.711, 0.133, 0.722, 0.063);
  cyl(boat, wood, 0, 0.964, 0, 0.05, 1.535);
  for (let i = 0; i < 8; i++)
    box(boat, i % 2 ? white : sun, 0.047 * i, 1.67 - 0.145 * i, 0, 0.114 + i * 0.081, 0.151, 0.068);
  bake(boat);
  boat.scale.setScalar(1.25);
  for (const x of [-14.7, 14.7]) {
    const rock = group(land, x, -0.75, -4.434);
    ball(rock, grass, 0, 0, 0, 3.44, 0.784, 2.648);
    for (let i = -1; i <= 1; i++) tree(rock, 1.315 * i, 0, 0.88 + 0.14 * i, 0x34a669);
  }
  bake(land);
  bake(decor);
  const train = locomotive(scene);
  const trace = steppingStones(scene);
  let splash = 0,
    rock = 0;
  function splashPond() {
    splash = 1.28;
    effect("ducks");
  }
  function sail() {
    rock = 1.4;
    effect("boat");
  }
  const rail = document.getElementById("rail"),
    whistle = document.getElementById("whistle"),
    worldButton = document.getElementById("world");
  const goal = { x: 0, y: 0, z: 0 };
  const spots = {},
    coach = { x: 0, y: 1.27, z: -11.85 },
    cue = { ...coach, y: 3.987 };
  let returning = false,
    mode = "map",
    stop = 0,
    pos = 0,
    destination = -1,
    wait = 0,
    close = 0,
    chosen = -1,
    boarding,
    exit,
    trainHit,
    duckHit,
    boatHit,
    skyButton,
    destinationPin;
  const sound = () => effect("whistle");
  icon(whistle, "horn");
  whistle.onclick = sound;
  const selectors = stations.map(({ name, symbol }, i) => {
    const el = document.createElement("button");
    el.setAttribute("aria-label", "Ride to " + name);
    icon(el, symbol);
    el.onclick = () => select(i);
    rail.append(el);
    return el;
  });
  function display(next) {
    mode = next;
    document.body.dataset.rail = mode;
    const riding = mode === "ride" || mode === "stopped";
    rail.hidden = whistle.hidden = !riding;
    worldButton.hidden = mode === "map";
    skyButton.hidden = duckHit.hidden = boatHit.hidden = mode !== "map";
    for (const b of Object.values(spots)) b.hidden = mode !== "map";
    boarding.hidden = mode !== "platform";
    exit.hidden = mode !== "stopped";
    trainHit.hidden = !["map", "platform", "ride", "stopped"].includes(mode);
    kid.root.visible = true;
    selectors.forEach((el, i) => {
      el.classList.toggle("chosen", i === destination || (mode === "stopped" && i === stop));
      el.setAttribute(
        "aria-pressed",
        String(i === destination || (mode === "stopped" && i === stop)),
      );
    });
  }
  function visit(id) {
    if (mode !== "map") return;
    if (id === "trains") return catchTrain(0);
    effect("steps");
    chosen = stations.findIndex((s) => s.id === id);
    walk(route(actor, doors[id]), () => travel(id));
  }
  function catchTrain(index, announce = true) {
    if (mode !== "map") return;
    if (returning) index = 0;
    const chosenBefore = chosen;
    chosen = index;
    returning = index === 0 && stop !== 0;
    if (announce && chosenBefore !== index) greet("train", 0);
    // The child can also re-board a train still waiting at a local stop.
    walk(route(actor, doors[stations[index].id]), () => {
      if (index !== stop) {
        returning = true;
        display("calling");
        return;
      }
      display("entering");
      walk(platform[index], () => {
        actor.angle = Math.atan2(actor.z - coach.z, coach.x - actor.x);
        display("platform");
        effect("ding");
      });
    });
  }
  function board() {
    if (mode !== "platform") return;
    display("boarding");
    greet("train", 1);
    walk(coach, () => {
      kid.root.scale.setScalar(0.89);
      wait = 1.45;
      destination = -1;
      display("ride");
    });
  }
  function select(index) {
    if (mode === "stopped" && stop === index) {
      getOff();
      return;
    }
    destination = index;
    wait = 0;
    display("ride");
    effect("tap");
  }
  function getOff() {
    if (mode !== "stopped") return;
    const id = stations[stop].id;
    actor.x = coach.x;
    actor.z = coach.z;
    display("leaving");
    kid.root.scale.setScalar(1);
    walk([platform[stop], doors[id]], () => {
      if (id === "trains") {
        chosen = -1;
        display("map");
      } else travel(id);
    });
  }
  function back() {
    if (mode === "map") return;
    quiet();
    destination = -1;
    wait = 0;
    chosen = -1;
    returning = false;
    pos = stations[stop].at;
    const p = doors[stations[stop].id];
    kid.root.scale.setScalar(1);
    actor.x = p.x;
    actor.z = p.z;
    actor.angle = -Math.PI / 2;
    walk(p);
    display("map");
  }
  function touchTrain() {
    if (mode === "platform") board();
    else if (mode === "map") catchTrain(stop);
    else if (mode === "stopped") getOff();
    else sound();
  }
  function enter(from) {
    spawn(from === "weather" ? actor : doors[from], 1.22);
    skyButton = document.createElement("button");
    skyButton.id = "skyButton";
    skyButton.setAttribute("aria-label", "Weather");
    icon(skyButton, "weather");
    skyButton.onclick = () => travel("weather");
    document.getElementById("targets").append(skyButton);
    chosen = -1;
    close = 0;
    for (const { name, id } of stations) {
      const [x, z] = buildings[id];
      spots[id] = marker(
        name,
        { x, y: id === "trains" ? 2.55 : 1.472, z: z + 0.544 },
        () => visit(id),
        null,
        id === "trains" ? 5.283 : 4.6,
      );
    }
    duckHit = marker("Play with ducks", pond.position, splashPond, null, 2.1);
    boatHit = marker("Rock the boat", boat.position, sail, null, 2.3);
    trainHit = marker("Passenger train", coach, touchTrain, null, 2.185);
    destinationPin = marker("Walking to destination", goal, () => {}, "board", 54);
    destinationPin.tabIndex = -1;
    destinationPin.setAttribute("aria-hidden", "true");
    destinationPin.classList.add("destination");
    boarding = marker("Board train", cue, board, "board", 63);
    exit = marker("Get off train", cue, getOff, "exit", 65);
    exit.classList.add("alight");
    display("map");
  }
  function tap(x, y) {
    const choices = [];
    for (const o of train.cars)
      choices.push({ x: o.position.x, y: 1, z: o.position.z, r: 1.32, action: touchTrain });
    if (mode !== "map") {
      if (mode === "stopped" || mode === "platform") {
        const index = mode === "platform" ? chosen : stop;
        const [x, z] = buildings[stations[index].id];
        choices.push(
          { x, y: 1.5, z, r: 3.45, action: touchTrain },
          { ...platform[index], y: 0.2, r: 1.93, action: touchTrain },
        );
      }
      if (["ride", "stopped", "platform"].includes(mode)) near(x, y, choices);
      return;
    }
    for (const [id, [u, v]] of Object.entries(buildings)) {
      choices.push({ x: u, y: 1.7, z: v, r: 2.645, action: () => visit(id) });
      choices.push({ x: u, y: 0.91, z: v + 2.03, r: 1.979, action: () => visit(id) });
    }
    if (near(x, y, choices)) return;
    const point = ground(x, y);
    chosen = -1;
    walk(route(actor, point));
  }
  function run(dt) {
    if (mode !== "ride" && mode !== "stopped") return;
    if (wait > 0) {
      wait = Math.max(0, wait - dt);
      if (!wait) display("ride");
      return;
    }
    const next = (stop + 1) % stations.length;
    const end = next ? stations[next].at : length;
    const speed =
      destination >= 0 && destination !== next ? 7.1 : clamp(2.39 + (end - pos) * 1.62, 2.4, 5.744);
    pos = Math.min(end, pos + speed * dt);
    if (pos === end) {
      stop = next;
      pos = stations[stop].at;
      if (destination < 0 || destination === stop) {
        wait = destination === stop ? 6 : 4.45;
        destination = -1;
        icon(exit, stations[stop].symbol);
        exit.setAttribute("aria-description", "Get off at " + stations[stop].name);
        display("stopped");
        effect("ding");
      }
    }
  }
  function tick(dt, t) {
    if (returning) {
      pos = Math.min(length, pos + dt * 9.22);
      if (pos === length) {
        stop = 0;
        pos = 0;
        returning = false;
        if (mode === "calling") {
          display("map");
          catchTrain(0, false);
        }
      }
    }
    run(dt);
    const p = onRail(pos);
    train.update(pos, t);
    coach.x = cue.x = p.x;
    coach.z = cue.z = p.z;
    const riding = mode === "ride" || mode === "stopped";
    const stationView = ["platform", "boarding", "entering"].includes(mode);
    const target = mode === "map" || mode === "calling" ? 0 : stationView ? 1 : 0.803;
    close += (target - close) * (1 - Math.exp(-dt * 4.871));
    const blend = (a, b) => a + (b - a) * close;
    view(
      blend(18.959, 8.521),
      blend(30.64, 10.577),
      blend(0.841, 0.612),
      blend(1.64, p.z - 0.473),
      0.027 + close * 0.087 * p.x,
      actor,
      p.x * close,
    );
    const showingGoal = mode === "map" && chosen >= 0 && actor.path.length > 0;
    destinationPin.hidden = !showingGoal;
    if (showingGoal) {
      const station = stations[chosen];
      if (destinationPin.dataset.place !== station.id) {
        destinationPin.dataset.place = station.id;
        icon(destinationPin, station.symbol);
      }
      const [x, z] = buildings[station.id];
      Object.assign(goal, { x, y: station.id === "trains" ? 5.5 : 4.9, z });
    }
    animate(dt, t, mode === "map" ? 7.42 : 3.643);
    trace(actor, t);
    if (riding) {
      kid.root.position.set(p.x, 0.631, p.z);
      kid.root.rotation.y = 0.027 + close * 0.087 * p.x;
      kid.body.rotation.x = -0.092;
    } else if (mode === "boarding" || mode === "leaving") {
      kid.root.position.y = 0.071 + 0.581 * clamp(1 - distance(actor, p) / 1.29, 0, 1);
    }
    if (mode === "map") kid.root.scale.setScalar(1.22);
    else if (mode === "entering") kid.root.scale.setScalar(1.22 - 0.22 * close);
    splash = Math.max(0, splash - dt);
    rock = Math.max(0, rock - dt);
    chimney(t);
    digger.reach(3.55, 1.01 + 0.5 * Math.cos(t * 1.46), 0.12, 0);
    boat.position.x = Math.sin(0.244 * t) * 5.127;
    boat.rotation.z = 0.075 * Math.sin(2 * t) + rock * 0.24 * Math.sin(rock * 12);
    boat.position.y = -0.79 + rock * 0.37 * Math.abs(Math.sin(rock * 7));
    ripple.forEach((m, i) => (m.position.y = -0.82 + 0.037 * Math.sin(t * 1.62 + i)));
    bus.root.position.x = -3.76 + 0.32 * Math.sin(t * 1.344);
    truck.special.rotation.z = 0.369 + 0.198 * Math.sin(t * 1.72);
    ambulance.body.position.y = Math.sin(t * 2.1) * 0.034;
    truck.flash.visible = Math.sin(t * 3.72) > 0.03;
    ducks.forEach((d, i) => {
      const a = t * 0.74 - i * 0.848;
      const jump = Math.max(0, Math.sin((1.28 - splash) * 7 - i * 1.2)) * splash;
      d.position.set(
        pond.position.x + Math.sin(a) * 0.815,
        0.075 + jump * 0.68,
        pond.position.z + Math.cos(a) * 0.504,
      );
      d.rotation.y = a;
    });
  }
  return {
    enter,
    tap,
    tick,
    back,
    leave() {
      actor.path = [];
      rail.hidden = whistle.hidden = true;
      delete document.body.dataset.rail;
    },
  };
}
