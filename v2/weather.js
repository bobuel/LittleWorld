import * as T from "../vendor/three.js";
import {
  group,
  mesh,
  ball,
  cyl,
  box,
  hoop,
  bake,
  ink,
  white,
  red,
  sun,
  blue,
} from "../src/toys.js";
import { clamp } from "../src/routes.js";
import { tree, bush, fence, wood } from "./kit.js";
import { icon } from "./pictures.js";
import { effect, setRain } from "./sound.js";
import { moonDisk } from "./moon.js";

const modes = {
  rain: ["Make it rain", "rain", 0x8dbbd9, "rain"],
  snow: ["Make it snow", "snow", 0xa2d6f9, "snow"],
  sun: ["Bring out the sun", "☀️", 0x84e3ff, "birds"],
  moon: ["Today's moon", null, 0x1d2b60, "crickets"],
};
const ice = 0xedfaff;
const plain = (color) => new T.MeshBasicMaterial({ color });

function garden(scene) {
  const lawn = box(scene, 0x98db5e, 0, -0.43, 0, 14, 0.86, 13, 0.42);
  lawn.material = lawn.material.clone();
  const fixed = group(scene);
  box(fixed, 0xe7a55c, 0, -0.88, 0, 13.86, 0.73, 12.84, 0.34);
  fence(fixed, -5.55, -4.85, 31);
  const caps = [];
  for (const s of [-1, 1]) {
    for (const [x, z, h] of [
      [4.8, -4.25, 1.48],
      [5.95, -2.2, 1.04],
      [5.76, 2.7, 0.84],
      [3.17, -5.17, 0.83],
    ]) {
      tree(fixed, s * x, z, h, s * x > 4 ? 0x24aa80 : 0x51b94b);
      const cap = ball(scene, ice, s * x, 2.36 * h, z, 0.81 * h, 0.43 * h, 0.82 * h);
      caps.push({ cap, h });
    }
    for (let j = 0; j < 6; j++)
      bush(fixed, s * (4.88 - 0.38 * j), -4.23 + 0.24 * Math.sin(j * 3.4), 0.55);
    for (let j = 0; j < 4; j++)
      bush(fixed, s * (3.2 + 0.84 * j), 4.9 + 0.32 * Math.cos(j * 3), 0.54);
  }
  bake(fixed);
  const flowers = [];
  for (const [x, z, c] of [
    [-3.9, 2.39, red],
    [3.67, 2.65, 0xff6f92],
    [-1.85, -2.8, white],
    [1.95, -2.86, sun],
    [-2.68, 4.65, sun],
    [2.84, 4.7, red],
    [-4.18, -1.72, 0xff7ca1],
    [4.22, -1.66, white],
  ]) {
    const flower = group(scene, x, 0, z);
    cyl(flower, 0x258944, 0, 0.35, 0, 0.049, 0.7);
    ball(flower, 0x258944, 0.15, 0.32, 0, 0.2, 0.08, 0.08).rotation.z = 0.55;
    const petals = group(flower, 0, 0.77, 0);
    petals.rotation.x = -0.5;
    for (let i = 0; i < 5; i++)
      ball(petals, c, 0.22 * Math.cos(i * 1.257), 0.22 * Math.sin(i * 1.257), 0, 0.16, 0.16, 0.1);
    ball(petals, c === sun ? 0xff7021 : sun, 0, 0, 0.09, 0.16);
    bake(flower);
    flowers.push(flower);
  }
  const grass = new T.Color(0x98db5e),
    frost = new T.Color(ice);
  return (t, snow, bloom) => {
    lawn.material.color.copy(grass).lerp(frost, snow);
    for (const { cap, h } of caps) {
      cap.visible = snow > 0.01;
      cap.scale.setScalar(0.81 * h * snow);
      cap.scale.y *= 0.59;
      cap.position.y = h * (2.69 - 0.34 * snow);
    }
    flowers.forEach((f, i) => {
      f.rotation.z = 0.13 * Math.sin(t * 2 + i);
      f.scale.setScalar((0.78 + 0.47 * bloom) * (1 - snow));
    });
  };
}

