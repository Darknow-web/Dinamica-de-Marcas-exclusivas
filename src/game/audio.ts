/**
 * Sonidos sintetizados con Web Audio API: no requieren archivos externos,
 * cargan al instante y funcionan offline. Cada interacción tiene su sonido.
 */
let ctx: AudioContext | null = null;
let muted = false;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;

const ac = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

export const unlockAudio = () => { ac(); };
export const isMuted = () => muted;
export const setMuted = (m: boolean) => {
  muted = m;
  if (musicGain && ctx) musicGain.gain.setTargetAtTime(m ? 0 : 0.05, ctx.currentTime, 0.1);
  try { localStorage.setItem('sp_muted', m ? '1' : '0'); } catch { /* noop */ }
};
try { muted = localStorage.getItem('sp_muted') === '1'; } catch { /* noop */ }

type Wave = OscillatorType;
const tone = (freq: number, dur: number, type: Wave = 'sine', vol = 0.18, delay = 0, glide?: number) => {
  const a = ac();
  if (!a || muted) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, glide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.03);
};

const noise = (dur: number, vol = 0.12, hp = 800) => {
  const a = ac();
  if (!a || muted) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = hp;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
};

export const sfx = {
  tap:      () => tone(520, 0.06, 'triangle', 0.10),
  select:   () => tone(680, 0.08, 'triangle', 0.12),
  correct:  () => { tone(660, 0.10, 'sine', 0.16); tone(880, 0.14, 'sine', 0.14, 0.08); tone(1320, 0.16, 'sine', 0.10, 0.16); },
  wrong:    () => { tone(180, 0.20, 'sawtooth', 0.12, 0, 90); noise(0.12, 0.05, 300); },
  combo:    (n: number) => { const base = 620 + Math.min(n, 8) * 70; tone(base, 0.09, 'square', 0.10); tone(base * 1.5, 0.12, 'square', 0.08, 0.06); },
  levelUp:  () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.15, i * 0.09)); },
  win:      () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 'sine', 0.16, i * 0.11)); noise(0.5, 0.05, 1500); },
  lose:     () => { [440, 370, 294, 220].forEach((f, i) => tone(f, 0.24, 'triangle', 0.13, i * 0.13)); },
  tick:     () => tone(1200, 0.03, 'square', 0.05),
  whoosh:   () => noise(0.22, 0.07, 500),
  coin:     () => { tone(988, 0.06, 'square', 0.10); tone(1319, 0.14, 'square', 0.09, 0.05); },
  badge:    () => { [784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.22, 'sine', 0.14, i * 0.08)); },
  bark:     () => { tone(300, 0.09, 'sawtooth', 0.10, 0, 160); tone(260, 0.07, 'sawtooth', 0.08, 0.11, 150); },
};

/** Loop ambiental muy suave (arpegio) para el menú principal. */
export const startMusic = () => {
  const a = ac();
  if (!a || musicTimer) return;
  musicGain = a.createGain();
  musicGain.gain.value = muted ? 0 : 0.05;
  musicGain.connect(a.destination);
  const scale = [261.6, 329.6, 392, 523.2, 392, 329.6];
  let i = 0;
  const step = () => {
    const g = musicGain;
    const aa = ac();
    if (!g || !aa) return;
    const osc = aa.createOscillator();
    const eg = aa.createGain();
    osc.type = 'triangle';
    osc.frequency.value = scale[i % scale.length] / 2;
    eg.gain.setValueAtTime(0.0001, aa.currentTime);
    eg.gain.exponentialRampToValueAtTime(0.6, aa.currentTime + 0.05);
    eg.gain.exponentialRampToValueAtTime(0.0001, aa.currentTime + 1.4);
    osc.connect(eg).connect(g);
    osc.start();
    osc.stop(aa.currentTime + 1.5);
    i++;
  };
  step();
  musicTimer = window.setInterval(step, 1500);
};

export const stopMusic = () => {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  musicGain?.disconnect();
  musicGain = null;
};

/** Vibración háptica (si el dispositivo la soporta). */
export const haptic = (pattern: number | number[] = 12) => {
  try { navigator.vibrate?.(pattern); } catch { /* noop */ }
};
