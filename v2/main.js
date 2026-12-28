import * as T from "../vendor/three.js";
import { person, hoop } from "../src/toys.js";
import { step, clamp, distance } from "../src/routes.js";
import { effect, warm, unlock, mute, quiet, isMuted } from "./sound.js";
import { icon } from "./pictures.js";
import { world } from "./world.js";

const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
const loading = $("loading");
function fail() {
  loading.hidden = false;
  loading.style.fontSize = "22px";
  loading.textContent = "Please reload Little World in a browser with WebGL 2.";
}
addEventListener("error", fail);
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const cam = new T.PerspectiveCamera(36, 1, 0.15, 180);
const kid = person(new T.Group());
const targets = $("targets");
const ray = new T.Raycaster();
const scenes = {};
let place = "world",
  active,
  journey,
  elapsed = 0,
  frame = 0,
  last = 0,
  pointer = null;
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.65, Math.sqrt(2e6 / (innerWidth * innerHeight))),
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
addEventListener("resize", resize);
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  loading.hidden = false;
});
canvas.addEventListener("webglcontextrestored", () => location.reload());

function build(name, create) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x98e8f4);
  scene.fog = new T.Fog(0xacebf6, 50, 90);
  const key = new T.DirectionalLight(0xfff5e1, 2.11);
  const light = new T.HemisphereLight(0xfff9f3, 0xffe1cd, 1.92);
  key.position.set(-13, 28, 12);
  key.castShadow = true;
  const range = name === "cars" ? 24 : 13;
  Object.assign(key.shadow.camera, {
    left: -range,
    right: range,
    top: range,
    bottom: -range,
    near: 1,
    far: 68,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.00035;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 2;
  scene.add(light, key);
  const context = { scene, cam, kid, light, key, travel, project };
  const behavior = create(name === "cars" ? context : playground(context));
  return { ...behavior, scene };
}
const load = {
  cars: () => import("./cars.js"),
  home: () => import("./home.js"),
  fire: () => import("./fire.js"),
  shop: () => import("./shop.js"),
  emergency: () => import("./emergency.js"),
  weather: () => import("./weather.js"),
  construction: () => import("./construction.js"),
};
function travel(to) {
  if (journey || to === place) return;
  pointer = null;
  quiet();
  journey = { from: place, to, age: 0, ready: !!scenes[to], switched: false };

  if (!journey.ready)
    load[to]()
      .then((module) => {
        scenes[to] = build(to, module[to]);
        journey.ready = true;
      })
      .catch(() => {
        journey = null;
        $("veil").style.opacity = 0;
        $("veil").style.pointerEvents = "none";
        targets.replaceChildren();
        active.enter("home");
        effect("tap");
      });
}
function switchTo(to, from) {
  quiet();
  active?.leave();
  targets.replaceChildren();
  place = to;
  active = scenes[to];
  document.body.dataset.scene = to;
  $("world").hidden = to === "world";
  $("map").hidden = to !== "cars";
  canvas.setAttribute(
    "aria-label",
    {
      world: "World map",
      cars: "Cars",
      home: "Home",
      fire: "Firehouse",
      shop: "Shop & Cook",
      construction: "Construction",
      emergency: "Emergency",
      weather: "Weather",
    }[to],
  );
  active.scene.add(kid.root);
  kid.root.visible = true;
  kid.root.scale.setScalar(1);
  kid.root.rotation.set(0, 0, 0);
  kid.legs.forEach((leg) => (leg.rotation.x = 0));
  kid.body.position.y = 0;
  kid.body.rotation.x = 0;
  cam.fov = to === "cars" ? 40 : 34;
  cam.zoom = 1;
  cam.updateProjectionMatrix();
  warm(to);
  active.enter(from);
  frame = 0;
}
function project(x, y, z) {
  const p = new T.Vector3(x, y, z).project(cam);
  return { x: ((p.x + 1) * innerWidth) / 2, y: ((1 - p.y) * innerHeight) / 2 };
}
function ground(x, y) {
  ray.setFromCamera({ x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight }, cam);
  return ray.ray.origin
    .clone()
    .addScaledVector(ray.ray.direction, -ray.ray.origin.y / ray.ray.direction.y);
}
// A common walker and screen-space touch targets for the three new play spaces.
function playground(context) {
  const { scene } = context;
  const actor = { x: 0, z: 0, path: [], angle: -Math.PI / 2 };
  const ring = hoop(scene, new T.MeshBasicMaterial({ color: 0xfffb94 }), 0, 0.08, 0, 0.44, 0.063);
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  let arrive = null,
    markers = [],
    age = 1;
  function spawn({ x, z }, size = 1) {
    Object.assign(actor, { x, z, path: [], angle: -Math.PI / 2 });
    kid.root.scale.setScalar(size);
    kid.root.position.set(x, 0.04, z);
    arrive = null;
    age = 1;
    markers = [];
  }
  function walk(points, fn, cue) {
    const path = Array.isArray(points) ? points : [points];
    actor.path = path.map(({ x, z }) => ({ x, z }));
    arrive = fn;
    if (!path.length) {
      age = 1;
      return;
    }
    const p = cue ?? path.at(-1);
    ring.position.set(p.x, 0.106, p.z);
    age = 0;
  }
  function marker(label, point, fn, symbol = null, width = 64) {
    const el = document.createElement("button");
    el.className = symbol ? "marker" : "area";
    el.setAttribute("aria-label", label);
    if (symbol) icon(el, symbol);
    el.onclick = () => {
      if (!journey) fn();
    };
    targets.append(el);
    markers.push({ el, point, width, symbol });
    return el;
  }
  function view(width, height, tilt, lookZ = 0, az = 0.08, center, offsetX = 0) {
    const d = Math.max(height, width / cam.aspect) / (2 * Math.tan((cam.fov * Math.PI) / 360));
    cam.position.set(
      Math.sin(az) * Math.cos(tilt) * d,
      Math.sin(tilt) * d + 1.1,
      Math.cos(az) * Math.cos(tilt) * d + lookZ,
    );
    const focus = center ? clamp((cam.zoom - 1) * 1.36, 0, 0.72) : 0;
    const x = focus * (center?.x || 0),
      z = focus * ((center?.z || 0) - lookZ);
    cam.position.x += x + offsetX;
    cam.position.z += z;
    cam.lookAt(x + offsetX, 1.1, lookZ + z);
    cam.updateMatrixWorld();
    scene.fog.near = d + 7;
    scene.fog.far = d + 23;
  }
  function animate(dt, t, speed = 4.6) {
    const moving = step(actor, dt, speed);
    if (!actor.path.length && arrive) {
      const fn = arrive;
      arrive = null;
      fn();
    }
    const diff = actor.angle + Math.PI / 2 - kid.root.rotation.y;
    kid.root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-16 * dt));
    kid.root.position.set(actor.x, 0.04, actor.z);
    kid.body.rotation.x = -0.166;
    kid.body.position.y =
      0.03 * Math.sin(t * 4) + (moving ? 0.057 * Math.abs(Math.sin(t * 12)) : 0);
    kid.legs.forEach(
      (leg, i) => (leg.rotation.x = moving ? 0.77 * Math.sin(t * 16 + i * Math.PI) : 0),
    );
    age += dt;
    ring.visible = age < 0.66;
    ring.scale.setScalar(0.5 + age);
    for (const { el, point, width, symbol } of markers) {
      // Position hidden buttons too so a newly added item never flashes at (0, 0).
      if (el.hidden && !el.classList.contains("food")) continue;
      const { x, y, z } = point;
      const p = project(x, y, z);
      const size = symbol
        ? clamp(Math.min(innerWidth, innerHeight) * 0.133, 45, width)
        : Math.max(
            el.classList.contains("food") ? 38 : 50,
            Math.abs(project(x + width, y, z).x - p.x),
          );
      el.style.setProperty("--size", size + "px");
      el.style.left = clamp(p.x, size / 2, innerWidth - size / 2) + "px";
      el.style.top =
        clamp(p.y + (symbol ? Math.sin(3 * t + x) * 3 : 0), size / 2 + 6, innerHeight - size / 2) +
        "px";
    }
  }
  function near(x, y, items) {
    let best = Infinity,
      hit;
    for (const { x: u, y: h, z: v, r, action } of items) {
      const p = project(u, h, v);
      const score =
        Math.hypot(x - p.x, y - p.y) / Math.max(31, Math.abs(project(u + r, h, v).x - p.x));
      if (score < 1 && score < best) {
        best = score;
        hit = action;
      }
    }
    if (hit) hit();
    return !!hit;
  }
  return { ...context, actor, spawn, walk, marker, view, animate, near, ground };
}
for (const [id, s] of Object.entries({
  world: "map",
  sound: "sound",
  exit: "exit",
  board: "board",
  horn: "horn",
  wash: "wash",
  out: "exit",
  siren: "police",
  rescue: "🐱",
  hose: "firetruck",
  map: "🚍",
}))
  icon($(id), s);