function snowFriend(scene) {
  const friend = group(scene, 0, 0, -2.75);
  ball(friend, ice, 0, 0.68, 0, 0.82, 0.75, 0.82);
  ball(friend, ice, 0, 1.67, 0, 0.66);
  cyl(friend, red, 0, 1.15, 0, 0.63, 0.21);
  box(friend, red, 0.38, 0.98, 0.55, 0.24, 0.58, 0.16, 0.07).rotation.z = 0.23;
  for (const s of [-1, 1]) {
    ball(friend, ink, s * 0.24, 1.8, 0.594, 0.067, 0.084, 0.06);
    ball(friend, 0xff9090, s * 0.38, 1.62, 0.52, 0.105, 0.055, 0.04);
    cyl(friend, wood, s * 0.94, 1.03, 0, 0.053, 0.84).rotation.z = -s * 0.93;
    ball(friend, red, s * 1.28, 1.29, 0, 0.18, 0.24, 0.17).rotation.z = -s * 0.64;
    ball(friend, ink, 0, 0.62 + s * 0.17, 0.8, 0.068);
  }
  cyl(friend, 0xff8726, 0, 1.66, 0.79, 0.115, 0.46, 0.05).rotation.x = 1.42;
  for (let i = -2; i <= 2; i++) ball(friend, ink, i * 0.083, 1.43 + i * i * 0.021, 0.611, 0.035);
  ball(friend, blue, 0, 2.17, 0, 0.57, 0.49, 0.56);
  cyl(friend, 0x3269ba, 0, 2.13, 0, 0.62, 0.18);
  ball(friend, white, 0, 2.69, 0, 0.18);
  bake(friend);
  return friend;
}

// Keep the sky above the toys even when the phone turns sideways.
function skyToys(scene, cam) {
  const sky = group(scene);
  const sunshine = group(sky);
  const yellow = plain(0xffdf45),
    gold = plain(0xffb42e);
  ball(sunshine, yellow, 0, 0, 0, 0.88, 0.88, 0.45);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ball(sunshine, gold, 1.16 * Math.sin(a), 1.16 * Math.cos(a), 0, 0.085, 0.19, 0.08).rotation.z =
      -a;
  }
  for (const s of [-1, 1]) {
    ball(sunshine, ink, s * 0.29, 0.06, 0.44, 0.061, 0.1, 0.04);
    ball(sunshine, plain(0xff9964), s * 0.47, -0.12, 0.39, 0.126, 0.071, 0.04);
  }
  const smile = mesh(
    sunshine,
    new T.TorusGeometry(0.22, 0.032, 6, 16, 2.36),
    plain(ink),
    0,
    -0.05,
    0.46,
  );
  smile.rotation.z = Math.PI + 0.39;
  const moon = moonDisk(sky, 2.52);
  const clouds = [];
  for (const side of [-1, 0, 1]) {
    const puff = group(sky);
    ball(puff, ice, 0, 0, 0, 0.83, 0.78, 0.61);
    for (const s of [-1, 1]) ball(puff, ice, s * 0.77, -0.23, 0, 0.69, 0.54, 0.55);
    ball(puff, ice, 0, -0.45, 0, 1.15, 0.36, 0.59);
    clouds.push(bake(puff));
  }
  const rainbow = group(sky);
  for (const [i, c] of [0xff5960, 0xff982e, 0xffe546, 0x63da84, 0x46baff, 0xa277ed].entries()) {
    mesh(rainbow, new T.TorusGeometry(3.64 - i * 0.2, 0.111, 8, 48, Math.PI), plain(c), 0, 0, 0);
  }
  const stars = group(sky);
  const gleam = plain(0xffeea3);
  for (let i = 0; i < 54; i++) {
    const x = 10 * Math.sin(i * 43.7),
      y = 4 * Math.cos(i * 6.7);
    if (Math.hypot(x, y) < 1.68) continue;
    ball(stars, gleam, x, y, 0, 0.037, 0.102, 0.037);
    ball(stars, gleam, x, y, 0, 0.093, 0.035, 0.03);
  }
  const comet = group(sky);
  for (let i = 0; i < 13; i++) ball(comet, gleam, -0.12 * i, 0.04 * i, 0, 0.14 - 0.01 * i);
  // Batch the sky decorations and keep them out of the shadow map.
  const skyPaint = new T.MeshBasicMaterial({ vertexColors: true });
  for (const layer of [stars, comet, sunshine, rainbow]) bake(layer).material = skyPaint;
  sky.traverse((part) => {
    part.castShadow = part.receiveShadow = false;
  });
  let flight = 1;
  return {
    canvas: moon.canvas,
    shoot() {
      flight = 0;
    },
    update(t, mode, bloom, showBow, dt) {
      moon.refresh();
      const depth = cam.position.length() + 7;
      const height = 2 * depth * Math.tan((cam.fov * Math.PI) / 360);
      const scale = Math.min(height / 11, (height * cam.aspect) / 10);
      sky.position.set(0, height * 0.308, -depth).applyMatrix4(cam.matrixWorld);
      sky.quaternion.copy(cam.quaternion);
      sky.scale.setScalar(scale);
      moon.disk.visible = stars.visible = mode === "moon";
      sunshine.visible = mode === "sun";
      sunshine.position.y = 0.12 * Math.sin(2 * t);
      flight += dt * 0.82;
      comet.visible = stars.visible && flight < 1;
      comet.position.set(-5 + 10 * flight, 2.98 - 2.71 * flight, 1);
      stars.scale.setScalar(1 + 0.016 * Math.sin(t * 1.3));
      rainbow.visible = showBow && bloom > 0.01;
      rainbow.position.set(0, -3.15, -0.84);
      rainbow.scale.set(1, bloom, 1);
      clouds.forEach((cloud, i) => {
        const side = i - 1;
        cloud.visible = mode !== "moon" && (side !== 0 || !sunshine.visible);
        cloud.position.set(
          side * 3.61 + 0.25 * Math.sin(t + i * 3),
          side ? -0.78 + 0.18 * Math.sin(t + i) : 0.23,
          0,
        );
        cloud.scale.setScalar(side ? 0.92 : 1.28);
        cloud.material.color.set(mode === "rain" ? 0x98b4d3 : 0xffffff);
      });
    },
  };
}

