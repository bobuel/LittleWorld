export const columns = [-12, 0, 12],
  rows = [-10, 0, 10];
export const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const nearest = (v, options) =>
  options.reduce((p, q) => (Math.abs(v - p) < Math.abs(v - q) ? p : q));
export function road({ x, z }) {
  x = clamp(x, -12, 12);
  z = clamp(z, -10, 10);
  const u = nearest(x, columns),
    v = nearest(z, rows);
  return Math.abs(u - x) < Math.abs(v - z) ? { x: u, z } : { x, z: v };
}
// The road network is a complete rectangular grid. Try both elbows
// and each possible intermediate street, then keep the shortest legal trip.
export function drive(a, b) {
  a = road(a);
  b = road(b);
  let best,
    cost = Infinity;
  function via(...turns) {
    let last = a,
      n = 0,
      path = [];
    for (const p of [...turns, b]) {
      if (last.x === p.x && last.z === p.z) continue;
      if (!((p.x === last.x && columns.includes(p.x)) || (p.z === last.z && rows.includes(p.z))))
        return;
      n += distance(last, p);
      path.push(p);
      last = p;
    }
    if (n < cost) {
      best = path;
      cost = n;
    }
  }
  via({ x: a.x, z: b.z });
  via({ x: b.x, z: a.z });
  for (const x of columns) via({ x, z: a.z }, { x, z: b.z });
  for (const z of rows) via({ x: a.x, z }, { x: b.x, z });
  return best;
}
export const blocks = []; // axis-aligned toy buildings, hedges and tree trunks
export function block(x, z, w, d) {
  blocks.push([x, z, w / 2 + 0.33, d / 2 + 0.33]);
}
export function clear(x, z, obstacles = blocks) {
  return !obstacles.some(([u, v, w, d]) => Math.abs(x - u) < w && Math.abs(z - v) < d);
}
// Half-unit grid, with a forgiving nearest free spot for inaccessible taps.
export function walk(from, to, extra = []) {
  const obstacles = blocks.concat(extra);
  const stride = 65,
    key = (x, z) => (z + 32) * stride + x + 32;
  const pos = (i) => ({ x: ((i % stride) - 32) / 2, z: (Math.floor(i / stride) - 32) / 2 });
  const start = key(Math.round(from.x * 2), Math.round(from.z * 2));
  const parent = new Map([[start, null]]),
    q = [start];
  let best = start,
    score = Infinity;
  for (let i = 0; i < q.length; i++) {
    const id = q[i],
      p = pos(id),
      s = distance(p, to);
    if (s < score) {
      best = id;
      score = s;
    }
    if (score < 0.35) break;
    for (const dir of [1, -1, stride, -stride, stride + 1, stride - 1, 1 - stride, -stride - 1]) {
      const k = id + dir;
      if (parent.has(k)) continue;
      const { x, z } = pos(k);
      if (Math.abs(x) > 15.5 || z > 15.5 || z < -13.5 || !clear(x, z, obstacles)) continue;
      parent.set(k, id);
      q.push(k);
    }
  }
  const path = [];
  while (best !== start) {
    path.unshift(pos(best));
    best = parent.get(best);
  }
  return path;
}
export const rail = [
  { x: -15, z: -13 },
  { x: 6, z: -13 },
  { x: 15, z: -13 },
  { x: 15, z: 15.5 },
  { x: -15, z: 15.5 },
];
export function step(obj, dt, speed) {
  const target = obj.path[0];
  if (!target) return false;
  const dx = target.x - obj.x,
    dz = target.z - obj.z,
    n = Math.hypot(dx, dz);
  if (n > 0.001) obj.angle = Math.atan2(-dz, dx);
  const t = Math.min(1, (dt * speed) / (n || 1));
  obj.x += dx * t;
  obj.z += dz * t;
  if (t === 1 || n < 0.001) {
    Object.assign(obj, target);
    obj.path.shift();
  }
  return true;
}
