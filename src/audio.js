let context,
  gain,
  voice,
  muted = false;
const greetings = {};
export function unlock() {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    gain = context.createGain();
    gain.connect(context.destination);
    gain.gain.value = 0.14;
    for (const id of ["bus", "police", "firetruck", "ambulance", "train", "truck"]) {
      greetings[id] = [0, 1].map((i) =>
        fetch("./audio/" + id + i + ".mp3")
          .then((r) => r.arrayBuffer())
          .then((b) => context.decodeAudioData(b))
          .catch(() => null),
      );
    }
  }
  if (context.state === "suspended") context.resume().catch(() => {});
}
export function mute() {
  muted = !muted;
  if (gain) gain.gain.value = muted ? 0 : 0.14;
  if (muted) quiet();
  return muted;
}
let token = 0;
export function quiet() {
  token++;
  if (voice) {
    voice.stop();
    voice = null;
  }
}
export async function greet(id, index) {
  quiet();
  if (!context || muted) return;
  const request = token,
    buf = await greetings[id][index % 2];
  if (!buf || request !== token || muted) return;
  voice = context.createBufferSource();
  voice.buffer = buf;
  voice.connect(context.destination);
  voice.start();
}
export function notes(freqs, len = 0.13, wave = "sine") {
  if (!context || muted) return;
  freqs.forEach((f, i) => {
    const at = context.currentTime + i * len,
      osc = context.createOscillator(),
      env = context.createGain();
    osc.frequency.value = f;
    osc.type = wave;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(0.85, at + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, at + len * 1.8);
    osc.connect(env);
    env.connect(gain);
    osc.start(at);
    osc.stop(at + len * 2);
  });
}