// All falling drops or flakes share one draw call.
function precipitation(scene) {
  const count = 330;
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), plain(ice), count);
  scene.add(drops);
  drops.frustumCulled = false;
  const matrix = new T.Matrix4();
  const seeds = Array.from({ length: count }, () => [
    Math.random() * 16 - 8,
    Math.random() * 10,
    Math.random() * 13 - 6.5,
  ]);
  return (t, mode) => {
    const rain = mode === "rain";
    drops.visible = rain || mode === "snow";
    if (!drops.visible) return;
    drops.material.color.set(rain ? 0x71dcff : 0xffffff);
    matrix.makeScale(rain ? 0.033 : 0.066, rain ? 0.226 : 0.066, 0.045);
    seeds.forEach(([x, y, z], i) => {
      const h = 10 - ((y + t * (rain ? 10.4 : 1.7)) % 10);
      matrix.setPosition(x + (rain ? h * 0.133 : 0.51 * Math.sin(t * 1.44 + i)), h, z);
      drops.setMatrixAt(i, matrix);
    });
    drops.instanceMatrix.needsUpdate = true;
  };
}

function puddle(scene, x, z) {
  const pool = group(scene, x, 0, z);
  ball(pool, 0x2892d2, 0, 0.015, 0, 1.55, 0.038, 1.21);
  ball(pool, 0x45d1fa, 0.02, 0.041, 0.05, 1.47, 0.029, 1.12);
  ball(pool, 0xcefbff, -0.67, 0.075, -0.48, 0.4, 0.017, 0.077);
  ball(pool, 0xcefbff, 0.79, 0.075, 0.42, 0.28, 0.017, 0.07);
  bake(pool);
  const ring = hoop(pool, plain(0xd5ffff), 0.36, 0.08, -0.17, 0.55, 0.035);
  ring.rotation.x = -Math.PI / 2;
  return { pool, ring, x, y: 0.08, z };
}

