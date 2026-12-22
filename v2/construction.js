import { Vector3, MeshBasicMaterial } from "../vendor/three.js";
import { group, box, ball, hoop, white, sun, red, aqua, blue } from "../src/toys.js";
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
  project,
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
  const scoopRing = hoop(scene, new MeshBasicMaterial({ color: 0xfff399 }), 0, 0, 0, 1.05, 0.073);
  scoopRing.rotation.x = -Math.PI / 2;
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
  const digPoint = { x: 0, y: 3.46, z: -1.25 };
  let grip = null,
    pendingDrop = null,
    selectedPile = -1;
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
    cancelGrab();
    selectedPile = -1;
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
    cancelGrab();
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
    selectedPile = index;
    const [x, z] = piles[index];
    const radius = Math.hypot(x + 4.053, z + 0.361) + 0.371;
    const angle = Math.atan2(z + 0.361, x + 4.053);
    const binX = truckX + loads[scoops].position.x;
    const dump = Math.atan2(truckZ + 0.361, binX + 4.053);
    const reach = Math.hypot(truckZ + 0.361, binX + 4.053);
    const pose = [radius, 0.79, angle, -0.174];
    const frames = [
      [0, rest],
      [0.41, [radius, 1.31, angle, 0.44]],
      [0.659, pose],
      [0.969, [radius - 0.369, 2.77, angle, -0.456]],
      [1.599, [reach + 0.23, 3.19, dump, -0.466]],
      [1.926, [reach, 2.93, dump, 1.065]],
      [2.157, [4.447, 2.924, dump, 0.245]],
      [2.798, scoops === 2 ? folded : rest],
    ];
    let emptied = false;
    effect("dig");
    move(
      2.37,
      (elapsed) => {
        const t = (elapsed / 2.37) * frames.at(-1)[0];
        const end = frames.findIndex(([at], i) => i > 0 && at >= t);
        const [a, from] = frames[end - 1],
          [b, to] = frames[end];
        machine.reach(...from.map((v, i) => mix(v, to[i], ease(t, a, b))));
        soil[index].scale.setScalar(1 - ease(t, 0.453, 0.759));
        machine.dirt.visible = t > 0.592 && t < 1.804;
        // Let the scoop fall into the matching spot in the bed before it settles.
        if (t >= 1.804) {
          const load = loads[scoops];
          const fall = clamp((t - 1.804) / 0.31, 0, 1);
          load.visible = true;
          load.position.y = 0.37 + 1.065 * (1 - fall * fall);
          load.scale.setScalar(0.43 + 0.27 * fall);
        }
        if (t >= 2.114 && !emptied) {
          emptied = true;
          effect("clunk");
        }
        const falling = t > 1.804;
        const u = (t - (falling ? 1.804 : 0.56)) / 0.459;
        dust.forEach((p, i) => {
          p.visible = u > 0 && u < 1;
          if (!p.visible) return;
          p.position.set(
            (falling ? binX : x) + Math.cos(i * 4) * u,
            (falling ? 2.328 - u : 0.32) + Math.sin(u * Math.PI) * (0.31 + 0.077 * i),
            (falling ? truckZ : z) + Math.sin(i * 4) * u * 0.64,
          );
          p.scale.setScalar(0.158 * (1 - u));
        });
      },
      () => {
        selectedPile = -1;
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
      1.58,
      (t) => {
        const gone = ease(t, 0, 0.76) - ease(t, 0.82, 1.58);
        drive(truckX - 11 * gone);
        if (t >= 0.76) {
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
    if (phase !== "pick" || job || climb) return;
    if (!driver) return board("crane");
    const from = hook.clone(),
      load = parts[level],
      h = heights[level],
      base = site(location);
    const top = base.y + h;
    let attached = false;
    effect("lift");
    move(
      1.38,
      (t) => {
        const u = ease(t, 0, 0.51);
        hook.x = mix(from.x, base.x, u);
        hook.z = mix(from.z, base.z, u);
        hook.y =
          mix(from.y, 4.889, u) +
          (top - 4.889) * ease(t, 0.51, 0.88) +
          (5.21 - top) * ease(t, 0.95, 1.38);
        if (t >= 0.88) {
          if (!attached) notes([784], 0.09);
          attached = true;
          load.position.y = hook.y - h;
        }
      },
      () => {
        phase = "carry";
        if (pendingDrop) {
          const to = pendingDrop;
          pendingDrop = null;
          place(to);
        } else notes([587, 784]);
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
    const travel = clamp(Math.hypot(to.x - from.x, to.z - from.z) * 0.136, 0.13, 0.85);
    effect("lower");
    move(
      travel + 0.58,
      (t) => {
        const u = ease(t, 0, travel);
        hook.x = mix(from.x, to.x, u);
        hook.z = mix(from.z, to.z, u);
        hook.y = mix(from.y, to.y + h, ease(t, travel, travel + 0.58));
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
    // A little slip still counts as a tap. Sliding from the bucket to a
    // particular mound should scoop that mound, just like tapping it directly.
    digHint.onpointerdown = (e) => {
      if (e.isPrimary && e.button === 0) digHint.setPointerCapture(e.pointerId);
    };
    digHint.onpointerup = (e) => {
      if (!e.isPrimary || e.button !== 0 || digHint.hidden) return;
      if (!near(e.clientX, e.clientY, digTargets())) {
        const box = digHint.getBoundingClientRect();
        if (
          Math.hypot(e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2) <
          box.width
        )
          dig();
      }
    };
    craneHint = marker(
      "Climb into crane",
      { x: 4.73, y: 5.999, z: -1.31 },
      () => board("crane"),
      "board",
      62,
    );
    pickHint = marker("Lift house piece", prompt, lift, "hook", 64);
    pickHint.onpointerdown = grab;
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
      digPoint.z = Math.min(-1.25, next.z - 0.48);
    }
    craneHint.hidden = !(ready && !driver && (phase === "pick" || phase === "carry"));
    pickHint.hidden = !(ready && driver && phase === "pick");
    const choosing = (ready && driver && phase === "carry") || grip?.moved || pendingDrop;
    placeHint.hidden = spareHint.hidden = !choosing;
    const hover = grip?.destination || pendingDrop;
    placeHint.classList.toggle("hover", hover === "house");
    spareHint.classList.toggle("hover", !!hover && hover !== "house");
    petHint.hidden = phase !== "built";
    exit.hidden = horn.hidden = !driver || !!climb;
    again.hidden = !ready || !!driver || (!scoops && phase === "dig");
    nav.hidden = exit.hidden && again.hidden;
    const dest = site(choosing ? spareSite() : location);
    Object.assign(prompt, dest);
    prompt.y += choosing ? 1.541 : (heights[level] || 0) + 1.363;
    target.y = site("house").y + 1.636;
    document.body.dataset.build = job ? "moving" : approach ? "walking" : phase;
    document.body.dataset.machine = climb ? "climbing" : driver || "foot";
  }
  function spareSite() {
    return location === "truck" ? "pallet" : "truck";
  }
  // Use the same two landing zones for a tap and a drag. Include the whole
  // house, even when its roof and the guide are well above the foundation.
  function landing(x, y) {
    const spare = spareSite();
    let best = Infinity,
      chosen = null;
    for (const name of ["house", spare]) {
      const base = site(name);
      const p = project(base.x, base.y, base.z);
      const high = project(base.x, base.y + 1.68, base.z);
      const low = project(base.x, name === "house" ? 0 : base.y, base.z);
      const r = Math.max(36, Math.abs(project(base.x + 2.05, base.y, base.z).x - p.x));
      const score = Math.hypot(x - p.x, y - clamp(y, high.y, low.y)) / r;
      if (score < 1 && score < best) {
        best = score;
        chosen = name;
      }
    }
    return chosen;
  }
  function cancelGrab() {
    grip?.listeners.abort();
    grip = null;
    pendingDrop = null;
  }
  function grab(e) {
    if (!e.isPrimary || e.button !== 0 || job || grip || climb || driver !== "crane") return false;
    const load = parts[level].position;
    const mid = project(load.x, load.y + heights[level] / 2, load.z);
    const r = Math.max(34, Math.abs(mid.x - project(load.x + 1.83, load.y, load.z).x));
    const x = e.clientX,
      y = e.clientY;
    if (e.currentTarget !== pickHint && Math.hypot(x - mid.x, y - mid.y) > r) return false;
    const canvas = document.querySelector("canvas");
    canvas.setPointerCapture(e.pointerId);
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    grip = { listeners, moved: false, destination: null };
    function track(event) {
      if (event.pointerId !== e.pointerId) return;
      const px = event.clientX,
        py = event.clientY;
      if (!grip.moved && Math.hypot(px - x, py - y) < 14) return;
      grip.moved = true;
      grip.destination = landing(px, py);
      grip.point = ground(px, py);
    }
    canvas.addEventListener("pointermove", track, options);
    canvas.addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerId !== e.pointerId) return;
        track(event);
        const to = grip.destination;
        cancelGrab();
        if (!to) return;
        if (job) pendingDrop = to;
        else place(to);
      },
      options,
    );
    canvas.addEventListener(
      "lostpointercapture",
      (event) => {
        if (event.pointerId === e.pointerId) cancelGrab();
      },
      options,
    );
    window.addEventListener("resize", cancelGrab, options);
    document.addEventListener("visibilitychange", cancelGrab, options);
    if (phase === "pick") lift();
    else notes([587, 784], 0.09);
    return true;
  }
  function steer(dt) {
    // Keep the piece above the work area. A missed or cancelled drag returns
    // to a safe hover, so the child can simply try again or tap an arrow.
    const dest = grip?.destination;
    const point = dest ? site(dest) : grip?.point || site(location);
    const u = 1 - Math.exp(-12 * dt);
    hook.x = mix(hook.x, clamp(point.x, truckX, sites.pallet.x), u);
    hook.z = mix(hook.z, clamp(point.z, -0.376, truckZ), u);
    parts[level].position.set(hook.x, hook.y - heights[level], hook.z);
  }
  function digTargets() {
    return soil.flatMap((p, i) =>
      p.scale.x > 0
        ? [{ x: p.position.x, y: 0.53, z: p.position.z, r: 1.361, action: () => dig(i) }]
        : [],
    );
  }
  function tap(x, y) {
    if (job || approach || climb) return;
    if (phase === "built") {
      if (near(x, y, [{ x: 0, y: 1.695, z: 0, r: 2.268, action: celebrate }])) return;
    } else if (phase === "dig") {
      if (
        near(x, y, [
          { x: -4.14, y: 1.759, z: 0, r: 2.294, action: dig },
          ...digTargets(),
          { x: truckX, y: 1, z: truckZ, r: 2.56, action: () => effect("horn") },
        ])
      )
        return;
      if (near(x, y, [{ x: 0, y: 0.44, z: -0.376, r: 2.526, action: dig }])) return;
    } else {
      if (phase === "carry" && driver) {
        const to = landing(x, y);
        if (to) place(to);
        else notes([587], 0.11);
        return;
      }
      const action = () => (driver ? lift() : board("crane"));
      if (
        near(x, y, [
          { x: 4.73, y: 3.526, z: -2.34, r: 1.962, action },
          { x: 4.73, y: 0.671, z: -2.94, r: 1.566, action },
          { ...site(location), y: 1.314, r: 2.142, action },
          { ...site(spareSite()), r: 2.076, action },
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
    view(15.38, 14.6, 0.68, innerWidth > innerHeight ? -0.82 : 0.129, 0.034);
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
    scoopRing.visible = selectedPile >= 0;
    if (scoopRing.visible) {
      const [x, z] = piles[selectedPile];
      scoopRing.position.set(x, 0.22, z);
      scoopRing.scale.setScalar(1.19 + 0.08 * Math.sin(12 * t));
    }
    if (!job && phase === "carry") steer(dt);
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
    grab,
    tap,
    leave() {
      cancelGrab();
      nav.hidden = true;
      delete document.body.dataset.build;
      delete document.body.dataset.machine;
    },
  };
}
