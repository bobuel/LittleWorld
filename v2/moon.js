import * as T from "../vendor/three.js";

// Short lunar elongation series (Meeus, Astronomical Algorithms, ch. 48).
// Use a single instant everywhere. A conventional north-up disk needs no location.
export function moonPhase(ms) {
  const t = (ms / 86400000 - 10957.5) / 36525;
  const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t;
  const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t * t;
  const l = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t;
  const sin = (a) => Math.sin((a * Math.PI) / 180);
  const angle =
    d +
    6.289 * sin(l) -
    2.1 * sin(m) +
    1.274 * sin(2 * d - l) +
    0.658 * sin(2 * d) +
    0.214 * sin(2 * l) +
    0.11 * sin(d);
  const radians = (angle * Math.PI) / 180;
  return { fraction: (1 - Math.cos(radians)) / 2, waxing: Math.sin(radians) > 0 };
}

export function moonDisk(parent, diameter) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d");
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const disk = new T.Mesh(
    new T.PlaneGeometry(diameter, diameter),
    new T.MeshBasicMaterial({ map, transparent: true }),
  );
  parent.add(disk);
  let last;
  function refresh() {
    const now = Date.now();
    const minute = Math.floor(now / 60000);
    if (last === minute) return;
    last = minute;
    const { fraction, waxing } = moonPhase(now);
    ctx.clearRect(0, 0, 192, 192);
    ctx.save();
    ctx.translate(96, 96);
    if (!waxing) ctx.scale(-1, 1);
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fillStyle = "#465588";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#abc7ee";
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = "#fff6bf";
    for (let y = -92; y < 92; y++) {
      const x = Math.sqrt(92 ** 2 - (y + 0.5) ** 2);
      ctx.fillRect((1 - 2 * fraction) * x, y, 2 * fraction * x, 1);
    }
    ctx.fillStyle = "#804b461d";
    for (const [x, y, r] of [
      [42, -39, 18],
      [19, -56, 7],
      [-45, 31, 21],
      [-23, 57, 8],
      [52, 26, 9],
      [-40, -42, 11],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    map.needsUpdate = true;
    canvas.setAttribute(
      "aria-label",
      (waxing ? "Waxing" : "Waning") + ", " + Math.round(100 * fraction) + "% illuminated",
    );
  }
  refresh();
  return { disk, canvas, refresh };
}
