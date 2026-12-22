// Run with Node and Playwright from the project root. GAME_URL can point to either town URL.
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { resolve, sep } from "node:path";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");
const live = process.env.GAME_URL,
  url = live || "http://localhost/LittleWorld/v2/";
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const errors = [];
await mkdir("qa", { recursive: true });
async function play(width, height, full) {
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: width < 1000,
    isMobile: width < 1000,
  });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  if (!live)
    await p.route("http://localhost/LittleWorld/**", (route) => {
      let name = new URL(route.request().url()).pathname.slice("/LittleWorld/".length);
      if (name.endsWith("/")) name += "index.html";
      const path = resolve(name);
      if (!path.startsWith(process.cwd() + sep)) return route.abort();
      return route.fulfill({ path });
    });
  const snap = (id) =>
    p.screenshot({ path: "qa/" + (live ? "host-" : "") + "v2-" + width + "-" + id + ".png" });
  const press = async (locator) => {
    await locator.waitFor({ state: "visible", timeout: 8000 });
    const { x, y, width: w, height: h } = await locator.boundingBox();
    if (width < 1000) await p.touchscreen.tap(x + w / 2, y + h / 2);
    else await p.mouse.click(x + w / 2, y + h / 2);
  };
  const tap = (s) => press(p.locator(s));
  const label = (s) => press(p.getByRole("button", { name: s, exact: true }));
  const at = async (id) => {
    await p.waitForFunction(
      (id) =>
        document.body.dataset.scene === id &&
        document.getElementById("veil").style.pointerEvents === "none",
      id,
      { timeout: 9500 },
    );
    console.log(width, id);
    assert.equal(await p.locator("canvas").count(), 1);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      true,
    );
  };
  const back = async () => {
    await tap("#world");
    await at("world");
  };
  try {
    await p.goto(url);
    await at("world");
    await snap("map");
    await tap("#sound");
    await tap("#sound");
    await label("Rock the boat");
    await label("Play with ducks");
    await label("Cars");
    await p.waitForTimeout(340);
    await label("Firehouse"); // Redirect while walking.
    await at("fire");
    await snap("fire");
    await label("Put out practice fire");
    await p.locator("#engine").waitFor({ state: "visible", timeout: 4500 });
    await p.waitForTimeout(1920);
    await snap("spray");
    await p.getByLabel("Ring bell and restart").waitFor({ state: "visible", timeout: 6000 });
    await tap("#rescue");
    await p.waitForTimeout(1980);
    await snap("ladder");
    await tap("#rescue");
    await p.getByLabel("Pet rescued kitten").waitFor({ state: "visible", timeout: 6000 });
    await label("Pet rescued kitten");
    await p.waitForTimeout(210);
    await snap("saved");
    await label("Ring bell and restart");
    await p.getByLabel("Kitten in tree").waitFor({ state: "visible", timeout: 3200 });
    await tap("#out");
    await back();
    await snap("after-fire");
    await label("Home");
    await at("home");
    await snap("room");
    await label("Stack blocks");
    await p.waitForTimeout(1260);
    await snap("blocks");
    await label("Stack blocks");
    await label("Run toy train");
    await label("Play with kitten");
    await p.waitForTimeout(1100);
    await label("Bed");
    await p.waitForTimeout(1550);
    await snap("nap");
    await label("Bed");
    await label("Lamp");
    await back();
    await label("Cars");
    await at("cars");
    await snap("cars");
    if (full) {
      await tap("#map");
      await p.waitForTimeout(800);
      await label("bus");
      await tap("#board");
      await tap("#action");
      await p.waitForTimeout(755);
      await p.setViewportSize({ width: 844, height: 390 });
      await p.waitForTimeout(360);
      await snap("on-bus");
    }
    await back();
    await snap("after-cars");
    await label("Firehouse");
    await at("fire");
    await back();
    await label("Cars");
    await at("cars");
    await back();
    assert.deepEqual(errors, []);
    console.log("Passed", width);
  } catch (e) {
    await snap("error");
    throw e;
  } finally {
    await p.close();
  }
}
try {
  await play(390, 844, true);
  if (!live) await play(1100, 720, false);
} finally {
  await browser.close();
}
