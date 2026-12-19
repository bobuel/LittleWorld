const icons = {
  home: '<path fill="#ffcb57" d="M9 20h30v21H9z"/><path fill="#ed5042" d="M3 21 24 4l21 17-5 5-16-13L8 26z"/><path fill="#40b4cf" d="M19 41V28a5 5 0 0 1 10 0v13z"/>',
  map: '<path fill="#86de65" d="M3 11 16 6l15 5 13-5v31l-13 5-15-5-13 5z"/><path fill="#75d9fa" d="M4 20Q17 32 19 25T44 17v9Q33 21 26 32T4 29"/><path d="M16 7v29m15-24v29" opacity=".5" fill="none"/><path fill="#ff5647" d="M26 31S15 20 15 14a11 11 0 1 1 22 0q0 6-11 17"/><circle cx="26" cy="14" r="4" fill="white"/>',
  sound:
    '<path fill="#41bfee" d="M5 17h8L24 7v34L13 31H5z"/><path d="M31 16q7 8 0 16m6-23q14 15 0 30" fill="none" stroke-width="4"/>',
  mute: '<path fill="#95b2c4" d="M5 17h8L24 7v34L13 31H5z"/><path stroke="#ed5042" stroke-width="5" d="m31 18 12 12m-12 0 12-12"/>',
  exit: '<rect x="5" y="5" width="23" height="38" rx="3" fill="#6594b4"/><path fill="#eaa451" d="M5 5 19 9v30L5 43z"/><path fill="#ff654a" d="M23 20h9v-8l13 12-13 12v-8h-9z"/>',
  board: '<path fill="#35ce89" d="M18 4h12v19h11L24 42 7 23h11z"/>',
  horn: '<path fill="#ffbd19" d="M11 19q12 0 22-12v34Q22 29 11 29z"/><circle fill="#fa5647" cx="9" cy="24" r="7"/><path d="m38 16 5-4m-4 12h6m-7 8 5 4"/>',
  wash: '<path fill="#44c7f9" d="M23 3Q8 23 8 30a15 14 0 1 0 30 0Q38 23 23 3Z"/><path stroke="white" fill="none" stroke-width="4" d="M15 29q-1 6 5 8"/><circle cx="38" cy="12" r="6" fill="#9fefff"/>',
  stop: '<path d="M24 27v17m-7 0h14" stroke-width="4"/><rect x="6" y="4" rx="8" width="36" height="30" fill="#ffce34"/><rect x="12" y="10" width="24" height="12" rx="3" fill="#acf1fd"/><path d="M14 28h1m18 0h1" stroke-width="5"/>',
  truck:
    '<path fill="#e49243" d="M5 13 24 4l19 9v23l-19 8-19-8Z"/><path fill="#ffc973" d="M5 13 24 4l19 9-19 9z"/><path d="M24 23v20m-9-34 19 9v10" fill="none"/>',
  park: '<path fill="#d89049" d="M21 23h6v20h-6z"/><path fill="#62d549" d="M14 33C0 33 1 14 12 14c0-16 24-16 24 0 11 0 12 19-2 19Z"/>',
  police:
    '<path fill="#ff493b" d="m10 35 3-17a11 11 0 0 1 22 0l3 17z"/><path fill="#90b5d4" d="M6 34h36v8H6z"/><path d="M6 7l4 4M2 21l5 1M42 7l-4 4m8 10-5 1"/>',
  ambulance: '<path fill="#ff5347" d="M17 4h14v13h13v14H31v13H17V31H4V17h13z"/>',
  firetruck:
    '<path fill="#38bff3" d="M5 16Q30-8 41 28 25 5 5 24z"/><path fill="#ed5241" d="M4 17h12v25H4z"/><circle fill="#42befb" cx="39" cy="36" r="5"/>',
  close: '<path stroke-width="7" d="m12 12 24 24m-24 0 24-24"/>',
};
export function icon(el, id) {
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#263e55" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">' +
    (icons[id] ||
      '<text x="24" y="36" font-size="35" text-anchor="middle" stroke="none">' + id + "</text>") +
    "</svg>";
}