$("world").onclick = () => (place === "world" ? active.back() : travel("world"));
function showSound(off) {
  icon($("sound"), off ? "mute" : "sound");
  $("sound").setAttribute("aria-pressed", String(off));
}
showSound(isMuted());
$("sound").onclick = () => {
  showSound(mute());
  effect("ding");
};
document.addEventListener("pointerdown", unlock, true);
document.addEventListener("keydown", unlock, true);
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || journey || active.grab?.(e)) return;
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
};
canvas.onpointercancel = () => (pointer = null);
canvas.onpointerup = (e) => {
  if (pointer !== e.pointerId) return;
  pointer = null;
  if (!journey) active.tap(e.clientX, e.clientY);
};
document.addEventListener("visibilitychange", () => {
  last = 0;
  pointer = null;
  if (document.hidden) quiet();
  else if (!journey) active.resume?.();
});
scenes.world = build("world", world);
switchTo("world", "home");
function tick(ms) {
  if (last && ms - last < 14) return requestAnimationFrame(tick);
  const dt = last ? clamp((ms - last) / 1000, 0, 0.07) : 0.016;
  elapsed += dt;
  last = ms;
  let veil = 0;
  if (journey) {
    const j = journey;
    j.age += dt;
    if (j.age >= 0.37 && !j.switched && j.ready) {
      switchTo(j.to, j.from);
      j.switched = true;
      j.age = 0;
    }
    const amount = clamp(j.age / 0.37, 0, 1);
    veil = j.switched ? 1 - amount : amount;
    if (j.switched && amount === 1) journey = null;
  }
  $("veil").style.opacity = veil * veil;
  $("veil").style.pointerEvents = journey ? "auto" : "none";
  const returning = journey?.to === "world";
  cam.zoom = returning ? 1 + 0.45 * veil : 1 + 0.56 * veil;
  cam.updateProjectionMatrix();
  active.tick(dt, elapsed);
  renderer.shadowMap.needsUpdate = frame++ % 4 === 0;
  renderer.render(active.scene, cam);
  loading.hidden = true;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
