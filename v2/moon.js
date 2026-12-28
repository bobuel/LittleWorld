import * as T from "../vendor/three.js";

// Principal lunar longitude and latitude terms (Meeus, Astronomical
// Algorithms, ch. 47). Angles in degrees. The disk is north up everywhere.
export function moonPhase(ms) {
  const t = (ms / 86400000 - 10957.5) / 36525;
  const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t;
  const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t * t;
  const l = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t;
  const f = 93.272095 + 483202.0175233 * t - 0.0036539 * t * t;
  const sin = (a) => Math.sin((a * Math.PI) / 180);
  const cos = (a) => Math.cos((a * Math.PI) / 180);
  const solarCorrection = (1.9146 - 0.004817 * t) * sin(m) + 0.01999 * sin(2 * m);
  const longitude =
    d -
    solarCorrection +
    6.28877 * sin(l) +
    1.27403 * sin(2 * d - l) +
    0.65831 * sin(2 * d) +
    0.21362 * sin(2 * l) -
    0.18512 * sin(m) -
    0.11433 * sin(2 * f) +
    0.05879 * sin(2 * d - 2 * l) +
    0.05707 * sin(2 * d - m - l) +
    0.05332 * sin(2 * d + l) +
    0.04576 * sin(2 * d - m) -
    0.04092 * sin(m - l) -
    0.03472 * sin(d) -
    0.03038 * sin(m + l) +
    0.01533 * sin(2 * d - 2 * f) -
    0.01253 * sin(l + 2 * f) +
    0.01098 * sin(l - 2 * f);
  const latitude =
    5.12812 * sin(f) + 0.2806 * sin(l + f) + 0.27769 * sin(l - f) + 0.17324 * sin(2 * d - f);

  // At a quarter the Sun is very far away, but not at infinity. Use the
  // Earth-Moon-Sun triangle to turn angular separation into illumination.
  const separation = cos(latitude) * cos(longitude);
  const distanceRatio =
    (385001 - 20905 * cos(l) - 3699 * cos(2 * d - l) - 2956 * cos(2 * d)) /
    (149598000 * (1 - 0.01671 * cos(m)));
  const phaseCos =
    (distanceRatio - separation) /
    Math.sqrt(1 + distanceRatio ** 2 - 2 * distanceRatio * separation);
  return { fraction: (1 + phaseCos) / 2, waxing: sin(longitude) > 0 };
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
    const percent = Math.round(100 * fraction);
    const phase =
      percent === 0 ? "New moon" : percent === 100 ? "Full moon" : waxing ? "Waxing" : "Waning";
    canvas.setAttribute("aria-label", phase + ", " + percent + "% illuminated");
  }
  refresh();
  return { disk, canvas, refresh };
}
