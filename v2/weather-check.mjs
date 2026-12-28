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
  h = Number(process.env.HEIGHT || (w < 500 ? 844 : w < 1000 ? 390 : 720));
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
  p.screenshot({ path: "qa/" + (live ? "live-" : "") + "weather" + w + id + ".png" });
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
  await snap("map");
  await tap("Weather");
  await at("scene", "weather");
  await snap("sun");
  await tap("Make it rain");
  await at("weather", "rain");
  await pause(1250);
  await snap("rain");
  await tap("Jump in puddle 1");
  await at("motion", "jump");
  await tap("Jump in puddle 2");
  await at("landing", "splash");
  await pause(210);
  await snap("splash");
  await at("motion", "idle");
  assert.equal(await p.evaluate(() => window.heard.filter((n) => n === "splash.mp3").length), 2);
  await tap("Jump in puddle 3");
  await at("motion", "jump");
  await at("motion", "idle");
  await tap("Make it snow");
  await at("weather", "snow");
  await pause(1950);
  await snap("snow");
  await tap("Play with snowman");
  await at("landing", "snow");
  await tap("Bring out the sun");
  await at("weather", "sun");
  await pause(1600);
  await snap("bow");
  await tap("Today's moon");
  await at("weather", "moon");
  await pause(1300);
  await snap("moon");
  const playback = await p.evaluate(() => window.heard);
  for (const name of ["rain", "splash", "snow", "birds", "crickets"])
    assert.ok(playback.includes(name + ".mp3"), name);
  await tap("Sound");
  await tap("Make it rain");
  await tap("Make it snow");
  await tap("Today's moon");
  await pause(300);
  assert.deepEqual(await p.evaluate(() => window.heard), playback);
  await tap("Sound");
  if (w < 500) {
    await p.setViewportSize({ width: h, height: w });
    await pause(740);
    await snap("wide");
    await tap("Make it rain");
    await tap("Jump in puddle 3");
    await at("landing", "splash");
    await p.setViewportSize({ width: w, height: h });
    await at("motion", "idle");
  }
  await tap("World map");
  await at("scene", "world");
  await tap("Weather");
  await at("scene", "weather");
  await tap("Make it rain");
  await tap("Jump in puddle 1");
  await at("motion", "jump");
  await tap("Make it snow");
  await tap("Bring out the sun");
  await at("motion", "idle");
  await tap("World map");
  await at("scene", "world");
  await tap("Home");
  await at("scene", "home");
  await tap("Lamp");
  await pause(850);
  await snap("home");
  assert.deepEqual(errors, []);
} catch (e) {
  console.log(errors);
  await snap("error");
  throw e;
} finally {
  await browser.close();
}
