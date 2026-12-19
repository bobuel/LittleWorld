// The kitchen illustrations mark their edible layers. Keep the crockery and straw
// on the table while slices disappear or the liquid falls to the bottom.
export function serve(button, [name, family, , art]) {
  button.innerHTML = art;
  button.setAttribute("aria-label", "Eat " + name);
  const svg = button.firstElementChild;
  const food = document.createElementNS(svg.namespaceURI, "g");
  const layers = [
    ...svg.querySelectorAll("[data-ingredient], [data-edible], [data-base='prepared-dip']"),
  ];
  const parent = layers[0].parentNode;
  if (family === "bake") layers.unshift(parent.querySelector("ellipse"));
  parent.append(food);
  for (const layer of layers) food.append(layer);
  const bounds = food.getBBox();
  const sip = family === "smoothie";
  const spoon = ["soup", "dip", "yogurt"].includes(family);
  const bottom = bounds.y + bounds.height;
  const mid = bounds.x + bounds.width / 2;
  const center = bounds.y + bounds.height / 2;
  // Cut from the same side each time, using the width of the actual serving.
  const edge = (n) => bounds.x + (n * bounds.width) / 3;
  function slice(group, left, right) {
    group.style.clipPath =
      "polygon(" + left + "% 0%, " + right + "% 0%, " + right + "% 100%, " + left + "% 100%)";
  }
  return function takeBite(n) {
    const piece = svg.cloneNode(false);
    piece.classList.add("mouthful");
    const portion = food.cloneNode(true);
    piece.append(portion);
    button.append(piece);
    if (sip || spoon) {
      const rest = 1 - n / 3;
      const sx = sip ? 1 : Math.sqrt(rest);
      const sy = sip ? rest : sx;
      const base = sip ? bottom : center + 4;
      food.setAttribute(
        "transform",
        `translate(${mid} ${base}) scale(${sx} ${sy}) translate(${-mid} ${-base})`,
      );
      portion.removeAttribute("transform");
      portion.setAttribute(
        "transform",
        `translate(50 50) scale(.28) translate(${-mid} ${-center})`,
      );
    } else if (family === "flatbread") {
      // The pizza is drawn in perspective with its center at (50,56).
      const wedges = [
        "50% 56%,50% 0%,100% 0%,100% 73%",
        "50% 56%,100% 73%,100% 100%,0% 100%,0% 73%",
        "50% 56%,0% 73%,0% 0%,50% 0%",
      ];
      portion.style.clipPath = "polygon(" + wedges[n - 1] + ")";
      if (n < 3) food.style.clipPath = "polygon(" + wedges.slice(n).join(",") + ")";
      const [x, y] = [
        [69, 49],
        [50, 71],
        [31, 49],
      ][n - 1];
      piece.style.transformOrigin = x + "% " + y + "%";
      if (n === 3) food.style.opacity = 0;
      return { piece, sip, x, y };
    } else {
      const left = n === 3 ? -5 : edge(3 - n);
      slice(portion, left, n === 1 ? 105 : edge(4 - n));
      slice(food, -5, left);
      piece.style.transformOrigin = edge(3.5 - n) + "% " + center + "%";
    }
    if (n === 3) food.style.opacity = 0;
    return { piece, sip, x: sip || spoon ? 50 : edge(3.5 - n), y: sip || spoon ? 50 : center };
  };
}
