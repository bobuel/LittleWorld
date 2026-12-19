import * as T from "../vendor/three.js";
export const ink = 0x293551,
  white = 0xfff9dc,
  red = 0xf24435,
  sun = 0xffb917,
  aqua = 0x20b8b1,
  glass = 0x67d7eb,
  blue = 0x278be0;
const colors = new Map(),
  geos = new Map();
function geo(key, build) {
  if (!geos.has(key)) geos.set(key, build());
  return geos.get(key);
}
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
export function mesh(parent, g, c, x, y, z) {
  if (!c.isMaterial && !colors.has(c)) colors.set(c, new T.MeshLambertMaterial({ color: c }));
  const m = new T.Mesh(g, c.isMaterial ? c : colors.get(c));
  m.position.set(x, y, z);
  parent.add(m);
  m.castShadow = m.receiveShadow = !m.material.transparent;
  return m;
}
export function box(o, c, x, y, z, w, h, d, r = 0) {
  const g = r
    ? geo([w, h, d, r].join(), () => new T.RoundedBoxGeometry(w, h, d, 1, r))
    : geo("cube", () => new T.BoxGeometry());
  const m = mesh(o, g, c, x, y, z);
  if (!r) m.scale.set(w, h, d);
  return m;
}
export function ball(o, c, x, y, z, w, h = w, d = w) {
  const m = mesh(
    o,
    geo("ball", () => new T.SphereGeometry(1, 12, 8)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
export function cyl(o, c, x, y, z, r, h, top = 1) {
  const m = mesh(
    o,
    geo("c" + top, () => new T.CylinderGeometry(top, 1, 1, 16)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(r, h, r);
  return m;
}
export function hoop(o, c, x, y, z, r, t) {
  return mesh(
    o,
    geo("r" + [r, t], () => new T.TorusGeometry(r, t, 7, 24)),
    c,
    x,
    y,
    z,
  );
}
// Bake rigid parts into one vertex-colored draw call per articulated toy.
export function bake(o) {
  const parts = [],
    remove = [];
  o.updateWorldMatrix(true, true);
  const inv = o.matrixWorld.clone().invert();
  o.traverse((m) => {
    if (!m.isMesh || m.material.transparent || m.material.map || m.material.vertexColors) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) m.material.color.toArray(rgb, i);
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    parts.push(g);
    remove.push(m);
  });
  remove.forEach((m) => m.removeFromParent());
  if (!parts.length) return;
  const combined = mesh(
    o,
    merge(parts),
    new T.MeshLambertMaterial({ vertexColors: true }),
    0,
    0,
    0,
  );
  return combined;
}
function merge(parts) {
  return T.mergeGeometries(parts);
}
function discTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d"),
    fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, "#fff");
  fill.addColorStop(0.5, "#ffffffaa");
  fill.addColorStop(1, "#ffffff00");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(canvas);
}
const shade = new T.MeshBasicMaterial({
  color: 0x3e3046,
  map: discTexture(),
  transparent: true,
  opacity: 0.37,
  depthWrite: false,
});
export function shadow(o, x, z, w, d, y = 0.046) {
  const m = mesh(
    o,
    geo("pad", () => new T.PlaneGeometry()),
    shade,
    x,
    y,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  return m;
}
export function person(scene, coat = blue, hat = red, skin = 0xffba83) {
  const root = group(scene),
    body = group(root);
  shadow(root, 0, 0, 1.26, 0.86);
  const legs = [];
  for (const i of [-1, 1]) {
    const leg = group(root, 0.135 * i, 0.4, 0);
    legs.push(leg);
    cyl(leg, 0x244f9b, 0, -0.12, 0, 0.107, 0.26);
    box(leg, white, 0, -0.27, 0.044, 0.24, 0.17, 0.34, 0.065);
    bake(leg);
    ball(body, sun, i * 0.28, 0.64, 0, 0.115, 0.19, 0.12);
    ball(body, skin, i * 0.314, 0.49, 0.03, 0.105);
  }
  box(body, coat, 0, 0.585, 0, 0.51, 0.52, 0.41, 0.15);
  box(body, sun, 0, 0.62, -0.23, 0.42, 0.42, 0.18, 0.068);
  box(body, red, 0, 0.66, -0.33, 0.32, 0.13, 0.05, 0.025);
  for (const i of [-1, 1]) {
    cyl(body, sun, 0.13 * i, 0.691, 0.204, 0.032, 0.02).rotation.x = Math.PI / 2;
    ball(body, skin, 0.41 * i, 1.116, 0, 0.09, 0.125, 0.09);
  }
  ball(body, 0x623e34, 0, 1.163, -0.06, 0.473, 0.46, 0.437);
  ball(body, skin, 0, 1.11, 0.056, 0.434, 0.422, 0.402);
  for (const i of [-1, 1]) {
    ball(body, ink, i * 0.157, 1.14, 0.431, 0.042, 0.064, 0.027);
    ball(body, 0xf38968, i * 0.235, 1.048, 0.38, 0.071, 0.038, 0.029);
    ball(body, 0x653c2c, i * 0.24, 1.37, 0.305, 0.139, 0.114, 0.065);
  }
  ball(body, hat, 0, 1.449, 0, 0.5, 0.297, 0.468);
  ball(body, hat, 0, 1.44, 0.32, 0.49, 0.055, 0.33);
  ball(body, sun, 0, 1.747, 0, 0.07, 0.047, 0.07);
  ball(body, white, 0, 1.579, 0.411, 0.094, 0.094, 0.03);
  ball(body, ink, 0, 1.022, 0.451, 0.064, 0.036, 0.012);
  bake(body);
  return { root, body, legs };
}
const paint = {
  bus: 0xffb316,
  firetruck: red,
  truck: 0x02aa97,
  police: 0x2364bd,
  ambulance: white,
  train: 0x30aedb,
};
export function vehicle(scene, id) {
  const color = paint[id],
    bus = id === "bus",
    fire = id === "firetruck",
    med = id === "ambulance",
    cop = id === "police",
    train = id === "train",
    truck = id === "truck";
  const root = group(scene),
    body = group(root),
    door = group(root, 0.62, 0.6, 0.687),
    special = group(root),
    flash = group(root);
  shadow(root, 0, 0, 4.4, 2.25);
  const wheels = [];
  for (const x of [-1, 1])
    for (const i of [-1, 1]) {
      const w = group(root, x * 0.97, 0.4, i * 0.64);
      wheels.push(w);
      cyl(w, ink, 0, 0, 0, 0.352, 0.237).rotation.x = Math.PI / 2;
      cyl(w, white, 0, 0, i * 0.122, 0.211, 0.028).rotation.x = Math.PI / 2;
      cyl(w, train ? red : 0x7b9bb0, 0, 0, i * 0.15, 0.126, 0.046).rotation.x = Math.PI / 2;
      ball(w, white, 0.043, 0.065, i * 0.176, 0.029);
      bake(w);
    }
  box(body, color, 0, 0.752, 0, 3.08, 0.739, 1.362, 0.178);
  box(body, white, 0, 0.501, 0, 3.185, 0.179, 1.332, 0.078);
  const roof = bus || med || train ? 1.97 : 1.76;
  const start = bus || med ? -1.5 : cop ? -0.93 : 0.08,
    end = cop ? 0.891 : 1.2;
  box(
    body,
    cop ? white : color,
    (start + end) / 2,
    1.36,
    0,
    end - start,
    roof - 1.005,
    1.319,
    0.135,
  );
  box(
    body,
    cop ? blue : color,
    (start + end) / 2,
    roof - 0.018,
    0,
    end - start + 0.086,
    0.135,
    1.36,
    0.063,
  );
  box(body, glass, end, 1.391, 0, 0.099, roof - 1.25, 1.124, 0.049);
  for (const i of [-1, 1]) {
    if (bus || cop)
      box(body, cop ? white : ink, 0, 0.916, 0.681 * i, 2.9, cop ? 0.267 : 0.068, 0.025);
    if (bus || cop)
      for (let j = 0; j < (bus ? 3 : 1); j++)
        box(
          body,
          glass,
          (bus ? -1.148 : -0.51) + j * 0.596,
          1.427,
          0.653 * i,
          0.484,
          roof - 1.287,
          0.073,
          0.036,
        );
    if (med) {
      for (const s of [false, true])
        box(body, red, -0.714, 1.394, i * 0.666, s ? 0.557 : 0.175, s ? 0.175 : 0.557, 0.035);
      box(body, red, 0, 0.886, i * 0.684, 2.923, 0.103, 0.029);
    }
    if (i === -1) box(body, glass, 0.566, 1.4, i * 0.662, 0.609, roof - 1.262, 0.05, 0.025);
    ball(body, ink, 1.539, 0.989, i * 0.267, 0.043, 0.089, 0.065);
    ball(body, white, 1.578, 1.018, i * 0.249, 0.012, 0.022, 0.018);
    ball(body, 0xfff3a1, 1.527, 0.762, i * 0.471, 0.048, 0.115, 0.12);
    box(body, ink, 1.07, 1.226, i * 0.716, 0.14, 0.21, 0.12, 0.049);
  }
  for (let i = -3; i <= 3; i++)
    ball(body, ink, 1.548, 0.718 + 0.01 * i * i, 0.052 * i, 0.021, 0.026, 0.038);
  box(door, cop ? white : color, -0.094, 0.54, 0.012, 0.737, roof - 0.743, 0.077, 0.038);
  box(door, glass, -0.094, 0.825, 0.056, 0.612, roof - 1.313, 0.047, 0.023);
  box(door, ink, -0.31, 0.45, 0.065, 0.13, 0.042, 0.029);
  box(body, ink, 0.497, 1.134, 0.672, 0.668, 1, 0.02);
  if (bus) {
    for (const i of [-1, 1])
      for (let j = 0; j < 2; j++) {
        const x = -1.148 + j * 0.596;
        ball(special, j ? 0xffc78b : 0xba7247, x, 1.398, i * 0.704, 0.154, 0.173, 0.067);
        ball(special, j ? sun : blue, x, 1.525, i * 0.704, 0.178, 0.089, 0.076);
        for (const d of [-1, 1])
          ball(special, ink, x + d * 0.061, 1.403, i * 0.767, 0.019, 0.026, 0.017);
      }
  }
  if (fire || med || cop) {
    box(body, ink, 0.575, roof + 0.089, 0, 0.23, 0.08, 0.913, 0.038);
    for (const i of [-1, 1])
      box(flash, i > 0 ? red : blue, 0.575, roof + 0.192, 0.225 * i, 0.225, 0.162, 0.414, 0.055);
    bake(flash);
    for (const i of [-1, 1])
      ball(
        flash,
        new T.MeshBasicMaterial({
          color: i > 0 ? 0xff5442 : 0x45bdff,
          transparent: true,
          opacity: 0.57,
        }),
        0.575,
        roof + 0.201,
        0.292 * i,
        0.263,
        0.194,
        0.245,
      );
  }
  if (fire) {
    box(body, red, -0.753, 1.232, 0, 1.406, 0.597, 1.321, 0.088);
    for (let j = 0; j < 4; j++)
      box(body, 0xb3cad4, -0.796, 1.05 + j * 0.1, 0.67, 1.126, 0.081, 0.041);
    hoop(body, sun, -0.417, 1.153, 0.72, 0.241, 0.055);
    special.position.set(-1.198, 1.579, 0);
    for (const i of [-1, 1]) box(special, white, 1.02, 0, i * 0.21, 2.26, 0.103, 0.077);
    for (let j = 0; j < 8; j++) box(special, white, 0.05 + j * 0.283, 0, 0, 0.071, 0.077, 0.397);
    cyl(special, ink, 2.237, 0.016, 0, 0.092, 0.241).rotation.z = Math.PI / 2;
  }
  if (truck) {
    box(body, 0x13859d, -0.765, 1.055, 0, 1.562, 0.301, 1.42, 0.066);
    for (const i of [-1, 1]) {
      box(special, 0xe78b3e, -0.766 + 0.343 * i, 1.476, 0, 0.644, 0.595, 1.121, 0.045);
      box(special, 0xffd58b, -0.766 + 0.343 * i, 1.476, 0, 0.127, 0.606, 1.13);
    }
  }
  if (med) {
    special.position.set(-1.497, 0.58, -0.615);
    box(special, white, -0.022, 0.643, 0.609, 0.07, 1.25, 1.214, 0.033);
    box(special, glass, -0.065, 0.919, 0.609, 0.028, 0.465, 0.963);
    box(body, ink, -1.51, 1.201, 0, 0.026, 1.137, 1.111);
  }
  if (train) {
    cyl(body, blue, -0.654, 1.156, 0, 0.561, 1.43).rotation.z = Math.PI / 2;
    cyl(body, ink, -0.926, 1.803, 0, 0.173, 0.56, 1.45);
    cyl(body, red, -0.926, 2.089, 0, 0.265, 0.113);
    box(body, red, 0, 0.57, 0, 3.181, 0.208, 1.474, 0.067);
  }
  bake(body);
  bake(door);
  bake(special);
  return { root, body, door, wheels, special, flash };
}
