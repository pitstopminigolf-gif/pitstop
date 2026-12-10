// Sonidos sintetizados con WebAudio: no hay archivos de audio que cargar.
let ctx: AudioContext | null = null;
let muted = false;

export const setMuted = (m: boolean) => {
  muted = m;
};

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0) {
  const c = ac();
  if (!c || muted) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, freq: number) {
  const c = ac();
  if (!c || muted) return;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sfx = {
  unlock: () => ac(),
  putt: (power: number) => {
    tone(900, 0.05, "square", 0.05 + power * 0.08, 400);
    noise(0.05, 0.25, 2500);
  },
  wall: (hit: number) => tone(180 + hit * 10, 0.08, "triangle", Math.min(0.25, hit * 0.03), 90),
  bumper: () => tone(320, 0.12, "sawtooth", 0.08, 640),
  boost: () => tone(220, 0.25, "sawtooth", 0.05, 880),
  splash: () => noise(0.5, 0.6, 700),
  sink: () => {
    tone(520, 0.08, "sine", 0.2, 300);
    tone(260, 0.18, "sine", 0.2, 180, 0.09);
  },
  cheer: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "square", 0.05, undefined, i * 0.09)),
};
