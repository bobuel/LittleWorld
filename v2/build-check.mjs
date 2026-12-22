// Run from the project root with Node and Playwright. GAME_URL can also point at v2/.
// WIDTH=360 adds direct touch gestures on the models, in portrait and landscape.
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
  dragTest = w === 360, // fixed phone viewport for taps on the actual models
  h = dragTest ? 740 : w < 500 ? 844 : w < 1000 ? 390 : 720;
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
const cdp = dragTest ? await p.context().newCDPSession(p) : null;
const touch = (type, x, y) =>
  cdp.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: x === undefined ? [] : [{ x, y }],
  });
// Exercise browser touch capture, including a cancelled drop and a fast swipe
// which finishes before the hook has reached the truck.
async function testCraneDrag() {
  const hook = button("Lift house piece");
  const start = await hook.boundingBox();
  await touch("touchStart", start.x + start.width / 2, start.y + start.height / 2);
  await touch("touchMove", 152, 385);
  await touch("touchMove", 249, 449);
  await touch("touchEnd");
  await at("build", "moving");
  await at("build", "pick");
  assert.ok((await hook.boundingBox()).x > 180, "Swipe placed load on pallet");
  await snap("swipe");
  await p.touchscreen.tap(250, 443);
  await at("build", "carry");
  await pause(300);
  await snap("heldRight");
  await p.touchscreen.tap(255, 364);
  await pause(300);
  assert.equal(await p.locator("body").getAttribute("data-build"), "carry");
  await touch("touchStart", 255, 364);
  await touch("touchMove", 182, 372);
  await p.locator(".guide.hover").waitFor();
  await pause(400);
  await snap("overHouse");
  await touch("touchCancel");
  await pause(700);
  assert.equal(await p.locator(".hover").count(), 0);
  await at("build", "carry");
  await touch("touchStart", 255, 364);
  await touch("touchMove", 176, 382);
  await touch("touchMove", 90, 433);
  await p.locator(".spare.hover").waitFor();
  await pause(400);
  await snap("overTruck");
  await touch("touchEnd");
  await at("build", "moving");
  await at("build", "pick");
  assert.ok((await hook.boundingBox()).x < 180, "Load returned to truck");
}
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
  if (dragTest) {
    await p.touchscreen.tap(203, 365); // back right pile
    await p.touchscreen.tap(201, 369); // second tap must not skip a scoop
  } else await tap("Dig a scoop");
  await at("build", "moving");
  await pause(700);
  await snap("scoop");
  await at("build", "dig");
  await tap("Get out of machine");
  await at("machine", "foot");
  await tap("Climb into excavator");
  await at("machine", "digger");
  if (dragTest) {
    const cue = await button("Dig a scoop").boundingBox();
    await touch("touchStart", cue.x + cue.width / 2, cue.y + cue.height / 2);
    await touch("touchMove", 158, 365);
    await touch("touchEnd");
    await at("build", "moving");
    await at("build", "dig");
    assert.ok((await button("Dig a scoop").boundingBox()).x > 150, "Front mound left for last");
  } else await step("Dig a scoop", "dig");
  await snap("dug");
  await step("Dig a scoop", "pick");
  await snap("crane");
  await tap("Climb into crane");
  await at("machine", "crane");
  await pause(380);
  await snap("pickup");
  if (dragTest) await testCraneDrag();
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
  if (dragTest) {
    const pad = await button("Move to spare pad").boundingBox();
    await touch("touchStart", 315, 198);
    await touch("touchMove", pad.x + pad.width / 2, pad.y + pad.height / 2);
    await p.locator(".spare.hover").waitFor();
    await touch("touchEnd");
    await at("build", "moving");
    await at("build", "pick");
  } else await step("Move to spare pad", "pick");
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
