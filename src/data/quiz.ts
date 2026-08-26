import { BRANDS, SPECIES_LABEL } from './brands';
import type { Brand } from './brands';
import { TIERS, TIER_LIST } from './tiers';
import { SLOTS } from './positioning';

export type Level = 'facil' | 'medio' | 'dificil';

export interface LevelInfo {
  id: Level; label: string; seconds: number; mult: number; emoji: string; color: string; desc: string;
}

export const LEVELS: Record<Level, LevelInfo> = {
  facil:   { id: 'facil',   label: 'Fácil',      seconds: 20, mult: 1, emoji: '🟢', color: '#0C7539', desc: 'Reconoce la marca, su especie y su nivel.' },
  medio:   { id: 'medio',   label: 'Intermedio', seconds: 15, mult: 2, emoji: '🟡', color: '#A67C00', desc: 'Presentaciones exactas e ingredientes con su beneficio.' },
  dificil: { id: 'dificil', label: 'Difícil',    seconds: 10, mult: 3, emoji: '🔴', color: '#C4241A', desc: 'Posicionamiento, competencia y diferencias perro/gato.' },
};

export const LEVEL_ORDER: Level[] = ['facil', 'medio', 'dificil'];

export interface Question {
  id: string;
  level: Level;
  prompt: string;
  /** Imagen de producto, si la pregunta se apoya en una foto */
  image?: string;
  /** Marca de contexto, para mostrar su cabecera */
  brandId?: string;
  options: string[];
  answer: string;
  why: string;
}

/* ── Barajado con semilla, para que la sala reparta siempre igual ── */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const shuffleSeeded = <T,>(arr: T[], rand: () => number): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const uniq = (a: string[]) => Array.from(new Set(a));
const others = (b: Brand, n: number, rand: () => number) =>
  shuffleSeeded(BRANDS.filter((x) => x.id !== b.id), rand).slice(0, n);

/**
 * Arma las 4 alternativas. La correcta siempre entra: antes se armaba la lista
 * y recién después se recortaba a 4, y a veces la buena se quedaba fuera.
 */
const opciones = (answer: string, wrong: string[], rand: () => number) =>
  shuffleSeeded([answer, ...uniq(wrong.filter((w) => w !== answer)).slice(0, 3)], rand);

/* ══════════════════ FÁCIL ══════════════════ */
function poolFacil(rand: () => number): Question[] {
  const qs: Question[] = [];
  const allFeatures = BRANDS.flatMap((x) => x.pairs.map((p) => p.feature));

  BRANDS.forEach((b) => {
    const wrong = others(b, 3, rand).map((x) => `${x.name} · ${SPECIES_LABEL[x.species]}`);
    const ans = `${b.name} · ${SPECIES_LABEL[b.species]}`;
    qs.push({
      id: `f-foto-${b.id}`, level: 'facil',
      prompt: '¿De qué marca son estas presentaciones?', image: b.product,
      options: shuffleSeeded(uniq([ans, ...wrong]), rand), answer: ans,
      why: `${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()} — nivel ${TIERS[b.tier].label}.`,
    });
    qs.push({
      id: `f-nivel-${b.id}`, level: 'facil',
      prompt: `¿En qué nivel de la pirámide está ${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()}?`, brandId: b.id,
      options: shuffleSeeded(TIER_LIST.map((t) => t.label), rand), answer: TIERS[b.tier].label,
      why: `${TIERS[b.tier].label}: ${TIERS[b.tier].desc}`,
    });
    // ingrediente que sí lleva: enunciado distinto para cada ficha
    const mine = b.pairs.map((p) => p.feature);
    const ajenos = shuffleSeeded(uniq(allFeatures.filter((f) => !mine.includes(f))), rand).slice(0, 3);
    if (ajenos.length === 3) {
      const bueno = shuffleSeeded(mine, rand)[0];
      qs.push({
        id: `f-ingr-${b.id}`, level: 'facil',
        prompt: `¿Cuál de estos ingredientes SÍ lleva ${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()}?`,
        brandId: b.id,
        options: opciones(bueno, ajenos, rand), answer: bueno,
        why: `${b.name} ${SPECIES_LABEL[b.species].toLowerCase()} lleva: ${mine.join(', ')}.`,
      });
    }
  });

  return qs;
}

