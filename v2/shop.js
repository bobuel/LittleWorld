import {
  group,
  box,
  ball,
  cyl,
  hoop,
  bake,
  white,
  glass,
  blue,
  red,
  sun,
  ink,
  aqua,
} from "../src/toys.js";
import { canopy } from "./market-model.js";
import { bush, wood, tree, kitten } from "./kit.js";
import { serve } from "./serving.js";
import { icon } from "./pictures.js";
import { notes, effect, mealName, quiet } from "./sound.js";
import { foods, meals } from "./menu.js";

const pantry = Object.keys(foods);
const basketKey = (items) => items.slice().sort().join(" ");
function furnishStall(scene) {
  const o = group(scene);
  box(o, 0x9ed760, 0, -0.474, 0, 62, 0.941, 60);
  box(o, 0xffdb94, 0, -0.12, 1, 12.431, 0.254, 13.46, 0.104);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      tree(o, s * (6.3 + 0.26 * i), -5.8 + i * 2.438, 1.346, i % 3 ? 0x48ba68 : 0xff9394);
    for (let i = 0; i < 5; i++) bush(o, s * (1.095 + i * 1.229), 6.98, 0.675);
    cyl(o, wood, s * 4.117, 3.271, -2.383, 0.169, 6.551);
  }
  box(o, 0xffedc8, 0, 3.08, -3.044, 8.403, 6.111, 0.466, 0.116);
  for (let i = -7; i <= 7; i++)
    box(o, i % 2 ? 0xffdfb5 : 0xffefcc, 0.56 * i, 3.1, -2.802, 0.523, 6.156, 0.092);
  canopy(o, 9.581, 6.575, -2.387);
  box(o, 0x0ba599, 0, 0.627, -2.497, 8.21, 1.246, 1.226, 0.082);
  for (let row = 0; row < 3; row++) {
    const y = 1.226 + 1.6 * row;
    box(o, wood, 0, y, -2.337, 8.738, 0.216, 1.277, 0.067);
    for (let j = -1; j <= 1; j++) {
      box(o, 0xf49b49, j * 2.611, y + 0.233, -2.067, 2.319, 0.353, 0.971, 0.088);
      box(o, 0xffcc6c, j * 2.611, y + 0.234, -1.55, 2.395, 0.256, 0.14, 0.046);
    }
  }
  bake(o);
  const cat = kitten(o);
  cat.position.set(3.682, 0.016, -0.469);
  cat.scale.setScalar(1.13);
  const cart = group(o, 1.22, 0, 1.821);
  for (const i of [-1, 1])
    for (const s of [-1, 1]) {
      cyl(cart, ink, 1.216 * i, 0.328, s * 0.622, 0.298, 0.177).rotation.x = Math.PI / 2;
      cyl(cart, white, 1.216 * i, 0.328, s * 0.726, 0.145, 0.044).rotation.x = Math.PI / 2;
    }
  box(cart, aqua, 0, 0.618, 0, 3.303, 0.195, 1.531, 0.081);
  for (const s of [-1, 1]) {
    box(cart, aqua, 0, 1.406, 0.758 * s, 3.582, 0.159, 0.144, 0.062);
    for (let j = -4; j <= 4; j++)
      box(cart, aqua, 0.416 * j, 1, 0.765 * s, 0.145, 0.729, 0.128, 0.056);
    box(cart, aqua, 1.699 * s, 1.054, 0, 0.143, 0.849, 1.578, 0.066);
  }
  box(cart, red, -1.945, 1.474, 0, 0.627, 0.188, 1.703, 0.088);
  bake(cart);
  return { o, cat, cart };
}
function furnishKitchen(scene) {
  const o = group(scene);
  box(o, 0xffcf8f, 0, -0.374, 0, 48, 0.718, 36);
  box(o, 0x68d1c3, 0, 3.256, -3.831, 23, 6.628, 0.582, 0.145);
  for (let j = -9; j <= 9; j++)
    for (let k = 0; k < 3; k++)
      box(
        o,
        (j + k) % 2 ? 0xfff2d8 : 0xffe4b7,
        j * 0.87,
        0.633 + k * 0.865,
        -3.5,
        0.849,
        0.859,
        0.104,
        0.047,
      );
  for (let s of [-1, 1]) {
    box(o, 0xff9e4e, s * 4.355, 4.715, -3.132, 3.757, 2.494, 0.866, 0.148);
    for (let i of [-1, 1]) {
      box(o, sun, s * 4.355 + i * 0.884, 4.709, -2.624, 1.685, 2.146, 0.256, 0.109);
      ball(o, white, s * 4.355 + i * 0.293, 4.274, -2.46, 0.127);
    }
  }
  box(o, white, 0, 4.388, -3.433, 4.291, 3.027, 0.196, 0.075);
  box(o, glass, 0, 4.388, -3.316, 4.037, 2.722, 0.074);
  ball(o, sun, 0.936, 4.942, -3.164, 0.41, 0.41, 0.13);
  for (let j = -1; j < 2; j++)
    ball(o, white, -0.949 + 0.303 * j, 4.678, -3.136, 0.372, j ? 0.195 : 0.346, 0.098);
  box(o, white, 0, 4.388, -2.983, 0.147, 2.916, 0.139);
  box(o, white, 0, 3.976, -2.983, 4.032, 0.135, 0.113);
  box(o, red, 0, 2.881, -3.121, 4.437, 0.206, 0.768, 0.092);
  box(o, aqua, 0, 0.66, 1.945, 10.5, 1.348, 3.482, 0.138);
  box(o, white, 0, 1.444, 1.945, 10.806, 0.253, 3.693, 0.113);
  for (let j = -2; j <= 2; j++) {
    box(o, 0x36cdb6, j * 2.084, 0.723, 3.688, 1.96, 1.124, 0.123, 0.053);
    box(o, white, j * 2.084, 0.981, 3.797, 0.764, 0.147, 0.104, 0.047);
  }
  for (const x of [-4.51, 4.51]) cyl(o, 0xff9667, x, 1.029, 5.462, 0.791, 0.237);
  bake(o);
  const hat = group(o, -2.41, 3.351, -0.431);
  cyl(hat, white, 0, 0.068, 0, 0.671, 0.528);
  for (let j = -1; j <= 1; j++)
    ball(hat, white, j * 0.461, 0.41, 0, 0.462, j ? 0.423 : 0.594, 0.536);
  bake(hat);
  const bowl = group(o, 1.119, 1.57, 1.791);
  cyl(bowl, red, 0, 0.568, 0, 1.106, 1.112, 1.31);
  cyl(bowl, white, 0, 1.1, 0, 1.495, 0.129);
  cyl(bowl, 0xffcb68, 0, 1.173, 0, 1.351, 0.036);
  for (let s of [-1, 1]) hoop(bowl, red, s * 1.414, 0.778, 0, 0.313, 0.09);
  bake(bowl);
  const stir = group(bowl, 0, 1.179, 0);
  cyl(stir, wood, 0.605, 0.747, 0, 0.108, 2.157).rotation.z = -0.341;
  ball(stir, wood, 0.948, 1.724, 0, 0.229, 0.341, 0.151);
  bake(stir);
  const plate = cyl(o, white, 1.119, 1.665, 1.845, 1.72, 0.156);
  const oven = group(o, 1.119, 1.578, 1.788);
  box(oven, red, 0, 1.167, 0, 3.448, 2.32, 2.049, 0.179);
  box(oven, ink, 0, 1.036, 1.035, 3.046, 1.639, 0.162, 0.081);
  box(oven, 0xff9136, 0, 0.981, 1.121, 2.642, 1.218, 0.066, 0.033);
  box(oven, white, 0, 1.803, 1.215, 2.641, 0.13, 0.171, 0.055);
  for (const s of [-1, 1])
    cyl(oven, sun, s * 1.259, 2.02, 1.036, 0.134, 0.186).rotation.x = Math.PI / 2;
  bake(oven);
  const blender = group(o, 1.119, 1.578, 1.813);
  cyl(blender, aqua, 0, 0.369, 0, 0.932, 0.748, 0.796);
  cyl(blender, glass, 0, 1.434, 0, 0.704, 1.411, 1.25);
  ball(blender, sun, 0, 0.376, 0.836, 0.178);
  cyl(blender, aqua, 0, 2.193, 0, 0.934, 0.187);
  hoop(blender, aqua, 0.844, 1.446, 0, 0.582, 0.117);
  bake(blender);
  const drink = cyl(blender, 0xff839c, 0, 1.278, 0, 0.743, 1.052, 1.216);
  const steam = Array.from({ length: 6 }, () => ball(o, white, 0, 0, 0, 0.13));
  return { o, hat, bowl, stir, plate, steam, blender, drink, oven };
}
export function shop({ scene, spawn, project, kid, actor, view, marker, animate, near }) {
  const market = furnishStall(scene),
    kitchen = furnishKitchen(scene);
  const tray = document.getElementById("basket");
  const basket = [],
    cards = [],
    cartFood = [],
    staged = [];
  let phase = "pick",
    age = 0,
    remaining = 0,
    bites = 0,
    queued = 0,
    petButton,
    purr = 0,
    portion,
    takeBite,
    result,
    dish,
    confirm,
    again,
    cook;
  const flyingFood = new Set();
  const mouth = kid.body.position.clone();
  function clearFood() {
    for (const item of flyingFood) item.remove();
    flyingFood.clear();
    portion?.piece.remove();
    portion = null;
    queued = bites = 0;
    dish.replaceChildren();
  }
  function button(name, action, picture) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", name);
    b.onclick = action;
    icon(b, picture);
    tray.append(b);
    return b;
  }
  function art(label, point, fn, width, svg) {
    const b = marker(label, point, fn, null, width);
    b.classList.add("food");
    b.innerHTML = svg;
    return b;
  }
  function draw() {
    const shopping = phase === "pick",
      mixing = phase === "mix",
      served = phase === "eat";
    market.o.visible = shopping;
    petButton.hidden = !shopping;
    kitchen.o.visible = !shopping;
    for (const [index, id] of pantry.entries()) {
      const b = cards[index],
        selected = basket.includes(id);
      b.hidden = !shopping;
      b.disabled = !selected && !meals[basketKey([...basket, id])];
      b.classList.toggle("packed", selected);
      b.setAttribute("aria-pressed", String(selected));
    }
    for (let j = 0; j < 3; j++) {
      const present = j < basket.length;
      cartFood[j].hidden = !shopping || !present;
      staged[j].hidden = !mixing || !present || j >= remaining;
      if (present) {
        const id = basket[j];
        cartFood[j].innerHTML = staged[j].innerHTML = foods[id];
        cartFood[j].setAttribute("aria-label", "Remove " + id);
        staged[j].setAttribute("aria-label", "Add " + id);
      }
    }
    confirm.hidden = !shopping || !basket.length;
    again.hidden = shopping && !basket.length;
    cook.hidden = !mixing;
    tray.hidden = confirm.hidden && again.hidden && cook.hidden;
    dish.hidden = !served && phase !== "yum";
    const heating = phase === "cook";
    kitchen.oven.visible =
      heating && ["flatbread", "toast", "tart", "savorypie", "bake"].includes(result[1]);
    kitchen.blender.visible = heating && result[1] === "smoothie";
    // Most illustrations already have a plate or a bowl and a cast shadow.
    const plated = served || phase === "yum";
    kitchen.plate.visible = plated && ["smoothie", "bake"].includes(result[1]);
    kitchen.bowl.visible = !plated && !kitchen.oven.visible && !kitchen.blender.visible;
    if (served) takeBite = serve(dish, result);
    document.body.dataset.cooking = phase;
  }
  function toggle(id) {
    if (phase !== "pick") return;
    const index = basket.indexOf(id);
    if (index >= 0) basket.splice(index, 1);
    else if (meals[basketKey([...basket, id])]) basket.push(id);
    else return;
    notes([index >= 0 ? 294 : 440 + basket.length * 110], 0.136);
    market.cart.rotation.z = 0.075;
    draw();
  }
  function checkout() {
    if (!basket.length || phase !== "pick") return;
    result = meals[basketKey(basket)];
    mealName(result[0], true);
    remaining = basket.length;
    bites = 0;
    phase = "mix";
    age = 0;
    actor.x = -2.41;
    actor.z = -0.43;
    actor.angle = -Math.PI / 2;
    kid.root.scale.setScalar(2.023);
    notes([440, 659, 880]);
    draw();
  }
  function add(j) {
    if (phase !== "mix" || j >= remaining) return;
    const target = staged[j];
    const xy = target.getBoundingClientRect(),
      end = cook.getBoundingClientRect();
    const flying = target.firstElementChild.cloneNode(true);
    flying.style.cssText =
      "position:fixed;pointer-events:none;width:" +
      xy.width +
      "px;height:" +
      xy.height +
      "px;left:" +
      xy.left +
      "px;top:" +
      xy.top +
      "px;";
    flyingFood.add(flying);
    document.body.append(flying);
    const x = end.left - xy.left + (end.width - xy.width) / 2,
      y = end.top - xy.top + (end.height - xy.height) / 2;
    flying.animate(
      [
        { transform: "translate(0,0)" },
        { transform: "translate(" + x * 0.5 + "px,-48px)" },
        { transform: "translate(" + x + "px," + y + "px) scale(.2)" },
      ],
      { duration: 390, easing: "ease-in" },
    ).onfinish = () => {
      flying.remove();
      flyingFood.delete(flying);
    };
    remaining--;
    [basket[j], basket[remaining]] = [basket[remaining], basket[j]];
    notes([330 + 110 * j, 550]);
    if (!remaining) {
      phase = "drop";
      age = 0;
    }
    draw();
  }
  function eat() {
    if (phase !== "eat" || bites + queued >= 3) return;
    queued++;
    if (!portion) nextBite();
  }
  function nextBite() {
    queued--;
    portion = takeBite(++bites);
    age = 0;
  }
  function chew() {
    const { piece, sip, x, y } = portion;
    const u = Math.min(1, age / 0.36);
    // Reproject on each frame so turning the phone doesn't miss the mouth.
    kid.body.localToWorld(mouth.set(0, 1.022, 0.451));
    const end = project(mouth.x, mouth.y, mouth.z);
    const rect = dish.getBoundingClientRect();
    const dx = end.x - rect.x - (rect.width * x) / 100;
    const dy = end.y - rect.y - (rect.height * y) / 100;
    piece.style.transform = `translate(${u * dx}px,${dy * u - Math.sin(u * Math.PI) * rect.width * 0.34}px) scale(${1 - 0.97 * u})`;
    if (u === 1 && !portion.landed) {
      piece.remove();
      portion.landed = true;
      effect(sip ? "sip" : "bite");
    }
    if (age < 0.51) return;
    portion = null;
    if (bites === 3) {
      phase = "yum";
      age = 0;
      draw();
    } else if (queued) nextBite();
  }
  function reset() {
    quiet();
    clearFood();
    age = 0;
    phase = "pick";
    basket.length = 0;
    actor.x = -1.713;
    actor.z = 1.692;
    actor.angle = -Math.PI / 2;
    kid.root.scale.setScalar(1.413);
    draw();
  }
  function enter() {
    spawn({ x: -1.713, z: 1.692 }, 1.413);
    tray.replaceChildren();
    again = button("New basket", reset, "🛒");
    confirm = button("Go to kitchen", checkout, "🧑‍🍳");
    confirm.classList.add("chosen");
    for (const [index, id] of pantry.entries()) {
      cards[index] = art(
        id,
        { x: ((index % 3) - 1) * 2.613, y: 5.318 - Math.floor(index / 3) * 1.599, z: -1.747 },
        () => toggle(id),
        1.719,
        foods[id],
      );
    }
    for (let j = 0; j < 3; j++) {
      cartFood[j] = art(
        "Remove grocery",
        { x: 0.268 + j * 0.984, y: 1.515, z: 1.723 },
        () => toggle(basket[j]),
        1.264,
        "",
      );
      staged[j] = art(
        "Add grocery",
        { x: 1.866 + (j - 1) * 2.224, y: 5.156, z: 1.737 },
        () => add(j),
        1.927,
        "",
      );
      staged[j].classList.add("ingredient");
    }
    cook = marker(
      "Mix ingredients",
      { x: 1.136, y: 2.275, z: 2.001 },
      () => add(remaining - 1),
      null,
      3.267,
    );
    dish = art("Eat dish", { x: 1.119, y: 2.478, z: 1.743 }, eat, 4.169, "");
    dish.classList.add("dish");
    petButton = marker(
      "Pet shop kitten",
      { x: 3.682, y: 0.69, z: -0.469 },
      () => {
        purr = 0.76;
        effect("meow");
      },
      null,
      1.37,
    );
    reset();
  }
  function tick(dt, t) {
    age += dt;
    if (phase === "yum" && age > 1.274) reset();
    const shopping = phase === "pick";
    view(
      shopping ? 10.619 : 11.524,
      shopping ? 12.377 : 11.795,
      shopping ? 0.371 : 0.432,
      shopping ? -2.881 : -2.076,
      0,
    );
    if (phase === "drop" && age >= 0.39) {
      phase = "cook";
      age = 0;
      draw();
      effect(kitchen.oven.visible ? "oven" : kitchen.blender.visible ? "blend" : "stir");
    }
    if (phase === "cook" && age > 2.05) {
      phase = "eat";
      age = 0;
      draw();
      mealName(result[0]);
    }
    animate(dt, t);
    if (shopping) {
      market.cart.rotation.z *= Math.exp(-dt * 9);
      purr = Math.max(0, purr - dt);
      market.cat.rotation.y = 0.245 * Math.sin(t * 1.606);
      market.cat.position.y = 0.016 + purr * 0.79 * Math.abs(Math.sin(purr * 8.27));
    } else {
      const cooking = phase === "cook",
        happy = phase === "yum";
      kid.root.position.y += 0.414;
      kitchen.hat.position.y = 3.889 + kid.body.position.y * 2;
      kitchen.blender.rotation.z = 0.052 * Math.sin(t * 36);
      kitchen.drink.scale.y = 0.89 + 0.113 * Math.sin(t * 27);
      kitchen.oven.scale.y = 1 + 0.025 * Math.sin(t * 13);
      kitchen.stir.rotation.y = cooking ? age * 11 : 0.327 * Math.cos(t * 2);
      kitchen.bowl.rotation.z = cooking ? 0.054 * Math.cos(age * 14) : 0;
      kitchen.steam.forEach((p, i) => {
        p.visible = cooking && !kitchen.blender.visible;
        const k = (age * 1.377 + i / 6) % 1;
        p.position.set(0.345 + i * 0.34, (kitchen.oven.visible ? 3.879 : 2.786) + k * 1.944, 1.738);
        p.scale.setScalar(Math.sin(k * Math.PI) * 0.191);
      });

      if (phase === "eat" || happy) {
        const jump = happy
          ? Math.abs(Math.sin(age * 9)) * 0.399
          : portion && age > 0.28
            ? Math.max(0, Math.sin((age - 0.28) * 14)) * 0.173
            : 0;
        kid.root.position.y += jump;
        kitchen.hat.position.y += jump;
        if (portion) chew();
      }
    }
  }
  function tap(x, y) {
    if (phase === "pick") near(x, y, [{ x: 1.22, y: 1, z: 1.8, r: 1.754, action: checkout }]);
    else if (phase === "mix")
      near(x, y, [{ x: 1.12, y: 2.43, z: 1.8, r: 2.13, action: () => add(remaining - 1) }]);
    else if (phase === "eat") near(x, y, [{ x: -2.41, y: 2.79, z: 0.32, r: 1.56, action: eat }]);
  }
  return {
    tick,
    tap,
    enter,
    leave() {
      clearFood();
      tray.replaceChildren();
      tray.hidden = true;
      delete document.body.dataset.cooking;
    },
  };
}
