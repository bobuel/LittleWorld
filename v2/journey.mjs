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
  p.screenshot({ path: "qa/" + (live ? "live-" : "") + "ride" + w + id + ".png" });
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
async function ride(id, scene) {
  await tap("Board train");
  await at("rail", "ride");
  await tap("Train whistle");
  await tap("Ride to " + id);
  await pause(1520);
  await snap("train-" + scene);
  await at("rail", "stopped");
  await pause(245);
  await snap("arrival-" + scene);
  assert.equal(await button("Get off train").getAttribute("aria-description"), "Get off at " + id);
  await tap("Get off train");
  await at("scene", scene);
}
async function meal(ids, name) {
  for (const id of ids) await tap(id);
  await snap("basket" + name);
  await tap("Go to kitchen");
  await at("cooking", "mix");
  await pause(400);
  await snap("kitchen" + name);
  for (const id of ids) {
    await tap("Add " + id);
    await pause(350);
  }
  await at("cooking", "eat");
  await pause(400);
  await snap(name);
  const dish = button("Eat " + name);
  const full = await dish.innerHTML();
  if (w < 1000) await p.touchscreen.tap(12, h / 2);
  else await p.mouse.click(12, h / 2);
  assert.equal(await dish.innerHTML(), full, "Tapping the background took a bite");
  await tap("Eat " + name);
  await p.locator(".mouthful").waitFor({ state: "detached" });
  assert.notEqual(await dish.innerHTML(), full);
  await snap(name + "-first");
  // Quick repeat taps should animate the remaining mouthfuls in order.
  for (let j = 0; j < 3; j++) await tap("Eat " + name);
  await at("cooking", "yum");
  await pause(380);
  await snap(name + "-empty");
  assert.equal(await p.locator(".mouthful").count(), 0);
  await at("cooking", "pick");
  assert.equal(await button("Go to kitchen").count(), 0);
}
try {
  await p.goto(url);
  await at("scene", "world");
  await snap("map");
  await tap("Trains");
  await at("rail", "platform");
  await pause(950);
  await snap("platform");
  // Missing the train should leave the child on the platform.
  const tapWater = () => (w < 1000 ? p.touchscreen.tap(14, h * 0.29) : p.mouse.click(14, h * 0.29));
  await tapWater();
  await pause(150);
  assert.equal(await p.locator("body").getAttribute("data-rail"), "platform");
  await ride("Shop & Cook", "shop");
  await tap("Pet shop kitten");
  await tap("bread");
  await tap("Remove bread");
  await meal(["tomato", "cheese", "dough"], "Pizza");
  await meal(["strawberry", "yogurt"], "Strawberry yogurt smoothie");
  await tap("World map");
  await at("scene", "world");
  await snap("outside");
  await tap("Passenger train");
  await at("rail", "platform");
  await pause(700);
  await ride("Home", "home");
  await tap("World map");
  await at("scene", "world");
  await tap("Passenger train");
  await at("rail", "platform");
  await pause(600);
  await ride("Cars", "cars");
  await tap("World map");
  await at("scene", "world");
  await tap("Passenger train");
  await at("rail", "platform");
  await pause(600);
  await ride("Firehouse", "fire");
  await tap("World map");
  await at("scene", "world");
  // A child can also board without choosing, then stay on for another stop.
  await tap("Passenger train");
  await at("rail", "platform");
  await pause(700);
  await tap("Board train");
  await at("rail", "ride");
  await at("rail", "stopped");
  await tapWater();
  await pause(150);
  assert.equal(await p.locator("body").getAttribute("data-rail"), "stopped");
  assert.equal(
    await button("Get off train").getAttribute("aria-description"),
    "Get off at Emergency",
  );
  await at("rail", "ride");
  await at("rail", "stopped");
  assert.equal(
    await button("Get off train").getAttribute("aria-description"),
    "Get off at Shop & Cook",
  );
  await tap("World map");
  await at("rail", "map");
  await pause(930);
  await tap("Shop & Cook");
  await at("scene", "shop");
  await tap("World map");
  await at("scene", "world");
  assert.deepEqual(errors, []);
  console.log("Pass", w);
} catch (e) {
  await snap("error");
  throw e;
} finally {
  await browser.close();
}