function burst(scene) {
  const spray = group(scene);
  const ripple = hoop(spray, plain(0xd3ffff), 0, 0.09, 0, 1, 0.04);
  ripple.rotation.x = -Math.PI / 2;
  const sprayColor = plain(0x27bdff);
  const pearls = Array.from({ length: 24 }, (_, i) =>
    ball(spray, i % 2 ? sprayColor : ice, 0, 0, 0, 0.1),
  );
  let age = 1,
    powder = false;
  return {
    start(x, z, snow) {
      powder = snow;
      spray.position.set(x, 0, z);
      sprayColor.color.set(snow ? 0xb6deff : 0x12b7ff);
      ripple.visible = !snow;
      age = 0;
    },
    update(dt) {
      age += dt * 1.62;
      spray.visible = age < 1;
      if (!spray.visible) return;
      ripple.scale.setScalar(0.35 + 1.2 * age);
      pearls.forEach((p, i) => {
        const a = i * 2.4,
          r = 0.39 + age * (1.45 + (i % 3) * 0.42);
        p.position.set(
          Math.cos(a) * r,
          0.09 + (powder ? 3.8 : 5.6) * (1 + (i % 5) * 0.15) * age * (1 - age),
          Math.sin(a) * r,
        );
        p.scale.setScalar((powder ? 0.24 : 0.145) * (1 - age));
        if (!powder) p.scale.y *= 1.6;
      });
    },
  };
}

// A bounded trail of boot impressions. Fresh snow slowly covers the old ones.
function snowTracks(scene) {
  const marks = Array.from({ length: 28 }, () => {
    const print = group(scene);
    ball(print, 0x93b8df, 0, 0.014, 0.075, 0.135, 0.018, 0.17);
    ball(print, 0x93b8df, 0, 0.014, -0.149, 0.114, 0.018, 0.085);
    bake(print);
    print.visible = false;
    return { print, life: 0 };
  });
  let cursor = 0,
    side = 1,
    last = null;
  function stamp(x, z, yaw, offset) {
    const mark = marks[cursor];
    cursor = (cursor + 1) % marks.length;
    mark.life = 6;
    mark.print.position.set(x + offset * Math.cos(yaw), 0, z - offset * Math.sin(yaw));
    mark.print.rotation.y = yaw;
  }
  return {
    land({ x, z }) {
      for (const sign of [-1, 1]) stamp(x, z, 0.14 * sign, 0.19 * sign);
      last = { x, z };
    },
    update(dt, enabled, { x, z }, walking) {
      if (!enabled) last = null;
      else if (!last) last = { x, z };
      else if (walking && Math.hypot(x - last.x, z - last.z) > 0.56) {
        stamp(last.x, last.z, Math.atan2(x - last.x, z - last.z), 0.18 * side);
        side *= -1;
        last = { x, z };
      }
      for (const mark of marks) {
        mark.life = enabled ? Math.max(0, mark.life - dt) : 0;
        mark.print.visible = mark.life > 0;
        if (mark.print.visible) mark.print.scale.setScalar(Math.min(1, mark.life));
      }
    },
  };
}