/* ══════════════════ INTERMEDIO ══════════════════ */
function poolMedio(rand: () => number): Question[] {
  const qs: Question[] = [];
  const allBenefits = BRANDS.flatMap((x) => x.pairs.map((p) => p.benefit));

  BRANDS.forEach((b) => {
    // presentaciones exactas
    const ans = b.presentations.join(' · ');
    const wrong = others(b, 6, rand).map((x) => x.presentations.join(' · '));
    qs.push({
      id: `m-pres-${b.id}`, level: 'medio',
      prompt: `¿Cuáles son las presentaciones de ${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()}?`, brandId: b.id,
      options: opciones(ans, wrong, rand), answer: ans,
      why: `${b.name} ${SPECIES_LABEL[b.species].toLowerCase()}: ${ans}.`,
    });

    // ingrediente → beneficio, uno por dupla
    b.pairs.forEach((p, k) => {
      const wrongB = shuffleSeeded(uniq(allBenefits.filter((x) => x !== p.benefit)), rand);
      qs.push({
        id: `m-ben-${b.id}-${k}`, level: 'medio',
        prompt: `En ${b.name}, ¿cuál es el beneficio de "${p.feature}"?`, brandId: b.id,
        options: opciones(p.benefit, wrongB, rand), answer: p.benefit,
        why: `${p.feature} → ${p.benefit}.`,
      });
    });
  });

  // marcas hermanas: cuál es la de gato
  ['salvaje', 'xtreme', 'zilla'].forEach((fam) => {
    const pair = BRANDS.filter((b) => b.family === fam);
    const gato = pair.find((b) => b.species === 'gato');
    if (!gato || pair.length < 2) return;
    qs.push({
      id: `m-fam-${fam}`, level: 'medio',
      prompt: `De la familia ${fam.toUpperCase()}, ¿cuál es la versión para gato?`,
      options: opciones(gato.name, [
        ...pair.filter((b) => b.species === 'perro').map((b) => b.name),
        ...shuffleSeeded(BRANDS.filter((b) => b.family !== fam), rand).map((b) => b.name),
      ], rand), answer: gato.name,
      why: `${gato.name} es la de gato; ${pair.find((b) => b.species === 'perro')!.name} es la de perro.`,
    });
  });

  return qs;
}

