import { Vector3 } from "../vendor/three.js";
import { group, box, ball, white, sun, red, aqua, blue } from "../src/toys.js";
import { kitten, smoke } from "./kit.js";
import { clamp } from "../src/routes.js";
import { icon } from "./pictures.js";
import { notes, effect, quiet } from "./sound.js";
import { excavator } from "./excavator.js";
import { tower } from "./crane.js";
import { yard, truck, mound, playhouse, heights } from "./yard.js";

const mix = (a, b, u) => a + (b - a) * u;
function ease(t, a, b) {
  const u = clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}
const truckX = -3.26,
  truckZ = 3.92;
const sites = {
  truck: { x: truckX, y: 1.044, z: truckZ },
  pallet: { x: 2.849, y: 0.33, z: truckZ },
};
const piles = [
  [-0.03, 0.537],
  [-0.851, -0.981],
  [0.912, -0.967],
];
const feet = { digger: { x: -2.39, z: 1.729 }, crane: { x: 4.35, z: -0.937 } };
const start = { x: 0, z: 2.329 };
const parked = { x: 2.574, y: 3.55, z: -2.811 };
const rest = [3.268, 1.85, -0.12, 0];
const folded = [1.811, 1.174, -1.075, 0];

export function construction({
  scene,
  kid,
  actor,
  spawn,
  walk,
  view,
  animate,
  marker,
  ground,
  near,
}) {
  yard(scene);
  const machine = excavator(scene),
    crane = tower(scene),
    lorry = truck(scene);
  machine.root.position.set(-4.053, 0.04, -0.361);
  const parts = playhouse(scene);
  const soil = piles.map(([x, z], i) => {
    const pile = mound(scene, i);
    pile.position.set(x, 0.08, z);
    return pile;
  });
  const loads = piles.map((_, i) => {
    const pile = mound(lorry.bin, i);
    pile.scale.setScalar(0.7);
    pile.position.set((i - 1) * 0.797, 0.37, 0);
    return pile;
  });
  const slab = box(scene, 0xc2ccd1, 0, 0.19, -0.376, 3.73, 0.31, 2.856, 0.097);
  const cat = kitten(scene);
  const mist = group(scene);
  const chimney = smoke(mist, 1, 4.895, -0.85);
  const confetti = Array.from({ length: 36 }, (_, i) =>
    box(scene, [red, sun, aqua, blue, white][i % 5], 0, 0, 0, 0.164, 0.234, 0.055),
  );
  const dust = Array.from({ length: 13 }, (_, i) =>
    ball(scene, i % 2 ? 0xa46642 : 0xe8a456, 0, 0, 0, 0.112),
  );
  const nav = document.createElement("nav");
  nav.id = "tools";
  nav.hidden = true;
  nav.setAttribute("aria-label", "Construction tools");
  document.getElementById("veil").before(nav);
  function button(label, symbol, fn) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", label);
    b.onclick = fn;
    icon(b, symbol);
    nav.append(b);
    return b;
  }
  const exit = button("Get out of machine", "exit", out);
  const horn = button("Machine horn", "horn", () => effect("horn"));
  const again = button("Build again", "again", reset);
  const hook = new Vector3(),
    seat = new Vector3();
  const target = { x: 0, y: 0, z: -0.376 };
  const prompt = { x: 0, y: 0, z: 0 };
  const digPoint = { x: 0, y: 2.61, z: 0 };
  let scoops = 0,
    level = 0,
    location = "truck",
    driver = null,
    phase = "dig",
    initialized = false,
    job = null,
    approach = null,
    party = 0,
    climb = 0;
  let cabHint, digHint, craneHint, pickHint, placeHint, spareHint, petHint;
  // Motion is advanced only by the active scene clock, including after a visit to the map.
  function move(duration, update, finish) {
    job = { duration, update, finish, elapsed: 0 };
  }
  function reset() {
    if (job) return;
    quiet();
    driver = approach = null;
    walk(start);
    Object.assign(actor, start, { angle: -Math.PI / 2 });
    kid.root.scale.setScalar(1.174);
    initialized = true;
    phase = "dig";
    scoops = level = party = climb = 0;
    location = "truck";
    soil.forEach((o) => o.scale.setScalar(1));
    for (const o of loads) o.visible = false;
    for (const o of parts) o.visible = false;
    lorry.bin.visible = true;
    lorry.root.position.set(truckX, 0, truckZ);
    machine.dirt.visible = false;
    machine.reach(...rest);
    hook.copy(parked);
    slab.visible = false;
    notes([392, 523, 659]);
  }
  function out() {
    if (!driver) return;
    Object.assign(actor, feet[driver], { angle: -Math.PI / 2 });
    kid.root.scale.setScalar(1.174);
    driver = null;
    climb = 0;
    notes([494, 330]);
  }
  function board(type) {
    if (job || approach || driver || phase === "built") return;
    approach = type;
    const to = feet[type];
    const path = [{ x: actor.x, z: 1.94 }, { x: to.x, z: 1.94 }, to];
    walk(path, () => {
      climb = 0.615;
      approach = null;
      driver = type;
      notes([440, 659]);
    });
  }
  function dig(index = soil.findIndex((p) => p.scale.x > 0)) {
    if (phase !== "dig" || job) return;
    if (!driver) return board("digger");
    const [x, z] = piles[index];
    const radius = Math.hypot(x + 4.053, z + 0.361) + 0.371;
    const angle = Math.atan2(z + 0.361, x + 4.053);
    const dump = Math.atan2(truckZ + 0.361, truckX + 4.053);
    const pose = [radius, 0.79, angle, -0.174];
    const frames = [
      [0, rest],
      [0.41, [radius, 1.31, angle, 0.44]],
      [0.659, pose],
      [0.969, [radius - 0.369, 2.77, angle, -0.456]],
      [1.599, [4.681, 2.99, dump, -0.466]],
      [1.926, [4.68, 2.63, dump, 1.065]],
      [2.157, [4.447, 2.924, dump, 0.245]],
      [2.798, scoops === 2 ? folded : rest],
    ];
    let emptied = false;
    effect("dig");
    move(
      2.798,
      (t) => {
        const end = frames.findIndex(([at], i) => i > 0 && at >= t);
        const [a, from] = frames[end - 1],
          [b, to] = frames[end];
        machine.reach(...from.map((v, i) => mix(v, to[i], ease(t, a, b))));
        soil[index].scale.setScalar(1 - ease(t, 0.453, 0.759));
        machine.dirt.visible = t > 0.592 && t < 1.804;
        if (t >= 1.804 && !emptied) {
          emptied = true;
          loads[scoops].visible = true;
          effect("clunk");
        }
        const falling = t > 1.804;
        const u = (t - (falling ? 1.804 : 0.56)) / 0.459;
        dust.forEach((p, i) => {
          p.visible = u > 0 && u < 1;
          if (!p.visible) return;
          p.position.set(
            (falling ? truckX : x) + Math.cos(i * 4) * u,
            (falling ? 2.328 - u : 0.32) + Math.sin(u * Math.PI) * (0.31 + 0.077 * i),
            (falling ? truckZ : z) + Math.sin(i * 4) * u * 0.64,
          );
          p.scale.setScalar(0.126 * (1 - u));
        });
      },
      () => {
        scoops++;
        if (scoops === 3) {
          out();
          walk(start, () => (actor.angle = -Math.PI / 2));
          slab.visible = true;
          deliver();
        } else notes([494, 659]);
      },
    );
  }
  function site(name) {
    return name === "house"
      ? { x: 0, z: -0.376, y: 0.345 + heights.slice(0, level).reduce((s, h) => s + h, 0) }
      : sites[name];
  }
  function drive(x) {
    lorry.root.position.x = x;
    lorry.wheels.forEach((w) => (w.rotation.z = -x / 0.476));
  }
  function deliver() {
    phase = "delivery";
    let swapped = false;
    move(
      1.96,
      (t) => {
        const gone = ease(t, 0, 0.94) - ease(t, 1.02, 1.96);
        drive(truckX - 11 * gone);
        if (t >= 0.94) {
          if (!swapped) {
            swapped = true;
            lorry.bin.visible = false;
            location = "truck";
            parts[level].visible = true;
          }
          parts[level].position.set(lorry.root.position.x, sites.truck.y, truckZ);
        }
      },
      () => {
        phase = "pick";
        notes([440, 659, 880]);
      },
    );
  }
  function lift() {
    if (phase !== "pick" || job) return;
    if (!driver) return board("crane");
    const from = hook.clone(),
      load = parts[level],
      h = heights[level],
      base = site(location);
    const top = base.y + h;
    effect("lift");
    move(
      1.936,
      (t) => {
        const u = ease(t, 0, 0.716);
        hook.x = mix(from.x, base.x, u);
        hook.z = mix(from.z, base.z, u);
        hook.y =
          mix(from.y, 4.889, u) +
          (top - 4.889) * ease(t, 0.716, 1.241) +
          (5.21 - top) * ease(t, 1.33, 1.936);
        if (t >= 1.241) load.position.y = hook.y - h;
      },
      () => {
        phase = "carry";
        notes([587, 784]);
      },
    );
  }
  function place(where) {
    if (phase !== "carry" || job) return;
    if (!driver) return board("crane");
    const from = hook.clone(),
      to = site(where),
      h = heights[level],
      load = parts[level];
    effect("lift");
    move(
      1.675,
      (t) => {
        const u = ease(t, 0, 0.946);
        hook.x = mix(from.x, to.x, u);
        hook.z = mix(from.z, to.z, u);
        hook.y = mix(from.y, to.y + h, ease(t, 0.96, 1.675));
        load.position.set(hook.x, hook.y - h, hook.z);
      },
      () => {
        effect("clunk");
        location = where;
        if (where === "house") level++;
        const from = hook.clone();
        move(
          0.771,
          (t) => {
            hook.y = mix(from.y, 5.322, ease(t, 0, 0.35));
            if (where === "house") {
              const s = ease(t, 0.32, 0.771);
              hook.x = mix(from.x, parked.x, s);
              hook.z = mix(from.z, parked.z, s);
              hook.y = mix(hook.y, parked.y, s);
            }
          },
          () => {
            if (where !== "house") {
              phase = "pick";
              return;
            }
            if (level < 3) {
              deliver();
              return;
            }
            out();
            phase = "built";
            walk(
              [
                { x: 3.244, z: 1.74 },
                { x: 1.03, z: 1.937 },
              ],
              () => (actor.angle = -Math.PI / 2),
            );
            celebrate();
          },
        );
      },
    );
  }
  function celebrate() {
    party = 2.36;
    effect("meow");
    notes([523, 659, 784, 1047], 0.167);
  }
  function enter() {
    spawn(start, 1.174);
    if (!initialized) reset();
    if (driver) Object.assign(actor, feet[driver]);
    approach = null;
    cabHint = marker(
      "Climb into excavator",
      { x: -4.496, y: 4.546, z: 0.06 },
      () => board("digger"),
      "board",
      62,
    );
    digHint = marker("Dig a scoop", digPoint, dig, "scoop", 66);
    craneHint = marker(
      "Climb into crane",
      { x: 4.73, y: 5.999, z: -1.31 },
      () => board("crane"),
      "board",
      62,
    );
    pickHint = marker("Lift house piece", prompt, lift, "hook", 64);
    placeHint = marker("Place on house", target, () => place("house"), "place", 66);
    spareHint = marker(
      "Move to spare pad",
      prompt,
      () => place(location === "truck" ? "pallet" : "truck"),
      "place",
      54,
    );
    petHint = marker("Play with new house", { x: 0, y: 5.536, z: -0.376 }, celebrate, "🐱", 60);
    spareHint.classList.add("spare");
    for (const b of [cabHint, digHint, craneHint, pickHint, placeHint]) b.classList.add("guide");
    controls();
  }
  function controls() {
    const ready = !approach && !job && !climb;
    const digging = phase === "dig";
    cabHint.hidden = !(ready && digging && !driver);
    digHint.hidden = !(ready && digging && driver);
    if (!digHint.hidden) {
      const next = soil.find((o) => o.scale.x > 0).position;
      digPoint.x = next.x;
      digPoint.z = next.z;
    }
    craneHint.hidden = !(ready && !driver && (phase === "pick" || phase === "carry"));
    pickHint.hidden = !(ready && driver && phase === "pick");
    placeHint.hidden = spareHint.hidden = !(ready && driver && phase === "carry");
    petHint.hidden = phase !== "built";
    exit.hidden = horn.hidden = !driver || !!climb;
    again.hidden = !ready || !!driver || (!scoops && phase === "dig");
    nav.hidden = exit.hidden && again.hidden;
    const dest = site(phase === "carry" ? (location === "truck" ? "pallet" : "truck") : location);
    Object.assign(prompt, dest);
    prompt.y += phase === "carry" ? 1.541 : (heights[level] || 0) + 1.363;
    target.y = site("house").y + 1.636;
    document.body.dataset.build = job ? "moving" : approach ? "walking" : phase;
    document.body.dataset.machine = climb ? "climbing" : driver || "foot";
  }
  function tap(x, y) {
    if (job || approach || climb) return;
    if (phase === "built") {
      if (near(x, y, [{ x: 0, y: 1.695, z: 0, r: 2.268, action: celebrate }])) return;
    } else if (phase === "dig") {
      if (
        near(x, y, [
          { x: -4.14, y: 1.759, z: 0, r: 2.294, action: dig },
          ...soil.flatMap((p, i) =>
            p.scale.x > 0
              ? [{ x: p.position.x, y: 0.53, z: p.position.z, r: 1.361, action: () => dig(i) }]
              : [],
          ),
          { x: 0, y: 0.44, z: -0.376, r: 2.526, action: dig },
          { x: truckX, y: 1, z: truckZ, r: 2.56, action: () => effect("horn") },
        ])
      )
        return;
    } else {
      const spare = location === "truck" ? "pallet" : "truck";
      const action = () => (phase === "pick" ? lift() : place("house"));
      if (
        near(x, y, [
          { x: 4.73, y: 3.526, z: -2.34, r: 1.962, action },
          { x: 4.73, y: 0.671, z: -2.94, r: 1.566, action },
          { ...site(location), y: 1.314, r: 2.142, action },
          { ...site(spare), r: 2.076, action: () => (phase === "carry" ? place(spare) : lift()) },
          { x: 0, y: site("house").y * 0.633, z: -0.376, r: 2.197, action },
          { x: hook.x, y: hook.y - 0.48, z: hook.z, r: 1.788, action },
        ])
      )
        return;
    }
    if (!driver) {
      const point = ground(x, y);
      walk({ x: clamp(point.x, -1.24, 4.916), z: clamp(point.z, 1.827, 2.458) });
    }
  }
  function tick(dt, t) {
    view(15.91, 15.94, 0.594, 0.129, 0.034);
    climb = Math.max(0, climb - dt);
    if (job) {
      job.elapsed = Math.min(job.elapsed + dt, job.duration);
      job.update(job.elapsed);
      if (job.elapsed >= job.duration) {
        const fn = job.finish;
        job = null;
        fn();
      }
    }
    controls();
    animate(dt, t, 5.92);
    crane.aim(hook);
    if (driver) {
      const anchor = driver === "digger" ? machine.seat : crane.seat;
      anchor.getWorldPosition(seat);
      const u = 1 - ease(climb, 0, 0.615);
      kid.root.position.lerp(seat, u);
      kid.root.position.y += 0.53 * Math.sin(u * Math.PI);
      kid.root.rotation.y = 0.084;
      kid.root.scale.setScalar(mix(1.174, driver === "digger" ? 0.953 : 0.996, u));
    }
    party = Math.max(0, party - dt);
    mist.visible = cat.visible = phase === "built";
    cat.position.set(-0.724, 0.083 + Math.abs(Math.sin(party * 7)) * party * 0.284, 1.834);
    cat.rotation.y = 0.28 * Math.sin(t * 2);
    if (cat.visible) chimney(t);
    confetti.forEach((p, i) => {
      const u = (2.36 - party) / 2.36;
      p.visible = party > 0;
      if (!p.visible) return;
      p.position.set(
        Math.cos(i * 2.4) * u * (3 + (i % 5)),
        4.294 + u * (6 + (i % 4)) - 14 * u * u,
        Math.sin(i * 2.4) * u * 4,
      );
      p.rotation.set(7 * u, i + u * 16, 14 * u);
    });
  }
  return {
    enter,
    tick,
    tap,
    leave() {
      nav.hidden = true;
      delete document.body.dataset.build;
      delete document.body.dataset.machine;
    },
  };
}
