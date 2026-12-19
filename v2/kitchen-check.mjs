// Run from the repository root with Playwright. Pass GAME_URL to check a deployed v2.
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ channel: "chrome" });
const url = process.env.GAME_URL || "http://localhost/LittleWorld/v2/";
try {
  const p = await browser.newPage();
  // A blank document lets us check the SVG and Web Audio layers without a WebGL render loop.
  await p.route(url, (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><button>Start</button>" }),
  );
  if (!process.env.GAME_URL)
    await p.route("http://localhost/LittleWorld/**/*.*", (route) => {
      const file = resolve(new URL(route.request().url()).pathname.slice("/LittleWorld/".length));
      if (!file.startsWith(process.cwd() + sep)) return route.abort();
      return route.fulfill({ path: file });
    });
  await p.goto(url);
  await p.locator("button").click();
  const result = await p.evaluate(async () => {
    const { meals } = await import("./menu.js");
    const { serve } = await import("./serving.js");
    const { mealName, unlock } = await import("./sound.js");
    unlock();
    const button = document.querySelector("button");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 100;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    async function pixels() {
      const img = new Image();
      const xml = new XMLSerializer().serializeToString(button.firstElementChild);
      img.src = "data:image/svg+xml," + encodeURIComponent(xml);
      await img.decode();
      ctx.clearRect(0, 0, 100, 100);
      ctx.drawImage(img, 0, 0, 100, 100);
      return ctx.getImageData(0, 0, 100, 100).data;
    }
    const problems = [],
      names = new Set();
    for (const [key, meal] of Object.entries(meals)) {
      names.add(meal[0]);
      const ids = key.split(" ");
      if (ids.length > 1)
        for (const id of ids)
          if (!meals[ids.filter((i) => i !== id).join(" ")])
            problems.push("Cannot remove " + id + " from " + key);
      const bite = serve(button, meal);
      const stages = [await pixels()];
      for (let n = 1; n <= 3; n++) {
        bite(n).piece.remove();
        stages.push(await pixels());
      }
      const empty = stages.pop();
      const remaining = stages.map((data) =>
        data.reduce((d, v, i) => d + Math.abs(v - empty[i]), 0),
      );
      if (
        !(
          remaining[0] > remaining[1] &&
          remaining[1] > remaining[2] &&
          remaining[2] > 0 &&
          empty.some((v) => v)
        )
      )
        problems.push([key, remaining]);
    }
    let peak = 0,
      softest = Infinity,
      longest = 0;
    const list = [...names];
    for (let i = 0; i < list.length; i += 5) {
      await Promise.all(
        list.slice(i, i + 5).map(async (name) => {
          const buffer = await mealName(name, true);
          if (!buffer) {
            problems.push("Missing clip " + name);
            return;
          }
          let power = 0;
          const samples = buffer.getChannelData(0);
          for (const v of samples) {
            power += v * v;
            peak = Math.max(peak, Math.abs(v));
          }
          softest = Math.min(softest, Math.sqrt(power / samples.length));
          longest = Math.max(longest, buffer.duration);
        }),
      );
    }
    return {
      combinations: Object.keys(meals).length,
      clips: names.size,
      peak,
      softest,
      longest,
      problems,
    };
  });
  console.log(result);
  assert.deepEqual(result.problems, []);
  assert.ok(result.softest > 0.005);
} finally {
  await browser.close();
}
