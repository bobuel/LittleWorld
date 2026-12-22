import { icon as standardIcon } from "../src/icons.js";

// These pictures match the toys on the map, including on phones with different emoji fonts.
const wheels =
  '<g fill="#31435a"><circle cx="13" cy="37" r="5"/><circle cx="35" cy="37" r="5"/></g><path d="M13 37h.1M35 37h.1" stroke="white" stroke-width="4"/>';
const pictures = {
  digger:
    '<rect x="2" y="32" width="29" height="10" rx="5" fill="#586783"/><path d="M8 37h.1m7 0h.1m7 0h.1" stroke="#ffbf2e" stroke-width="4"/><path fill="#ffbe1b" d="M4 31v-9h4V11h13v11h5v9z"/><path fill="#8defef" d="M9 12h10v10H9z"/><path fill="#ffbe1b" d="m20 25 10-21h4l10 20-5 2-7-14-8 17z"/><path d="m43 22 2 11H33l5-9z" fill="#526482"/>',
  scoop:
    '<path fill="#ffbe23" d="M27 5h9l-2 19h-8z"/><path fill="#526684" d="M33 16q13 6 8 20H14L4 28l13 1z"/><path d="m16 35-5 6m13-5-3 6m11-6-1 6"/><path fill="#c78542" d="m4 27 7-9 6 1 6 6-5 5z"/>',
  hook: '<path d="M18 2v11m12-11v11" stroke-width="4"/><path fill="#ffc01c" d="M11 10h26v12l-8 6H19l-8-6z"/><path d="m19 11-6 10m15-10-9 15m17-13-7 13" stroke-width="4"/><path d="M24 29c0 7 7 1 7 9 0 9-16 9-16-1" fill="none" stroke-width="5"/>',
  again:
    '<path fill="#1bca9b" d="M12 12C28-3 48 11 44 29 40 47 13 50 5 32l8-4c4 10 19 9 22-1 3-11-9-17-17-10l6 6H5V5z"/>',
  place:
    '<path fill="#29ce89" d="M18 3h12v15h10L24 34 8 18h10z"/><path d="M6 32v9h36v-9" fill="none" stroke-width="5"/>',
  "🐱": '<path fill="#ffad36" d="M6 22 5 6l13 7q6-2 12 0l13-7-1 16c9 27-45 27-36 0z"/><path fill="#ffecca" stroke="none" d="M12 30q6-7 12-2 6-5 12 2-12 18-24 0"/><path d="M16 22v2m16-2v2" stroke-width="4"/><path d="M21 27h6l-3 3z" stroke="#c95243" fill="#f27968"/><path d="M24 30q-3 5-6 1m6-1q3 5 6 1M4 28h6m-5 7 6-2m33-5h-6m5 7-6-2" fill="none"/>',
  "🔔": '<circle cx="24" cy="9" r="5" fill="#ff9836"/><circle cx="24" cy="37" r="7" fill="#ed8a35"/><path d="M5 36q0-5 5-8l1-8c2-16 24-16 26 0l1 8q5 3 5 8z" fill="#ffbf17"/><path d="M17 23q0-5 4-7" stroke="white" stroke-width="4" fill="none"/>',
  "💡": '<path d="M17 32Q2 18 13 8c13-12 37 4 18 24z" fill="#ffdb43"/><path d="M18 32h12v8H18z" fill="#6ab6d3"/><path d="M22 43h4M3 17h2m38 0h2M7 3l3 3m31-3-3 3"/><path d="M16 17q0-4 5-6" fill="none" stroke="white" stroke-width="4"/>',
  "🌙": '<path d="M32 5C10 12 24 39 43 29A20 20 0 1 1 32 5Z" fill="#ffca31"/><path d="m35 9 2 5 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffdf62" stroke-width="1.8"/>',
  "☀️": '<circle cx="24" cy="24" r="13" fill="#ffd236"/><path d="M24 2v5m22 17h-5M24 46v-5M2 24h5M8 8l4 4m28-4-4 4m4 28-4-4M8 40l4-4" stroke="#ff9217" stroke-width="4"/>',
  "🚂":
    '<path fill="#f54d3c" d="M25 31V8h15v23M22 8V5h21v3z"/><path fill="#91e6fb" d="M29 12h7v8h-7z"/><path fill="#415872" d="M10 21 8 10h10l-2 11z"/><rect fill="#2796ed" x="5" y="19" width="23" height="15" rx="6"/><path d="M3 31h41v6H3z" fill="#ffb91c"/>' +
    wheels +
    '<circle cx="25" cy="36" r="6" fill="#ffbf2a"/>',
  "🚒":
    '<path fill="#ff4b3f" d="M4 17h23v-5h11l6 10v14H4z"/><path fill="#97e9ff" d="M31 16h6l4 8H31z"/><path d="M5 27h17" stroke="white" stroke-width="4"/><path d="M31 12V8h5v4" fill="#39baff"/><path d="M4 9h21v7H4zM11 9v7m7-7v7" fill="white"/>' +
    wheels,
  "🚍": '<rect x="6" y="31" width="8" height="12" rx="3" fill="#344964"/><rect x="34" y="31" width="8" height="12" rx="3" fill="#344964"/><rect x="4" y="5" width="40" height="33" rx="8" fill="#ffbe1b"/><rect x="9" y="11" width="30" height="13" rx="3" fill="#9ae4ff"/><path d="M16 8h16" stroke="#ffe78c"/><path d="M11 31h1m24 0h1" stroke="white" stroke-width="5"/><path d="M20 30q4 5 8 0" fill="none"/>',
  home: '<path fill="#ffbf47" d="M8 20h32v22H8z"/><path fill="#10ab9e" d="M3 20 24 4l21 16-4 6-17-13L7 26z"/><path fill="#fa5244" d="M18 42V30a6 6 0 0 1 12 0v12z"/><circle cx="26" cy="35" r="1.5" fill="white" stroke="none"/>',
  market:
    '<path fill="#ffd574" d="M6 18h36v25H6z"/><path fill="#25aea2" d="M7 35h34v8H7z"/><path fill="white" d="M8 6h32l5 12q0 9-8 4-5 5-9 0-4 5-9 0-5 5-9 0-7 5-7-4z"/><path fill="#fa503b" stroke="none" d="M9 7h5l-3 14q-7 4-7-3zM21 7h6l1 14q-4 5-8 0zM34 7h5l5 11q0 6-7 3z"/><path d="M24 30q-11-5-7 6t7 5q6 4 8-5t-8-6" fill="#f43c2e"/><path d="M23 29q0-6 7-6-1 6-7 6" fill="#72c946"/>',
  "🛒": '<path d="M3 9h7l6 25h23" fill="none" stroke-width="4"/><path fill="#13b9ad" d="M12 14h32l-4 15H16z"/><path d="M22 18v7m6-7v7m6-7v7" stroke="#fff7cd"/><circle cx="20" cy="40" r="3" fill="#314962"/><circle cx="36" cy="40" r="3" fill="#314962"/><path d="M3 9h5" stroke-width="5" stroke="#f64a3a"/>',
  "🧑‍🍳": '<path fill="#ffba84" d="M9 20h30v10a15 14 0 0 1-30 0z"/><path fill="white" d="M9 23v-4C-4 14 6 1 15 8c3-9 16-9 18 0 12-6 18 10 6 11v4z"/><path d="M10 22h28" stroke="#f34639" stroke-width="5"/><path d="M17 30v1m14-1v1" stroke-width="4"/><path d="M20 35q4 5 8 0" fill="none"/>',
};
export function icon(el, id) {
  const art = pictures[id];
  if (!art) return standardIcon(el, id);
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#263e55" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' +
    art +
    "</svg>";
}
