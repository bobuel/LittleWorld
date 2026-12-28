import { Vector3 } from "../vendor/three.js";
import { group, box, ball, bake, vehicle, white, ink, red, blue, sun, glass } from "../src/toys.js";
import { clamp } from "../src/routes.js";
import { park, friend, ward, roadPoint, colors, skin } from "./clinic.js";
import { effect, notes, greet } from "./sound.js";
import { icon } from "./pictures.js";

const turns = Math.PI * 2;
const mix = (a, b, u) => a + (b - a) * u;
function ease(x, a = 0, b = 1) {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}
const calls = [
  { x: -4.08, z: 6.94, angle: turns - 2.31, label: "Help by the pond" },
  { x: 4.08, z: 6.94, angle: 2.31, label: "Help by the swings" },
];
const home = { x: -2.98, z: -1.19 };
const toolSpot = { x: 3.05, y: 3.035, z: 0.45 };
const tools = {
  listen: ["Listen to heartbeat", "listen"],
  plaster: ["Put on a bandage", "plaster"],
  cool: ["Give a cool pack", "cool"],
  cuddle: ["Give a teddy bear", "teddy"],
};

// The small faces stay visible in the windows even as the van turns.
function passenger(parent, x, color, tone, back) {
  const pair = group(parent);
  for (const s of [-1, 1]) {
    const win = group(pair, x, 1.443, 0.766 * s);
    if (s < 0) win.rotation.y = Math.PI;
    if (back) box(win, glass, 0, 0, -0.034, 0.587, 0.614, 0.099, 0.049);
    ball(win, tone, 0, -0.026, 0.054, 0.217, 0.215, 0.091);
    ball(win, color, 0, 0.122, 0.06, 0.244, 0.149, 0.105);
    for (const d of [-1, 1]) ball(win, ink, d * 0.081, -0.014, 0.143, 0.023, 0.034, 0.018);
  }
  bake(pair);
  return pair;
}
export function emergency({ scene, kid, actor, spawn, walk, animate, marker, view, near, ground }) {
  const outside = group(scene),
    inside = group(scene);
  const doors = park(outside);
  const van = vehicle(outside, "ambulance");
  const driver = passenger(van.root, 0.54, red, 0xffba83, false);
  const passengers = colors.map((c, i) => passenger(van.root, -0.712, c, skin[i], true));
  const pals = calls.map((_, i) => friend(scene, i));
  const { scope, plaster, cool, bear, pulse } = ward(inside);
  const hearts = Array.from({ length: 12 }, (_, i) => {
    const h = group(inside);
    for (const s of [-1, 1])
      ball(h, [0xff576d, sun, 0xe58aff][i % 3], s * 0.077, 0, 0, 0.13, 0.214, 0.075).rotation.z =
        -s * 0.65;
    bake(h);
    return h;
  });
  const veil = document.getElementById("veil");
  const curtain = document.createElement("div");
  curtain.id = "clinic-curtain";
  veil.before(curtain);
  const nav = document.createElement("nav");
  nav.id = "rescueRide";
  nav.setAttribute("aria-label", "Ambulance controls");
  veil.before(nav);
  function button(label, picture, fn) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", label);
    icon(b, picture);
    b.onclick = fn;
    nav.append(b);
    return b;
  }
  const siren = button("Ambulance siren", "police", signal);
  const horn = button("Ambulance horn", "horn", () => effect("horn"));
  const exit = button("Get out of ambulance", "exit", () => {
    if (stage === "choose") {
      spawnAtDoor();
      go("start");
    }
  });
  const again = button("Help another patient", "ambulance", nextCall);
  const rear = new Vector3(),
    ramp = new Vector3();
  let stage = "start",
    age = 0,
    selected = 0,
    light = 0,
    joy = 0,
    greeting = 0,
    care;
  let entrance = { ...home },
    pin = {},
    route = 0,
    sceneAge = 0;
  const needs = ["plaster", "cool"];
  function go(next) {
    stage = next;
    age = 0;
  }
  function signal() {
    light = 1.62;
    effect("siren");
  }
  function spawnAtDoor() {
    Object.assign(actor, home, { angle: -Math.PI / 2, path: [] });
    kid.root.scale.setScalar(1.31);
  }
  function board() {
    if (stage !== "start") return;
    entrance = { x: actor.x, z: actor.z };
    actor.path = [];
    greet("ambulance", greeting++ % 2);
    go("boarding");
  }
  function drive(i) {
    if (stage !== "choose") return;
    selected = i;
    care = needs[i];
    go("outbound");
    signal();
  }
  function load() {
    if (stage !== "pickup") return;
    go("loading");
    notes([440, 659], 0.16);
  }
  function toHospital() {
    if (stage !== "aboard") return;
    go("returning");
    signal();
  }
  function use() {
    if (stage === "listen") {
      go("checking");
    } else if (stage === care) {
      go("treating");
      notes([494, 659]);
    } else if (stage === "cuddle") {
      go("hugging");
      notes([659, 784]);
    } else if (stage === "happy") celebrate();
  }
  function celebrate() {
    joy = 2.05;
    notes([523, 659, 784, 1047], 0.155);
  }
  function nextCall() {
    if (stage !== "happy") return;
    needs[selected] = care === "cool" ? "plaster" : "cool";
    go("again");
    notes([784, 587]);
  }
  function enter() {
    spawn(stage === "start" ? actor : home, 1.31);
    if (!sceneAge) spawnAtDoor();
    curtain.hidden = false;
    pin = {};
    function hint(id, name, p, action, symbol) {
      const el = marker(name, p, action, symbol, 64);
      el.classList.add("guide");
      pin[id] = el;
      return el;
    }
    hint("board", "Get in ambulance", { x: 1.636, y: 3.6, z: -1.99 }, board, "board");
    calls.forEach(({ label, x, z }, i) => {
      hint("patient" + i, label, { x, y: 3.92, z }, () => drive(i), "heart");
      hint("load" + i, "Pick up patient " + (i + 1), { x, y: 3.8, z }, load, "board");
    });
    hint(
      "hospital",
      "Take patient to hospital",
      { x: 0, y: 5.66, z: -5.02 },
      toHospital,
      "hospital",
    );
    for (const [id, [name, picture]] of Object.entries(tools)) {
      const b = hint(id, name, toolSpot, use, picture);
      // Tapping the tool or sliding it onto the patient both work.
      b.onpointerdown = (e) => {
        if (e.isPrimary && e.button === 0) b.setPointerCapture(e.pointerId);
      };
      b.onpointerup = (e) => {
        if (e.isPrimary && e.button === 0 && stage === id) use();
      };
    }
    controls();
  }
  function controls() {
    for (const [id, b] of Object.entries(pin)) {
      const visible =
        id === "board"
          ? stage === "start"
          : id.startsWith("patient")
            ? stage === "choose"
            : id.startsWith("load")
              ? stage === "pickup" && id === "load" + selected
              : id === "hospital"
                ? stage === "aboard"
                : stage === id;
      b.hidden = !visible;
    }
    const riding = ["choose", "outbound", "pickup", "loading", "aboard", "returning"].includes(
      stage,
    );
    again.hidden = stage !== "happy";
    exit.hidden = stage !== "choose";
    siren.hidden = horn.hidden = !riding;
    nav.hidden = !riding && again.hidden;
    document.body.dataset.emergency = stage;
  }
  function tap(x, y) {
    const vanHit = { x: van.root.position.x, y: 1.23, z: van.root.position.z, r: 2.34 };
    if (stage === "start") {
      if (
        near(x, y, [
          { ...vanHit, action: board },
          ...calls.map((p) => ({ ...p, y: 1, r: 1.85, action: board })),
        ])
      )
        return;
      const p = ground(x, y);
      walk({ x: clamp(p.x, -3.66, 3.66), z: clamp(p.z, -1.23, -0.36) });
    } else if (stage === "choose") {
      near(x, y, [
        ...calls.map((p, i) => ({ ...p, y: 1, r: 2.47, action: () => drive(i) })),
        { ...vanHit, action: signal },
      ]);
    } else if (stage === "pickup") {
      near(x, y, [
        { ...calls[selected], y: 1, r: 2.64, action: load },
        { ...vanHit, action: load },
        { ...rear, r: 1.57, action: load },
      ]);
    } else if (stage === "aboard") {
      near(x, y, [
        { x: 0, y: 2.21, z: -4.718, r: 4.43, action: toHospital },
        { ...vanHit, action: toHospital },
      ]);
    } else if (stage in tools || stage === "happy") {
      near(x, y, [
        { x: 0, y: 2.55, z: 0, r: 2.18, action: use },
        { x: 3.04, y: 1.94, z: 0.52, r: 1.61, action: use },
      ]);
    } else if (stage === "outbound" || stage === "returning") signal();
  }

  // Motion, door openings and scene changes all pause when the player visits the map.
  function advance() {
    const dest = calls[selected].angle;
    if (stage === "boarding" && age >= 1.17) go("choose");
    if (stage === "outbound" || stage === "returning") {
      const returning = stage === "returning";
      const a = returning ? dest : 0,
        b = returning ? turns + 0.329 : dest;
      const u = clamp(age / (0.72 + (b - a) * 0.739), 0, 1);
      route = mix(a, b, u * 0.44 + 0.56 * ease(u));
      if (u === 1) {
        go(returning ? "arrival" : "pickup");
        notes([659, 784]);
      }
    }
    if (stage === "loading" && age >= 1.27) {
      go("aboard");
      notes([587, 784]);
    }
    if (stage === "arrival" && age >= 1.87) {
      go("listen");
      notes([523, 659]);
    }
    if (stage === "checking" && age >= 2.38) {
      go(care);
      notes([523, 659]);
    }
    if (stage === "treating" && age >= 1.09) {
      go("cuddle");
      notes([659, 880]);
    }
    if (stage === "hugging" && age >= 0.84) {
      go("happy");
      celebrate();
    }
    if (stage === "again" && age >= 0.43) {
      joy = light = route = 0;
      spawnAtDoor();
      go("start");
    }
  }
  function street(dt, t) {
    const p = roadPoint(route);
    const moving = stage === "outbound" || stage === "returning";
    const picking = stage === "pickup" || stage === "loading";
    const loading = stage === "loading";
    const unloading = stage === "arrival";
    const aboard = stage === "aboard" || stage === "returning";
    const boarding = stage === "boarding";
    const lift = boarding ? ease(age, 0.54, 1.14) : 0;
    const loaded = loading ? ease(age, 0.42, 1.05) : 0;
    const unload = unloading ? ease(age, 0.32, 1.58) : 0;
    const riding = stage !== "start" && !boarding;
    const zoom =
      stage === "outbound"
        ? ease(age, 0, 0.96)
        : picking
          ? 1
          : stage === "aboard"
            ? 1 - ease(age, 0, 0.74)
            : stage === "returning"
              ? Math.min(ease(age, 0, 0.77), 1 - ease(route, 5.6, turns))
              : unloading
                ? ease(age, 0, 1.37)
                : 0;
    view(
      mix(17.76, 11.97, zoom),
      mix(17.08, 12.46, zoom),
      0.707,
      mix(0.19, p.z + ease(route, 1.1, 2.26) * (1 - ease(route, 4.12, 5.34)), zoom),
      0.031,
      null,
      p.x * zoom * 0.788,
    );
    animate(dt, t, 5.4);
    van.root.position.set(p.x, 0.049, p.z);
    van.root.rotation.y = p.yaw;
    van.root.scale.setScalar(1.135);
    van.wheels.forEach((w) => (w.rotation.z = -route * 12.92));
    van.body.position.y = moving ? 0.032 * Math.sin(t * 22) : 0;
    van.door.rotation.y = boarding ? (ease(age, 0, 0.32) - ease(age, 0.89, 1.17)) * 1.334 : 0;
    van.special.rotation.y =
      -1.76 *
      (stage === "pickup"
        ? ease(age, 0, 0.42)
        : loading
          ? 1 - ease(age, 1.03, 1.27)
          : unloading
            ? ease(age, 0, 0.32) - ease(age, 0.84, 1.184)
            : 0);
    van.flash.visible = !(moving || light > 0) || Math.sin(t * 13) > -0.25;
    driver.visible = riding || lift > 0.76;
    van.root.localToWorld(rear.set(-1.64, 0.56, 0));
    van.root.localToWorld(ramp.set(-2.175, 0, 0));
    passengers.forEach(
      (head, i) =>
        (head.visible =
          i === selected && (aboard || (unloading && unload < 0.06) || loaded > 0.92)),
    );
    doors(ease(unload, 0.33, 0.74));
    kid.root.visible = !riding;
    if (boarding) {
      const u = ease(age, 0, 0.7);
      kid.root.position.set(
        mix(entrance.x, 0.55, u),
        0.06 + lift * 0.659 + 0.384 * Math.sin(lift * Math.PI),
        mix(entrance.z, -0.856, u) - 0.575 * lift,
      );
      kid.root.scale.setScalar(1.31 * (1 - lift));
      kid.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(i * Math.PI + age * 16) * 0.66));
    }
    pals.forEach(({ root, pose }, i) => {
      const c = calls[i],
        chosen = i === selected;
      root.visible = !(
        chosen &&
        (aboard || loaded >= 1 || (unloading && (unload <= 0.02 || unload >= 1)))
      );
      root.rotation.set(0, 0, 0);
      pose(t, false, stage === "choose" || (stage === "pickup" && chosen));
      const hop = 0.063 * Math.abs(Math.sin(t * 4 + i));
      root.position.set(c.x, 0.045 + hop, c.z);
      root.scale.setScalar(1.022);
      if (chosen && loading) {
        const u = ease(age, 0, 0.686),
          v = ease(age, 0.628, 1.075);
        root.position.set(
          mix(c.x, ramp.x, u) + (rear.x - ramp.x) * v,
          0.04 + 0.21 * Math.abs(Math.sin(u * 7)) + v * rear.y,
          mix(c.z, ramp.z, u) + (rear.z - ramp.z) * v,
        );
        root.scale.setScalar(1 - ease(v, 0.23, 1));
      }
      if (chosen && unloading) {
        const u = ease(unload, 0, 0.356),
          v = ease(unload, 0.272, 0.704),
          w = ease(unload, 0.538, 1);
        root.position.set(
          mix(rear.x, -0.677, u) * (1 - w),
          0.126 + 0.527 * (1 - u) + Math.abs(Math.sin(12 * unload)) * 0.166,
          rear.z - 0.914 * v - 0.927 * w,
        );
        root.scale.setScalar(u * (1 - ease(w, 0.76, 1)));
      }
    });
  }
  function hospital(dt, t) {
    view(10.52, 8.974, 0.293, -3.227, 0);
    animate(dt, t);
    kid.root.visible = true;
    kid.root.position.set(-2.62, 0.037, 0.717);
    kid.root.scale.setScalar(1.64);
    kid.root.rotation.y = 0.508;
    const cured = ["cuddle", "hugging", "happy", "again"].includes(stage);
    const checking = stage === "checking";
    const treat = stage === "treating" ? ease(age, 0, 0.91) : cured ? 1 : 0;
    const hug =
      stage === "hugging" ? ease(age, 0, 0.8) : stage === "happy" || stage === "again" ? 1 : 0;
    const beat = checking ? clamp((age - 0.663) / 1.51, 0, 1) : 0;
    if (checking && age >= 0.663 && age - dt < 0.663) effect("heartbeat");
    const thump =
      beat > 0 && beat < 1 ? Math.pow(Math.max(0, Math.cos((age - 0.663) * 11.22)), 3) : 0;
    pulse.scale.setScalar(1 + 0.41 * thump + 0.087 * Math.sin(t * 4));
    pals.forEach(({ root, pose }, i) => {
      root.visible = selected === i;
      if (!root.visible) return;
      root.position.set(0, 0.941, 0.038);
      root.rotation.x = -0.075;
      root.rotation.z = joy > 0 ? Math.sin(8 * t) * joy * 0.052 : 0;
      root.scale.setScalar(1.226 + 0.012 * Math.sin(t * 3) + thump * 0.035);
      pose(t, cured, cured, true);
    });
    // Move the actual toys from the trolley to the patient.
    function give(item, u, x, y, z) {
      item.position.set(
        mix(3.059, x, u),
        mix(1.986, y, u) + 0.91 * Math.sin(Math.PI * u),
        mix(0.242, z, u) + 0.56 * Math.sin(Math.PI * u),
      );
    }
    scope.visible = stage === "listen" || checking;
    const contact = checking ? ease(age, 0, 0.663) : 0;
    give(scope, contact, -0.712, 1.879, 0.633);
    scope.rotation.z = contact * 0.894;
    scope.scale.setScalar(1 + thump * 0.094);
    const aid = care === "cool" ? cool : plaster;
    cool.visible = plaster.visible = false;
    aid.visible = !scope.visible;
    if (care === "cool") give(aid, treat, 0, 3.064, 0.568);
    else give(aid, treat, -0.243, 1.584, 0.557);
    aid.rotation.z = care === "cool" ? -0.046 : 0.389;
    bear.visible = cured;
    give(bear, hug, 0.708, 1.843, 0.804);
    bear.rotation.z = -0.168 + 0.052 * Math.sin(t * 4);
    hearts.forEach((h, i) => {
      const u = 1 - joy / 2.05 - (i % 3) * 0.084;
      h.visible = joy > 0 && u > 0 && u < 0.83;
      if (!h.visible) return;
      h.scale.setScalar(1.42 * (1 - u * u));
      h.position.set(
        Math.cos(2.4 * i) * (1.286 + 2.985 * u),
        2.239 + u * (3.793 + (i % 4)) + Math.sin(2.4 * i) * 0.891,
        0.96,
      );
      h.rotation.z = 0.262 * Math.sin(i + t * 5);
    });
  }
  function tick(dt, t) {
    sceneAge += dt;
    age += dt;
    joy = Math.max(0, joy - dt);
    light = Math.max(0, light - dt);
    advance();
    controls();
    inside.visible =
      stage in tools || ["checking", "treating", "hugging", "happy", "again"].includes(stage);
    outside.visible = !inside.visible;
    const dim =
      stage === "arrival"
        ? ease(age, 1.427, 1.87)
        : stage === "again"
          ? ease(age, 0, 0.43)
          : stage === "listen" || (stage === "start" && greeting > 0)
            ? 1 - ease(age, 0, 0.39)
            : 0;
    curtain.style.opacity = dim;
    if (inside.visible) hospital(dt, t);
    else street(dt, t);
  }
  return {
    enter,
    tick,
    tap,
    leave() {
      curtain.hidden = nav.hidden = true;
      delete document.body.dataset.emergency;
    },
  };
}
