import { createRequire } from "node:module";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { resolve, sep } from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const url = process.env.GAME_URL || "http://localhost/LittleWorld/";
const live = !!process.env.GAME_URL;
const errors = [];
await fs.mkdir("qa", { recursive: true });
async function play(width, height, touch, all) {
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
  });
  p.setDefaultTimeout(20000);
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()]);
  });
  // Serve the actual static release files under a GitHub Pages subpath.
  // Attach a read-only observation hook only in this local test.
  if (!live)
    await p.route(url + "**", async (route) => {
      const name = route.request().url().slice(url.length) || "index.html";
      const path = resolve(name);
      if (!path.startsWith(process.cwd() + sep)) return route.abort();
      if (name === "src/game.js") {
        const src = await fs.readFile(path, "utf8");
        return route.fulfill({
          contentType: "text/javascript",
          body:
            src +
            ";window.inspectTown=()=>({time,frame,selected:selected?.id,ride:ride?.id,active:ride?.active,wash:ride?.wash,collect,loaded:ride?.loaded,running:trainRunning,light:lights[0].index,signal:project(lights[0].x,2,lights[0].z),x:child.x,z:child.z,at:cars.map(c=>({...project(c.x,1,c.z),name:c.id})),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})",
        });
      }
      return route.fulfill({ path });
    });
  const tap = async (selector) =>
    touch ? p.locator(selector).tap({ force: true }) : p.locator(selector).click({ force: true });
  const point = async ({ x, y }) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  const shot = (name) =>
    p.screenshot({ path: "qa/" + (live ? "live-" : "") + width + "-" + name + ".png" });
  const check = async (fn) => {
    if (!live) await p.waitForFunction(fn, null, { timeout: 22000 });
  };
  const see = async () => (live ? {} : p.evaluate(() => window.inspectTown()));
  const board = async (id) => {
    await p.locator("#board").waitFor({ state: "visible" });
    await tap("#board");
    await p.locator("#ride").waitFor({ state: "visible" });
    if (!live) assert.equal((await see()).ride, id);
  };
  const map = async (id) => {
    await tap("#map");
    await p.waitForTimeout(750);
    await tap('.pin[aria-label="' + id + '"]');
  };
  await p.goto(new URL("cars.html", url).href);
  await p.locator("#loading").waitFor({ state: "hidden" });
  await p.waitForTimeout(600);
  await shot("opening");
  if (all) {
    const load = await p.evaluate(async () => {
      const audio = new AudioContext();
      const clips = await Promise.all(
        ["bus", "firetruck", "police", "ambulance", "truck", "train"].flatMap((id) =>
          [0, 1].map(async (i) => {
            const bytes = await (await fetch("./audio/" + id + i + ".mp3")).arrayBuffer();
            return (await audio.decodeAudioData(bytes)).duration;
          }),
        ),
      );
      await audio.close();
      return clips;
    });
    assert.ok(load.length === 12 && load.every((length) => length > 0.25));
    await point({ x: 80, y: 550 });
    await point({ x: 305, y: 552 });
    await check(() => window.inspectTown().x > -5);
    await tap("#home");
    await p.waitForTimeout(400);
    await point((await see()).signal);
    await check(() => window.inspectTown().light === 0);
    await tap("#home");
  }
  const s = await see();
  console.log(width, height, JSON.stringify(s));
  await point(live ? { x: width * 0.54, y: height * 0.49 } : s.at[0]);
  await p.locator("#board").waitFor({ state: "visible" });
  await p.waitForTimeout(410);
  await shot("boarding");
  await board("bus");
  await tap("#horn");
  if (all) {
    await tap("#wash");
    await p.waitForTimeout(400);
    await point({ x: 45, y: 440 });
    await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  }
  await tap("#action");
  await check(() => window.inspectTown().collect > 0);
  if (live) await p.waitForTimeout(4200);
  else await p.waitForTimeout(630);
  await shot("passengers");
  await tap("#wash");
  await check(() => window.inspectTown().wash > 0);
  if (live) await p.waitForTimeout(4200);
  await p.waitForTimeout(640);
  await shot("wash");
  await tap("#exit");
  await tap("#home");
  await tap("#map");
  await p.waitForTimeout(910);
  await shot("map");
  await tap("#map");
  if (all) {
    for (const id of ["firetruck", "police", "ambulance", "truck", "train", "bus"]) {
      console.log("trying", id);
      await map(id);
      await board(id);
      await tap("#action");
      if (id === "train") await check(() => !window.inspectTown().running);
      else if (id !== "bus") await check(() => window.inspectTown().active > 0);
      await p.waitForTimeout(730);
      await shot(id);
      if (id === "train") await tap("#action");
      await tap("#exit");
      await map(id);
      await board(id);
      if (id !== "train") {
        await tap("#wash");
        await check(() => window.inspectTown().wash > 0);
      }
      await tap("#exit");
      await tap("#home");
    }
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForTimeout(560);
    await map("truck");
    await board("truck");
    await tap("#wash");
    await p.setViewportSize({ width: 390, height: 844 });
    await tap("#home");
    await tap("#sound");
    await tap("#sound");
    const start = await see();
    await p.waitForTimeout(2500);
    const end = await see();
    console.log("Desktop Chrome, phone viewport. Frames in 2.5s:", end.frame - start.frame);
  }
  await p.close();
  assert.deepEqual(errors, []);
  console.log("PASS", width);
}
try {
  await play(390, 844, true, !live && !process.env.SHORT);
  if (!live && !process.env.SHORT) {
    await play(844, 390, true, false);
    await play(1100, 720, false, false);
  }
} finally {
  await browser.close();
}