export function weather({
  scene,
  cam,
  kid,
  actor,
  view,
  walk,
  spawn,
  marker,
  animate,
  ground,
  project,
  light,
  key,
}) {
  const sky = skyToys(scene, cam);
  const grow = garden(scene);
  const fall = precipitation(scene);
  const friend = snowFriend(scene);
  const pools = [puddle(scene, -2.52, 0.28), puddle(scene, 2.52, 0.28), puddle(scene, 0, 3.45)];
  const spray = burst(scene);
  const tracks = snowTracks(scene);
  const footHeight = kid.legs.map((leg) => leg.position.y);
  const boots = kid.legs.map((leg) => {
    const boot = group(leg);
    boot.visible = false;
    box(boot, sun, 0, -0.25, 0.046, 0.26, 0.23, 0.37, 0.065);
    cyl(boot, sun, 0, -0.13, 0, 0.137, 0.18);
    return boot;
  });
  let mode = "sun",
    wet = 0,
    snow = 0,
    bloom = 1,
    showBow = false,
    bounce = 0;
  let jumping = null,
    queued = null,
    friendHit;
  const toolbar = document.createElement("nav");
  toolbar.id = "forecast";
  toolbar.setAttribute("aria-label", "Change the weather");
  const buttons = {};
  for (const [id, [label, picture]] of Object.entries(modes)) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", label);
    if (picture) icon(b, picture);
    else b.append(sky.canvas);
    b.onclick = () => choose(id);
    buttons[id] = b;
    toolbar.append(b);
  }
  const targetColor = new T.Color();
  function choose(next, play = true) {
    if (next !== mode) {
      walk([]);
      delete document.body.dataset.landing;
      queued = null;
      if (jumping) jumping.sound = null;
      if (next === "sun" || mode === "sun") bloom = 0;
    }
    mode = next;
    setRain(mode === "rain");
    if (play) {
      if (mode !== "rain") effect(modes[mode][3]);
      if (mode === "moon") sky.shoot();
      if (mode === "sun") {
        showBow = true;
        bloom = 0;
      }
      if (mode === "snow" && actor.z < -1.15 && Math.abs(actor.x) < 1.16)
        go({ x: actor.x, z: -1.12 });
      if (mode === "snow") bounce = 1;
    }
    targetColor.set(modes[mode][2]);
    document.body.dataset.weather = mode;
    for (const id in buttons) buttons[id].setAttribute("aria-pressed", String(id === mode));
    for (const pool of pools) pool.hit.hidden = mode !== "rain";
    friendHit.hidden = mode !== "snow";
  }

  function go(point, sound) {
    // One buffered tap lets a child chain jumps without sliding in midair.
    if (jumping) {
      queued = { point, sound };
      return;
    }
    // Run up to the edge, then fly the final stride into the puddle.
    const dx = point.x - actor.x,
      dz = point.z - actor.z;
    const stride = sound === "splash" ? 1.64 : sound === "snow" ? 1.14 : 0;
    const run = Math.max(0, 1 - stride / Math.max(0.001, Math.hypot(dx, dz)));
    const edge = { x: actor.x + dx * run, z: actor.z + dz * run };
    walk(
      edge,
      () => {
        actor.angle = -Math.PI / 2;
        if (sound) {
          delete document.body.dataset.landing;
          jumping = { time: 0, sound, edge, point };
        }
      },
      point,
    );
  }
  function hop(dt) {
    if (!jumping) return;
    const { time, sound, edge, point } = jumping;
    jumping.time += dt;
    const u = clamp((jumping.time - 0.07) / 0.48, 0, 1);
    actor.x = kid.root.position.x = edge.x + (point.x - edge.x) * u;
    actor.z = kid.root.position.z = edge.z + (point.z - edge.z) * u;
    const height = 4 * u * (1 - u);
    // Lift the body and boots together, keeping the soft shadow on the ground.
    kid.body.position.y += 1.2 * height;
    kid.legs.forEach((leg, i) => (leg.position.y = footHeight[i] + 1.2 * height));
    kid.body.position.y -= 0.11 * Math.sin(Math.PI * clamp(jumping.time / 0.18, 0, 1));
    kid.legs.forEach((leg, i) => (leg.rotation.x = height * (i ? -0.95 : 0.58)));
    if (time < 0.55 && jumping.time >= 0.55 && sound) {
      effect(sound);
      spray.start(actor.x, actor.z, sound === "snow");
      if (sound === "snow") {
        tracks.land(actor);
        bounce = 1;
      }
      document.body.dataset.landing = sound;
    }
    if (jumping.time > 0.55)
      kid.body.position.y -= 0.15 * Math.sin(Math.PI * clamp((jumping.time - 0.55) / 0.17, 0, 1));
    if (jumping.time >= 0.72) {
      jumping = null;
      if (queued) go(queued.point, queued.sound);
      queued = null;
    }
  }
  function enter() {
    spawn({ x: 0, z: 0.43 }, 1.26);
    for (const b of boots) b.visible = true;
    for (const [i, p] of pools.entries()) {
      p.hit = marker("Jump in puddle " + (i + 1), p, () => go(p, "splash"), null, 3.28);
      p.hit.classList.add("puddle");
    }
    friendHit = marker(
      "Play with snowman",
      { x: 0, y: 1.56, z: -2.75 },
      () => {
        bounce = 1;
        go({ x: 0, z: -1.12 }, "snow");
      },
      null,
      2.64,
    );
    document.getElementById("veil").before(toolbar);
    choose(mode, false);
    scene.background.copy(targetColor);
    spray.update(1);
  }
  function tap(x, y) {
    // Children often tap their character's hat to jump again.
    if (mode === "rain" || mode === "snow") {
      const pool = pools.find((p) => Math.hypot(p.x - actor.x, p.z - actor.z) < 0.45);
      const feet = project(actor.x, 0, actor.z);
      const hat = project(actor.x, 2.35 + kid.body.position.y * 1.26, actor.z);
      if (
        Math.abs(x - feet.x) < Math.max(24, (feet.y - hat.y) * 0.32) &&
        y >= hat.y - 8 &&
        y <= feet.y + 5
      ) {
        if (mode === "rain" && (pool || jumping?.sound === "splash"))
          return go(jumping?.point ?? pool, "splash");
        if (mode === "snow") return go(jumping?.point ?? { x: actor.x, z: actor.z }, "snow");
      }
    }
    const top = y / innerHeight;
    const middle = Math.abs(x - innerWidth / 2) < Math.min(innerWidth, innerHeight) * 0.16;
    if (top < 0.3 && middle) return choose(mode);
    if (top < 0.3 && mode === "sun") return choose("rain");
    const p = ground(x, y);
    const point = { x: clamp(p.x, -3.82, 3.82), z: clamp(p.z, -2.22, 3.87) };
    if (mode === "snow" && Math.abs(point.x) < 1.16) point.z = Math.max(-1.15, point.z);
    go(point, mode === "snow" ? "snow" : null);
  }
  function tick(dt, t) {
    view(10.55, cam.aspect >= 1.5 ? 10.35 : 12.5, 0.59, cam.aspect >= 1.5 ? 0 : 0.62, 0);
    animate(dt, t, 6.4);
    tracks.update(dt, mode === "snow", actor, actor.path.length > 0);
    hop(dt);
    const state = jumping ? "jump" : actor.path.length ? "walk" : "idle";
    if (document.body.dataset.motion !== state) document.body.dataset.motion = state;
    const night = mode === "moon";
    const brightness = night ? 0.36 : mode === "rain" ? 0.74 : mode === "snow" ? 0.84 : 1;
    const ease = Math.min(1, dt * 4);
    light.intensity += (brightness * 1.88 - light.intensity) * ease;
    key.intensity += (brightness * 2.14 - key.intensity) * ease;
    light.color.set(night ? 0x9eb3ff : 0xfff9f3);
    scene.background.lerp(targetColor, ease);
    scene.fog.color.copy(scene.background);
    wet = clamp(wet + (mode === "rain" ? 1.43 : -1.2) * dt, 0, 1);
    snow = clamp(snow + (mode === "snow" ? 0.83 : -0.98) * dt, 0, 1);
    bloom = clamp(bloom + (mode === "sun" ? 1.21 : -2) * dt, 0, 1);
    sky.update(t, mode, bloom, showBow, dt);
    grow(t, snow, bloom);
    fall(t, mode);
    pools.forEach(({ pool, ring }, i) => {
      pool.visible = wet > 0.01;
      pool.scale.set(wet, 1, wet);
      ring.scale.setScalar(0.21 + ((t * 1.24 + i * 0.52) % 1));
    });
    bounce = Math.max(0, bounce - dt * 1.58);
    friend.visible = snow > 0.01;
    friend.scale.setScalar(Math.min(1, snow * 1.76));
    friend.position.y = 0.65 * Math.sin(bounce * Math.PI);
    friend.rotation.z = 0.067 * Math.sin(2 * t) + 0.22 * Math.sin(bounce * 6.28);
    spray.update(dt);
  }
  return {
    enter,
    tap,
    tick,
    resume() {
      setRain(mode === "rain");
    },
    leave() {
      setRain(false);
      tracks.update(0, false, actor, false);
      jumping = queued = null;
      kid.legs.forEach((leg, i) => (leg.position.y = footHeight[i]));
      toolbar.remove();
      for (const b of boots) b.visible = false;
      for (const k of ["motion", "landing", "weather"]) delete document.body.dataset[k];
    },
  };
}
