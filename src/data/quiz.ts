import { BRANDS, SPECIES_LABEL, bySpecies } from './brands';
import type { Brand, Species } from './brands';
import { TIERS, TIER_LIST } from './tiers';
import { SLOTS } from './positioning';
import { shuffle, sample } from '../game/utils';

export type Level = 'facil' | 'medio' | 'dificil';

export interface LevelInfo {
  id: Level; label: string; seconds: number; mult: number; emoji: string; color: string; desc: string;
}

export const LEVELS: Record<Level, LevelInfo> = {
  facil:   { id: 'facil',   label: 'Fácil',   seconds: 20, mult: 1, emoji: '🟢', color: '#2ED47A', desc: 'Reconoce la marca, su especie y su nivel.' },
  medio:   { id: 'medio',   label: 'Medio',   seconds: 15, mult: 2, emoji: '🟡', color: '#FFC107', desc: 'Presentaciones exactas e ingredientes con su beneficio.' },
  dificil: { id: 'dificil', label: 'Difícil', seconds: 10, mult: 3, emoji: '🔴', color: '#FF3131', desc: 'Posicionamiento, competencia y diferencias perro/gato.' },
};

export interface Question {
  id: string;
  prompt: string;
  /** Imagen de producto a mostrar, si aplica */
  image?: string;
  /** Marca de contexto (se muestra su cabecera) */
  brand?: Brand;
  options: string[];
  answer: string;
  /** Explicación que se muestra tras responder */
  why: string;
}

const otherBrands = (b: Brand, n: number) => sample(BRANDS.filter((x) => x.id !== b.id), n);
const uniq = (a: string[]) => Array.from(new Set(a));

/* ─────────────── FÁCIL ─────────────── */
function easy(): Question[] {
  const qs: Question[] = [];

  sample(BRANDS, 3).forEach((b) => {
    const wrong = otherBrands(b, 3).map((x) => `${x.name} · ${SPECIES_LABEL[x.species]}`);
    const ans = `${b.name} · ${SPECIES_LABEL[b.species]}`;
    qs.push({
      id: `f-photo-${b.id}`, prompt: '¿De qué marca son estas presentaciones?', image: b.product,
      options: shuffle(uniq([ans, ...wrong])), answer: ans,
      why: `${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()} — nivel ${TIERS[b.tier].label}.`,
    });
  });

  sample(BRANDS, 2).forEach((b) => {
    qs.push({
      id: `f-tier-${b.id}`, prompt: `¿En qué nivel de la pirámide está ${b.name}?`, brand: b,
      options: shuffle(TIER_LIST.map((t) => t.label)), answer: TIERS[b.tier].label,
      why: `${TIERS[b.tier].label}: ${TIERS[b.tier].desc}`,
    });
  });

  sample(BRANDS, 2).forEach((b) => {
    qs.push({
      id: `f-spec-${b.id}`, prompt: `${b.name} de esta ficha, ¿para qué mascota es?`, image: b.product,
      options: ['Perro', 'Gato'], answer: SPECIES_LABEL[b.species],
      why: `Esta ficha de ${b.name} es la de ${SPECIES_LABEL[b.species].toLowerCase()}. Siempre valida la especie antes de recomendar.`,
    });
  });

  return qs;
}

/* ─────────────── MEDIO ─────────────── */
function medium(): Question[] {
  const qs: Question[] = [];

  sample(BRANDS, 3).forEach((b) => {
    const ans = b.presentations.join(' · ');
    const wrong = otherBrands(b, 3).map((x) => x.presentations.join(' · ')).filter((w) => w !== ans);
    qs.push({
      id: `m-pres-${b.id}`, prompt: `¿Cuáles son las presentaciones de ${b.name} para ${SPECIES_LABEL[b.species].toLowerCase()}?`, brand: b,
      options: shuffle(uniq([ans, ...wrong])).slice(0, 4), answer: ans,
      why: `${b.name} ${SPECIES_LABEL[b.species].toLowerCase()}: ${ans}.`,
    });
  });

  sample(BRANDS, 3).forEach((b) => {
    const p = sample(b.pairs, 1)[0];
    const wrong = sample(
      BRANDS.flatMap((x) => x.pairs).filter((q) => q.benefit !== p.benefit),
      3
    ).map((q) => q.benefit);
    qs.push({
      id: `m-benef-${b.id}-${p.feature}`, prompt: `En ${b.name}, ¿cuál es el beneficio de "${p.feature}"?`, brand: b,
      options: shuffle(uniq([p.benefit, ...wrong])).slice(0, 4), answer: p.benefit,
      why: `${p.feature} → ${p.benefit}.`,
    });
  });

  // Marcas hermanas: ¿cuál es la de gato?
  const fams = sample(['salvaje', 'xtreme', 'zilla'], 2);
  fams.forEach((fam) => {
    const pair = BRANDS.filter((b) => b.family === fam);
    const gato = pair.find((b) => b.species === 'gato')!;
    qs.push({
      id: `m-fam-${fam}`, prompt: `De la familia ${fam.toUpperCase()}, ¿cuál es la versión para gato?`,
      options: shuffle(pair.map((b) => b.name)), answer: gato.name,
      why: `${gato.name} es la de gato; ${pair.find((b) => b.species === 'perro')!.name} es la de perro.`,
    });
  });

  return qs;
}

