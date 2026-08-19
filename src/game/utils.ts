export const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const sample = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n);

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const fmtTime = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, '0')}`;
};

export const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100));
