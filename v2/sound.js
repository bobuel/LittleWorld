// One voice, one toy effect and one short tap cue at a time across all v2 scenes.
const setting = "littleWorld.v2.muted";
let context,
  muted = false,
  request = 0;
try {
  muted = localStorage.getItem(setting) === "yes";
} catch {}
export const isMuted = () => muted;
const clips = new Map(),
  playing = new Map();

export function unlock() {
  if (muted || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
  } catch {
    return;
  }
  if (!warmed) warm(scene);
  if (context.state !== "running") context.resume().catch(() => {});
}
function stop(channel) {
  const current = playing.get(channel);
  if (!current) return;
  playing.delete(channel);
  const now = context.currentTime;
  current.bus.gain.setTargetAtTime(0, now, 0.005);
  for (const source of current.sources) source.stop(now + 0.025);
}
function start(channel) {
  if (!context || muted || document.hidden) return;
  stop(channel);
  const bus = context.createGain();
  bus.connect(context.destination);
  const sources = new Set();
  playing.set(channel, { bus, sources });
  return (source, envelope = bus) => {
    source.connect(envelope);
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      if (!sources.size) {
        bus.disconnect();
        if (playing.get(channel)?.bus === bus) playing.delete(channel);
      }
    };
    return bus;
  };
}
export function quiet() {
  request++;
  pending.clear();
  for (const channel of playing.keys()) stop(channel);
}
export function mute() {
  muted = !muted;
  if (muted) quiet();
  else unlock();
  try {
    localStorage.setItem(setting, muted ? "yes" : "no");
  } catch {}
  return muted;
}

function clip(path) {
  if (!context || muted || document.hidden) return;
  if (!clips.has(path)) {
    clips.set(
      path,
      fetch(new URL(path, import.meta.url))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((data) => context.decodeAudioData(data))
        .catch(() => {
          clips.delete(path);
          return null;
        }),
    );
  }
  return clips.get(path);
}
async function say(path) {
  const id = ++request;
  const time = performance.now();
  const buffer = await clip(path);
  // Never announce an old choice after a slow fetch, scene change or mute.
  if (!buffer || id !== request || performance.now() - time > 1200) return;
  const connect = start("voice");
  if (!connect) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  const bus = connect(source);
  // Leave headroom for MP3 intersample peaks and concurrent toy effects.
  bus.gain.value = 0.59;
  // The second ambulance greeting starts with an awkward spoken siren.
  source.start(0, path.endsWith("ambulance1.mp3") ? 0.624 : 0);
}
export function greet(id, index) {
  // Keep the police greeting about road safety.
  return say("../audio/" + id + (id === "police" ? 1 : index % 2) + ".mp3");
}
export function mealName(name, preload = false) {
  const path = "./dishes/" + name.toLowerCase().replace("&", "and").replaceAll(" ", "-") + ".mp3";
  return preload ? clip(path) : say(path);
}

const bank = {
  world: "ducks boat whistle steps",
  weather: "rain splash snow birds crickets",
  emergency: "siren horn steps door heartbeat plaster cool teddy giggle",
  construction: "truck clunk dig lift lower meow",
  cars: "whistle horn truck door clunk spray siren ducks switch",
  fire: "meow bell door siren spray",
  shop: "blend stir oven bite sip meow",
  home: "clunk switch meow whistle",
};
const pending = new Map();
let scene = "world",
  warmed = false;
const pathFor = (name) => "../audio/fx/" + name + ".mp3";
export function warm(name) {
  scene = name;
  warmed = !!context && !muted && !document.hidden;
  if (!warmed) return;
  for (const id of ("tap ding " + bank[name]).split(" ")) clip(pathFor(id));
  if (name === "emergency") for (const i of [0, 1]) clip("../audio/ambulance" + i + ".mp3");
}
export async function effect(name) {
  if (!context || muted || document.hidden) return;
  const channel = name === "tap" || name === "ding" ? "tap" : "toy";
  const token = {};
  pending.set(channel, token);
  const began = performance.now();
  const buffer = await clip(pathFor(name));
  if (!buffer || pending.get(channel) !== token || performance.now() - began > 650) return;
  const connect = start(channel);
  if (!connect) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  const bus = connect(source);
  bus.gain.value = channel === "tap" ? 0.46 : 0.82;
  source.start();
}
