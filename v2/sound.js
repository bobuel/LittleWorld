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
        .then((r) => r.arrayBuffer())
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
  source.start();
}
export function greet(id, index) {
  // Keep the police greeting about road safety.
  return say("../audio/" + id + (id === "police" ? 1 : index % 2) + ".mp3");
}
export function mealName(name, preload = false) {
  const path = "./dishes/" + name.toLowerCase().replace("&", "and").replaceAll(" ", "-") + ".mp3";
  return preload ? clip(path) : say(path);
}

function sounds(channel) {
  const connect = start(channel);
  if (!connect) return;
  const now = context.currentTime;
  return (delay, duration, pitch, end, level, type = "sine") => {
    const source = context.createOscillator(),
      env = context.createGain();
    env.connect(connect(source, env));
    const at = now + delay;
    source.type = type;
    source.frequency.setValueAtTime(pitch, at);
    source.frequency.exponentialRampToValueAtTime(end, at + duration);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + Math.min(0.025, duration * 0.2));
    if (channel === "toy") env.gain.linearRampToValueAtTime(level * 0.66, at + duration * 0.58);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.start(at);
    source.stop(at + duration + 0.01);
  };
}
export function notes(freqs, len = 0.13, wave = "sine") {
  const play = sounds("tap");
  if (play) freqs.forEach((f, i) => play(i * len, len * 1.95, f, f, 0.083, wave));
}
export function effect(name) {
  const play = sounds("toy");
  if (!play) return;
  if (name === "whistle") {
    for (const [start, len] of [
      [0, 0.31],
      [0.32, 0.64],
    ]) {
      play(start, len, 530, 690, 0.098, "triangle");
      play(start, len, 800, 1035, 0.047);
    }
  } else if (name === "horn") {
    for (const t of [0, 0.18]) {
      play(t, 0.26, 376, 363, 0.083, "triangle");
      play(t, 0.26, 475, 458, 0.061, "triangle");
    }
  } else if (name === "siren") {
    for (const t of [0, 0.42]) {
      play(t, 0.36, 520, 985, 0.1, "triangle");
      play(t + 0.2, 0.39, 955, 480, 0.095, "triangle");
    }
  } else if (name === "heartbeat") {
    for (const t of [0, 0.56, 1.12]) {
      play(t, 0.145, 184, 87, 0.14, "triangle");
      play(t + 0.16, 0.13, 221, 119, 0.098, "triangle");
    }
  } else if (name === "meow") {
    play(0, 0.34, 580, 994, 0.085, "triangle");
    play(0.104, 0.49, 829, 404, 0.102, "triangle");
  } else if (name === "sip") {
    play(0, 0.19, 360, 970, 0.075);
    play(0.09, 0.16, 510, 1050, 0.051);
  } else if (name === "bite") {
    play(0, 0.15, 310, 119, 0.101, "triangle");
    play(0.073, 0.13, 485, 184, 0.084, "triangle");
  } else if (name === "dig") {
    play(0, 0.49, 99, 216, 0.092, "triangle");
    for (let i = 0; i < 5; i++) play(0.43 + i * 0.061, 0.127, 174 + i * 32, 80, 0.074, "triangle");
  } else if (name === "lift") {
    play(0, 0.68, 142, 360, 0.059, "triangle");
    play(0.1, 0.47, 268, 616, 0.028);
  } else if (name === "lower") {
    play(0, 0.57, 340, 128, 0.06, "triangle");
    play(0.057, 0.45, 572, 229, 0.028);
  } else if (name === "clunk") {
    play(0, 0.25, 245, 76, 0.107, "triangle");
    play(0.095, 0.15, 325, 183, 0.069, "triangle");
  } else if (name === "blend") {
    for (let i = 0; i < 4; i++) play(0.36 * i, 0.72, 135, 284, 0.081, "triangle");
  } else if (name === "stir") {
    for (let i = 0; i < 6; i++) play(i * 0.245, 0.23, 245 + i * 29, 530 + i * 54, 0.048);
  } else if (name === "oven") {
    play(0, 0.34, 227, 107, 0.11, "triangle");
    play(1.52, 0.65, 970, 970, 0.068);
    play(1.52, 0.38, 1455, 1455, 0.028);
  }
}
