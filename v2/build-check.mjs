// Run from the project root with Node and Playwright. GAME_URL can also point at v2/.
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { resolve, sep } from "node:path";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");
const live = process.env.GAME_URL,
  url = live || "http://localhost/LittleWorld/";
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const errors = [];
await mkdir("qa", { recursive: true });
const w = Number(process.env.WIDTH || 390),
  h = w < 500 ? 844 : w < 1000 ? 390 : 720;
const p = await browser.newPage({
  viewport: { width: w, height: h },
  hasTouch: w < 1000,
  isMobile: w < 1000,
});
p.setDefaultTimeout(11000);
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
if (!live)
  await p.route("http://localhost/LittleWorld/**", (r) => {
    let name = new URL(r.request().url()).pathname.slice("/LittleWorld/".length);
    if (!name || name.endsWith("/")) name += "index.html";
    const path = resolve(name);
    if (!path.startsWith(process.cwd() + sep)) return r.abort();
    return r.fulfill({ path });
  });
const button = (name) => p.getByRole("button", { name, exact: true });
const snap = (id) =>
  p.screenshot({ path: "qa/" + (live ? "live-" : "") + "yard" + w + id + ".png" });
const tap = async (name) => {
  const b = button(name);
  await b.waitFor({ state: "visible" });
  const { x, y, width, height } = await b.boundingBox();
  if (w < 1000) await p.touchscreen.tap(x + width / 2, y + height / 2);
  else await p.mouse.click(x + width / 2, y + height / 2);
};
const at = async (field, value) => {
  await p.waitForFunction(
    ([field, value]) =>
      document.body.dataset[field] === value &&
      document.getElementById("veil").style.pointerEvents === "none",
    [field, value],
    { timeout: 17000 },
  );
  console.log(field, value);
};
const pause = (ms) => p.waitForTimeout(ms);

const step = async (name, state) => {
  await tap(name);
  await at("build", "moving");
  await at("build", state);
  await pause(200);
};
try {
  await p.goto(url);
  await at("scene", "world");
  await snap("map");
  await tap("Construction");
  await at("scene", "construction");
  await pause(320);
  await snap("start");
  await tap("Climb into excavator");
  await at("machine", "digger");
  await pause(400);
  await snap("cab");
  await tap("Dig a scoop");
  await at("build", "moving");
  await pause(1140);
  await snap("scoop");
  await at("build", "dig");
  await tap("Get out of machine");
  await at("machine", "foot");
  await tap("Climb into excavator");
  await at("machine", "digger");
  await step("Dig a scoop", "dig");
  await snap("dug");
  await step("Dig a scoop", "pick");
  await snap("crane");
  await tap("Climb into crane");
  await at("machine", "crane");
  await pause(380);
  await snap("pickup");
  await step("Lift house piece", "carry");
  await snap("holding");
  await tap("World map");
  await at("scene", "world");
  await tap("Construction");
  await at("scene", "construction");
  await at("build", "carry");
  if (w < 500) {
    await p.setViewportSize({ width: 844, height: 390 });
    await pause(420);
  }
  await tap("Get out of machine");
  await at("machine", "foot");
  await tap("Climb into crane");
  await at("machine", "crane");
  await step("Move to spare pad", "pick");
  await snap("pallet");
  if (w < 500) {
    await p.setViewportSize({ width: w, height: h });
    await pause(420);
  }
  for (let i = 0; i < 3; i++) {
    await step("Lift house piece", "carry");
    await snap("carry" + i);
    await step("Place on house", i === 2 ? "built" : "pick");
    await snap("house" + i);
  }
  await tap("Play with new house");
  await pause(560);
  await snap("party");
  await tap("Build again");
  await at("build", "dig");
  await pause(300);
  await tap("World map");
  await at("scene", "world");
  await tap("Trains");
  await at("rail", "platform");
  await tap("Board train");
  await at("rail", "ride");
  await tap("Ride to Construction");
  await snap("rail");
  await at("rail", "stopped");
  await snap("arrival");
  assert.equal(
    await button("Get off train").getAttribute("aria-description"),
    "Get off at Construction",
  );
  await tap("Get off train");
  await at("scene", "construction");
  await at("build", "dig");
  assert.deepEqual(errors, []);
  console.log("Pass", w);
} catch (e) {
  await snap("error");
  throw e;
} finally {
  await browser.close();
}
