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
  p.screenshot({ path: "qa/" + (live ? "live-" : "") + "aid" + w + id + ".png" });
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

const state = async (name) => at("emergency", name);
async function see(name, ms = 350) {
  await pause(ms);
  await snap(name);
}
const touchSession = w === 390 ? await p.context().newCDPSession(p) : null;
async function drag(x, y, toX, toY, name, cancel = false) {
  const send = (type, points = []) =>
    touchSession.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  await send("touchStart", [{ x, y }]);
  await send("touchMove", [{ x: (x + toX) / 2, y: (y + toY) / 2 }]);
  await send("touchMove", [{ x: toX, y: toY }]);
  await see(name, 180);
  await send(cancel ? "touchCancel" : "touchEnd");
}
async function help(i) {
  const cool = i === 1;
  await tap("Get in ambulance");
  await state("choose");
  await see("choose" + i);
  await tap("Ambulance horn");
  if (w === 390 && !i) await p.touchscreen.tap(93, 524);
  else await tap(cool ? "Help by the swings" : "Help by the pond");
  await state("outbound");
  await tap("Ambulance siren");
  await see("drive" + i, 1060);
  await state("pickup");
  await see("pickup" + i, 600);
  if (w === 390 && !i) {
    await drag(159, 471, 36, 294, "missedPatient");
    await state("pickup");
    await drag(159, 471, 195, 425, "boarding");
  } else if (w === 390) {
    await drag(522, 218, 468, 174, "cancelPickup", true);
    await state("pickup");
    await p.touchscreen.tap(522, 218);
  } else await tap("Pick up patient " + (i + 1));
  await state("loading");
  await see("load" + i, 550);
  await state("aboard");
  await see("aboard" + i, 960);
  if (!i) {
    await tap("World map");
    await at("scene", "world");
    await tap("Emergency");
    await state("aboard");
  }
  await tap("Take patient to hospital");
  await state("arrival");
  await see("arrival" + i, 960);
  await state("listen");
  await see("room" + i, 780);
  if (w === 390 && !i) await p.touchscreen.tap(195, 420);
  else await tap("Listen to heartbeat");
  await state("checking");
  await see("check" + i, 1050);
  await state(cool ? "cool" : "plaster");
  await see("care" + i);
  if (w === 390 && !i) {
    const box = await button("Put on a bandage").boundingBox();
    await drag(box.x + box.width / 2, box.y + box.height / 2, 233, 205, "missedBandage");
    await state("plaster");
    await drag(316, 428, 193, 447, "slidingBandage");
  } else await tap(cool ? "Give a cool pack" : "Put on a bandage");
  await state("cuddle");
  await see("teddy" + i);
  if (w === 390 && i) await drag(604, 212, 450, 204, "passBear");
  else await tap("Give a teddy bear");
  await state("happy");
  await see("happy" + i, 610);
  await tap("Help another patient");
  await state("start");
  await pause(530);
}
await p.addInitScript(() => {
  const names = new WeakMap();
  window.heard = [];
  const read = Response.prototype.arrayBuffer;
  Response.prototype.arrayBuffer = async function () {
    const bytes = await read.call(this);
    names.set(bytes, this.url.split("/").pop());
    return bytes;
  };
  const decode = AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData = async function (bytes) {
    const buf = await decode.call(this, bytes);
    names.set(buf, names.get(bytes));
    return buf;
  };
  const play = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    window.heard.push(names.get(this.buffer));
    return play.apply(this, args);
  };
});
try {
  await p.goto(url);
  await at("scene", "world");
  await see("map");
  await tap("Emergency");
  await state("start");
  await see("start");
  if (w === 390) await p.touchscreen.tap(190, 399);
  else await tap("Get in ambulance");
  await state("choose");
  await tap("Sound");
  const count = await p.evaluate(() => window.heard.length);
  await tap("Ambulance siren");
  await pause(200);
  assert.equal(await p.evaluate(() => window.heard.length), count, "Mute silences siren");
  await tap("Sound");
  await tap("Get out of ambulance");
  await state("start");
  await help(0);
  if (w < 500) await p.setViewportSize({ width: 844, height: 390 });
  await see("restart");
  await help(1);
  await tap("World map");
  await at("scene", "world");
  if (w < 500) await p.setViewportSize({ width: 320, height: 600 });
  await see("small");
  await tap("Trains");
  await at("rail", "platform");
  await pause(510);
  await tap("Board train");
  await at("rail", "ride");
  await tap("Ride to Emergency");
  await see("rail");
  const bounds = await p.locator("#rail").boundingBox();
  assert.ok(
    bounds.x >= -0.1 && bounds.x + bounds.width <= p.viewportSize().width + 0.1,
    "All train stops fit",
  );
  await at("rail", "stopped");
  assert.equal(
    await button("Get off train").getAttribute("aria-description"),
    "Get off at Emergency",
  );
  await see("stop");
  await tap("Get off train");
  await state("start");
  const heard = await p.evaluate(() => [...new Set(window.heard)]);
  console.log(heard);
  for (const name of [
    "siren",
    "horn",
    "door",
    "steps",
    "heartbeat",
    "plaster",
    "cool",
    "teddy",
    "giggle",
    "ambulance0",
    "ambulance1",
  ])
    assert.ok(heard.includes(name + ".mp3"), "Not heard: " + name);
  assert.deepEqual(errors, []);
  console.log("Pass", w);
} catch (e) {
  await snap("error");
  throw e;
} finally {
  await browser.close();
}
