import { defaults } from "./data";
let ctx: AudioContext,
  p = defaults,
  beat = 0,
  amb: GainNode,
  power = -1,
  quiet = false;
export function configure(
  pref: typeof defaults,
  effect: number,
  mute: boolean,
) {
  p = pref;
  power = effect;
  quiet = mute;
  if (amb)
    amb.gain.setTargetAtTime(
      !quiet && p.sound && p.track !== 4 && p.track !== 3
        ? p.nature * 0.001
        : 0,
      ctx.currentTime,
      0.2,
    );
}
function note(
  hz: number,
  vol: number,
  d: number,
  delay = 0,
  type: OscillatorType = "sine",
) {
  if (!ctx || !vol) return;
  const t = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.value = hz;
  o.connect(g).connect(ctx.destination);
  g.gain.setValueAtTime(0.00001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.00001, t + d);
  o.start(t);
  o.stop(t + d + 0.02);
}
export function chime(n = 1) {
  if (p.sound && p.track !== 4 && !quiet)
    for (let i = 0; i < n; i++) {
      note(
        [784, 988, 1175, 1568, 1976, 2349][i % 6],
        p.fx * 0.00065,
        1.2,
        i * 0.118,
      );
      note(1573 + i * 331, p.fx * 0.00021, 0.5, i * 0.12);
    }
}
export function purr() {
  if (!ctx || !p.sound || p.track === 4) return;
  for (let i = 0; i < 30; i++)
    note(
      55 + 7 * Math.sin(i * 0.2),
      p.fx * 0.0007,
      0.095,
      i * 0.047,
      "triangle",
    );
}
export function hoot() {
  if (!ctx || !p.sound || p.track === 4) return;
  [0, 0.32, 0.72].forEach((d, i) =>
    note(392 - i * 18, p.fx * 0.0007, 0.28, d, "sine"),
  );
}
export function might() {
  if (!ctx || !p.sound || p.track === 4) return;
  [82, 123, 164].forEach((v, i) =>
    note(v, p.fx * 0.0011, 0.6, i * 0.13, "triangle"),
  );
}
export function flourish() {
  if (!ctx || !p.music || p.track >= 3) return;
  [523, 659, 784, 988, 1047, 988, 880, 784, 659, 587, 523].forEach((v, i) =>
    note(v, p.volume * 0.0007, 1.6, 0.23 * i),
  );
}
function crackle() {
  const t = ctx.currentTime,
    buf = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * 0.12),
      ctx.sampleRate,
    ),
    a = buf.getChannelData(0);
  for (let i = 0; i < a.length; i++)
    a[i] = (Math.random() * 2 - 1) * Math.exp((-i / a.length) * 9);
  const source = ctx.createBufferSource(),
    g = ctx.createGain(),
    f = ctx.createBiquadFilter();
  source.buffer = buf;
  g.gain.value = p.nature * 0.001;
  f.frequency.value = 800 + Math.random() * 2700;
  source.connect(f).connect(g).connect(ctx.destination);
  source.start(t);
}
function tick() {
  const k = beat++ % 32,
    track = power === 4 ? 2 : power === 3 ? 1 : p.track;
  if (!quiet && p.track !== 4) {
    if (p.sound && p.fire && Math.random() < 0.45) crackle();
    if (p.music && p.track < 3) {
      const root = [261.63, 220, 174.61, 196][Math.floor(k / 8)],
        v = p.volume * 0.00062;
      const f =
        root *
        [1, 1.5, 2, 2.5, 3, 2.5, 2, 1.5][(k + (track === 2 ? 1 : 0)) % 8];
      if (k % 4 === 0) note(root / 2, v * 1.5, 3);
      if (k % 2 === 0 || track === 2 || power === 3) {
        note(
          f,
          v,
          track === 2 ? 1.15 : 2.4,
          0,
          track === 2 ? "triangle" : "sine",
        );
        note(f * 2, v * 0.23, 0.77);
        note(f, v * 0.3, 1.2, 0.26);
      }
      if (track === 0 && k % 4 === 0) note(65, v, 0.24);
    }
  }
  setTimeout(tick, power === 3 ? 180 : track === 2 ? 390 : 335);
}
export function start() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  if (!window.AudioContext) return;
  ctx = new AudioContext();
  amb = ctx.createGain();
  amb.gain.value = 0;
  const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
    a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  let s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter();
  f.frequency.value = 490;
  s.buffer = b;
  s.loop = true;
  s.connect(f).connect(amb).connect(ctx.destination);
  s.start();
  configure(p, power, quiet);
  tick();
}