/* ─────────────── DIFÍCIL ─────────────── */
function hard(): Question[] {
  const qs: Question[] = [];

  // Ingrediente que NO lleva
  sample(BRANDS, 3).forEach((b) => {
    const mine = b.pairs.map((p) => p.feature);
    const foreign = sample(
      BRANDS.flatMap((x) => x.pairs.map((p) => p.feature)).filter((f) => !mine.includes(f)),
      1
    )[0];
    qs.push({
      id: `d-not-${b.id}`, prompt: `¿Cuál de estos ingredientes NO lleva ${b.name} ${SPECIES_LABEL[b.species].toLowerCase()}?`, brand: b,
      options: shuffle([foreign, ...sample(mine, 3)]), answer: foreign,
      why: `${b.name} ${SPECIES_LABEL[b.species].toLowerCase()} lleva: ${mine.join(', ')}.`,
    });
  });

  // Casilla de posicionamiento
  sample(BRANDS, 2).forEach((b) => {
    const slot = SLOTS.find((s) => s.id === b.slots[0])!;
    const wrong = sample(SLOTS.filter((s) => s.id !== slot.id), 3).map((s) => s.label);
    qs.push({
      id: `d-slot-${b.id}`, prompt: `En la matriz de posicionamiento, ¿en qué casilla está ${b.name}?`, brand: b,
      options: shuffle(uniq([slot.label, ...wrong])), answer: slot.label,
      why: `${b.name} compite en la casilla ${slot.label} (bloque ${slot.group}).`,
    });
  });

  // Contra qué marca de proveedor compite
  sample(SLOTS.filter((s) => s.ours.perro?.length || s.ours.gato?.length), 2).forEach((slot) => {
    const sp: Species = slot.ours.perro?.length ? 'perro' : 'gato';
    const rival = sample(slot.rivals[sp] ?? [], 1)[0];
    if (!rival) return;
    const others = SLOTS.filter((s) => s.id !== slot.id).flatMap((s) => s.rivals[sp] ?? []);
    const wrong = sample(others.filter((r) => !(slot.rivals[sp] ?? []).includes(r)), 3);
    const fam = (slot.ours[sp] ?? [])[0];
    const ours = BRANDS.find((b) => b.family === fam && b.species === sp)!;
    qs.push({
      id: `d-rival-${slot.id}-${sp}`,
      prompt: `${ours.name} está en la casilla ${slot.label}. ¿Contra cuál de estas marcas compite ahí?`,
      options: shuffle(uniq([rival, ...wrong])).slice(0, 4), answer: rival,
      why: `En ${slot.label} competimos con ${(slot.rivals[sp] ?? []).join(', ')}.`,
    });
  });

  // Diferencia perro vs gato de la misma familia
  ['nath', 'wild', 'core', 'pure'].slice(0, 3).forEach((fam) => {
    const gato = BRANDS.find((b) => b.family === fam && b.species === 'gato')!;
    const perro = BRANDS.find((b) => b.family === fam && b.species === 'perro')!;
    const onlyCat = gato.pairs.map((p) => p.feature).filter((f) => !perro.pairs.some((q) => q.feature === f));
    if (!onlyCat.length) return;
    const ans = onlyCat[0];
    const shared = perro.pairs.map((p) => p.feature).filter((f) => gato.pairs.some((q) => q.feature === f));
    qs.push({
      id: `d-diff-${fam}`,
      prompt: `¿Qué ingrediente tiene ${gato.name} para gato que NO tiene su versión para perro?`,
      options: shuffle(uniq([ans, ...sample(shared, 3)])).slice(0, 4), answer: ans,
      why: `${ans} es exclusivo de la fórmula de gato de ${gato.name}.`,
    });
  });

  return qs;
}

export function buildQuiz(level: Level): Question[] {
  const pool = level === 'facil' ? easy() : level === 'medio' ? medium() : hard();
  return shuffle(pool).slice(0, 8);
}

/** Preguntas para la ronda de velocidad: cortas y de respuesta única */
export function buildSpeedQuestions(n = 12): Question[] {
  const pool = shuffle([...easy(), ...medium(), ...hard()]);
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of pool) {
    if (seen.has(q.id) || q.options.length < 2) continue;
    seen.add(q.id);
    out.push(q);
    if (out.length >= n) break;
  }
  return out;
}

export const speciesOf = (s: Species) => bySpecies(s);