/* ══════════════════ DIFÍCIL ══════════════════ */
function poolDificil(rand: () => number): Question[] {
  const qs: Question[] = [];
  const allFeatures = BRANDS.flatMap((x) => x.pairs.map((p) => p.feature));

  BRANDS.forEach((b) => {
    // ingrediente que NO lleva
    const mine = b.pairs.map((p) => p.feature);
    const foreign = shuffleSeeded(allFeatures.filter((f) => !mine.includes(f)), rand)[0];
    if (foreign) {
      qs.push({
        id: `d-no-${b.id}`, level: 'dificil',
        prompt: `¿Cuál de estos ingredientes NO lleva ${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()}?`, brandId: b.id,
        options: opciones(foreign, shuffleSeeded(mine, rand), rand), answer: foreign,
        why: `${b.name} ${SPECIES_LABEL[b.species].toLowerCase()} lleva: ${mine.join(', ')}.`,
      });
    }

    // casilla de posicionamiento
    const slot = SLOTS.find((s) => s.id === b.slots[0]);
    if (slot) {
      const wrong = shuffleSeeded(SLOTS.filter((s) => s.id !== slot.id), rand).slice(0, 3).map((s) => s.label);
      qs.push({
        id: `d-slot-${b.id}`, level: 'dificil',
        prompt: `En la matriz de posicionamiento, ¿en qué casilla está ${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()}?`, brandId: b.id,
        options: shuffleSeeded(uniq([slot.label, ...wrong]), rand), answer: slot.label,
        why: `${b.name} compite en la casilla ${slot.label} (bloque ${slot.group}).`,
      });
    }
  });

  // contra qué marca de proveedor competimos
  SLOTS.forEach((slot) => {
    (['perro', 'gato'] as const).forEach((sp) => {
      const fam = (slot.ours[sp] ?? [])[0];
      const rivals = slot.rivals[sp] ?? [];
      if (!fam || !rivals.length) return;
      const ours = BRANDS.find((b) => b.family === fam && b.species === sp);
      if (!ours) return;
      const rival = shuffleSeeded(rivals, rand)[0];
      const otras = SLOTS.filter((s) => s.id !== slot.id).flatMap((s) => s.rivals[sp] ?? []);
      const wrong = shuffleSeeded(otras.filter((r) => !rivals.includes(r)), rand).slice(0, 3);
      if (wrong.length < 3) return;
      qs.push({
        id: `d-riv-${slot.id}-${sp}`, level: 'dificil',
        prompt: `${ours.name} está en la casilla ${slot.label}. ¿Contra cuál de estas marcas compite ahí?`,
        options: opciones(rival, wrong, rand), answer: rival,
        why: `En ${slot.label} competimos con ${rivals.join(', ')}.`,
      });
    });
  });

  // diferencia entre la versión perro y la de gato
  Array.from(new Set(BRANDS.map((b) => b.family))).forEach((fam) => {
    const gato = BRANDS.find((b) => b.family === fam && b.species === 'gato');
    const perro = BRANDS.find((b) => b.family === fam && b.species === 'perro');
    if (!gato || !perro) return;
    const soloGato = gato.pairs.map((p) => p.feature).filter((f) => !perro.pairs.some((q) => q.feature === f));
    const compartidos = perro.pairs.map((p) => p.feature).filter((f) => gato.pairs.some((q) => q.feature === f));
    if (!soloGato.length || compartidos.length < 3) return;
    qs.push({
      id: `d-dif-gato-${fam}`, level: 'dificil',
      prompt: `¿Qué ingrediente tiene ${gato.name} para gato que NO tiene su versión para perro?`,
      options: opciones(soloGato[0], compartidos, rand), answer: soloGato[0],
      why: `${soloGato[0]} es exclusivo de la fórmula de gato de ${gato.name}.`,
    });
    const soloPerro = perro.pairs.map((p) => p.feature).filter((f) => !gato.pairs.some((q) => q.feature === f));
    if (soloPerro.length) {
      qs.push({
        id: `d-dif-perro-${fam}`, level: 'dificil',
        prompt: `¿Qué ingrediente tiene ${perro.name} para perro que NO tiene su versión para gato?`,
        options: opciones(soloPerro[0], compartidos, rand), answer: soloPerro[0],
        why: `${soloPerro[0]} es exclusivo de la fórmula de perro de ${perro.name}.`,
      });
    }
  });

  return qs;
}

/** Cuántas preguntas de cada nivel recibe cada grupo */
export const PER_LEVEL = 5;

/**
 * Reparte preguntas entre los grupos **sin que ninguna se repita**.
 * La semilla sale del código de sala, así que el reparto es estable.
 */
export function buildQuizSets(nGroups: number, seed: string): Record<string, Question[]> {
  const rand = rng(hash(seed));
  const pools: Record<Level, Question[]> = {
    facil: shuffleSeeded(poolFacil(rand), rand),
    medio: shuffleSeeded(poolMedio(rand), rand),
    dificil: shuffleSeeded(poolDificil(rand), rand),
  };

  const out: Record<string, Question[]> = {};
  for (let g = 0; g < nGroups; g++) {
    const set: Question[] = [];
    // el orden importa: primero las fáciles, al final las difíciles
    LEVEL_ORDER.forEach((lvl) => {
      const pool = pools[lvl];
      const start = g * PER_LEVEL;
      const slice = pool.slice(start, start + PER_LEVEL);
      // si el pool no alcanzara, se rellena desde el inicio sin duplicar dentro del grupo
      while (slice.length < PER_LEVEL && pool.length) {
        const extra = pool[(start + slice.length) % pool.length];
        if (!slice.some((q) => q.id === extra.id)) slice.push(extra);
        else break;
      }
      set.push(...slice);
    });
    out[`t${g + 1}`] = set;
  }
  return out;
}

/** Todo el banco, para revisarlo de una (npm run quiz) */
export function allQuestions(): Question[] {
  const rand = rng(1);
  return [...poolFacil(rand), ...poolMedio(rand), ...poolDificil(rand)];
}

/** Tamaño de cada pool, para verificar que alcanza */
export function poolSizes() {
  const rand = rng(1);
  return {
    facil: poolFacil(rand).length,
    medio: poolMedio(rand).length,
    dificil: poolDificil(rand).length,
  };
}
