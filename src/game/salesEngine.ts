import { brandById } from '../data/brands';
import type { Brand } from '../data/brands';
import { LOYALTY, catalogPrompt } from '../data/catalog';
import type { ClientCase, Mood } from '../data/clients';
import { PROTOCOL, STEP_ORDER } from '../data/protocol';
import type { StepId } from '../data/protocol';
import type { DialogueOption } from '../data/dialogue';
import type { TurnResult } from '../ai/gemini';

export interface ChatLine { who: 'client' | 'me' | 'sys'; text: string }

export interface SimState {
  caso: ClientCase;
  brand: Brand;
  interes: number;
  confianza: number;
  step: StepId;
  /** claves de checklist cumplidas por paso */
  checks: Record<StepId, string[]>;
  stepsDone: StepId[];
  ticket: string[];
  /** índice de la objeción abierta, o null */
  openObjection: number | null;
  objectionsRaised: number;
  objectionsSolved: number;
  /** ids de opciones ya usadas, para no repetirlas */
  used: string[];
  incidentShown: boolean;
  turns: number;
  chat: ChatLine[];
  mood: Mood;
  over: boolean;
  ending: 'vendido' | 'perdido' | null;
  reason: string;
  aciertos: string[];
  fallos: string[];
}

export const newSim = (caso: ClientCase): SimState => ({
  caso,
  brand: brandById(caso.bestBrand),
  interes: 50,
  confianza: 50,
  step: 'bienvenida',
  checks: { bienvenida: [], necesidad: [], ofrece: [], cruzada: [], fideliza: [], cierre: [] },
  stepsDone: [],
  ticket: [],
  openObjection: null,
  objectionsRaised: 0,
  objectionsSolved: 0,
  used: [],
  incidentShown: false,
  turns: 0,
  chat: [{ who: 'client', text: caso.opening }],
  mood: 'neutral',
  over: false,
  ending: null,
  reason: '',
  aciertos: [],
  fallos: [],
});

export const currentStep = (s: SimState) => PROTOCOL.find((p) => p.id === s.step)!;

/** Puntos del paso actual que todavía no se cumplen */
export const pendingChecks = (s: SimState) =>
  currentStep(s).checklist.filter((c) => !s.checks[s.step].includes(c.key));

const clamp = (n: number) => Math.max(0, Math.min(100, n));

const moodOf = (delta: number): Mood =>
  delta >= 10 ? 'convencido' : delta > 0 ? 'contento' : delta > -8 ? 'dudoso' : 'molesto';

/**
 * Aplica una opción elegida. Toda la reacción del cliente viene escrita en la
 * propia opción, así que nunca puede responder algo que no corresponde.
 */
/** Si insistes con la misma jugada, el cliente se impacienta en vez de repetir la frase */
const NAGGING = [
  'Ya le dije. ¿Me está escuchando?',
  'Otra vez lo mismo… mire, así no vamos a ningún lado.',
  'Sabe qué, mejor déjelo así.',
];

export function chooseOption(s: SimState, o: DialogueOption): SimState {
  const step = currentStep(s);
  const solvingObjection = s.openObjection !== null;
  const repeats = s.used.filter((u) => u === o.id).length;

  const newChecks = o.checks.filter((k) => !s.checks[s.step].includes(k));
  const checks = [...s.checks[s.step], ...newChecks];
  const stepComplete = step.checklist.every((c) => checks.includes(c.key));

  // repetir cuesta cada vez más y nunca vuelve a sumar
  const penalty = repeats > 0 ? -6 * repeats : 0;
  const interes = clamp(s.interes + (repeats > 0 ? Math.min(o.interes, 0) : o.interes) + penalty);
  const confianza = clamp(s.confianza + (repeats > 0 ? Math.min(o.confianza, 0) : o.confianza) + penalty);
  const ticket = o.adds ? Array.from(new Set([...s.ticket, o.adds])) : s.ticket;

  const reply = repeats > 0 ? NAGGING[Math.min(repeats - 1, NAGGING.length - 1)] : o.reply;
  const chat: ChatLine[] = [...s.chat, { who: 'me', text: o.text }, { who: 'client', text: reply }];

  // ── objeciones ──
  let openObjection = s.openObjection;
  let objectionsRaised = s.objectionsRaised;
  let objectionsSolved = s.objectionsSolved;

  if (solvingObjection) {
    if (o.quality === 'good') { openObjection = null; objectionsSolved += 1; }
    // si no la resuelve, la objeción sigue abierta y el paso no avanza
  } else if (o.raisesObjection && s.caso.objections[s.objectionsRaised]) {
    openObjection = s.objectionsRaised;
    objectionsRaised += 1;
    chat.push({ who: 'client', text: s.caso.objections[openObjection].say });
  }

  // ── avance de paso: solo si el checklist está completo y no hay objeción abierta ──
  const idx = STEP_ORDER.indexOf(s.step);
  const canAdvance = stepComplete && openObjection === null;
  const nextStep = canAdvance && idx < STEP_ORDER.length - 1 ? STEP_ORDER[idx + 1] : s.step;
  const stepsDone = stepComplete ? Array.from(new Set([...s.stepsDone, s.step])) : s.stepsDone;

  let over = false;
  let ending: SimState['ending'] = null;
  let reason = '';

  if (interes <= 0) {
    over = true; ending = 'perdido';
    reason = s.caso.leaveReason;
  } else if (canAdvance && s.step === 'cierre') {
    over = true; ending = 'vendido';
    reason = 'Cerraste la venta cumpliendo los seis pasos del protocolo.';
  }

  return {
    ...s,
    interes, confianza,
    step: nextStep,
    checks: { ...s.checks, [s.step]: checks },
    stepsDone,
    ticket,
    openObjection, objectionsRaised, objectionsSolved,
    used: [...s.used, o.id],
    turns: s.turns + 1,
    chat,
    mood: moodOf(o.interes),
    over, ending, reason,
    aciertos: o.quality === 'good' ? [...s.aciertos, o.note] : s.aciertos,
    fallos: o.quality === 'good' ? s.fallos : [...s.fallos, o.note],
  };
}

/** Aplica el resultado que devolvió Gemini (modo con IA) */
export function applyTurn(s: SimState, r: TurnResult, myText: string): SimState {
  const step = currentStep(s);
  const checks = Array.from(new Set([
    ...s.checks[s.step],
    ...r.checksCubiertos.filter((k) => step.checklist.some((c) => c.key === k)),
  ]));
  const stepComplete = step.checklist.every((c) => checks.includes(c.key));

  const interes = clamp(s.interes + r.interesDelta);
  const confianza = clamp(s.confianza + r.confianzaDelta);
  const ticket = r.productoAgregado ? Array.from(new Set([...s.ticket, r.productoAgregado])) : s.ticket;
  const chat: ChatLine[] = [...s.chat, { who: 'me', text: myText }, { who: 'client', text: r.clienteDice }];

  const idx = STEP_ORDER.indexOf(s.step);
  const nextStep = stepComplete && idx < STEP_ORDER.length - 1 ? STEP_ORDER[idx + 1] : s.step;

  let over = false;
  let ending: SimState['ending'] = null;
  let reason = '';
  if (r.seVa || interes <= 0) { over = true; ending = 'perdido'; reason = r.motivoSeVa || s.caso.leaveReason; }
  else if (stepComplete && s.step === 'cierre') { over = true; ending = 'vendido'; reason = 'Cerraste la venta cumpliendo el protocolo.'; }

  return {
    ...s,
    interes, confianza,
    step: nextStep,
    checks: { ...s.checks, [s.step]: checks },
    stepsDone: stepComplete ? Array.from(new Set([...s.stepsDone, s.step])) : s.stepsDone,
    ticket,
    objectionsSolved: s.objectionsSolved + (r.objecionResuelta ? 1 : 0),
    turns: s.turns + 1,
    chat,
    mood: r.emocion,
    over, ending, reason,
    aciertos: [...s.aciertos, ...r.aciertos],
    fallos: [...s.fallos, ...r.fallos],
  };
}

/* ══════════════════════════════════════════════════════════════
   Prompt para Gemini (solo se usa si hay API key)
   ══════════════════════════════════════════════════════════════ */
export function systemPrompt(s: SimState): string {
  const c = s.caso;
  const step = currentStep(s);
  const b = s.brand;
  const alt = c.altBrand ? brandById(c.altBrand) : null;

  return `Eres un CLIENTE REAL en una tienda de mascotas SuperPet en Lima, Perú. NO eres un asistente: eres el cliente. Nunca rompas el personaje.

# Tu personaje
Nombre: ${c.name}. Mascota: ${c.pet} (${c.species}).
Personalidad: ${c.personality}. Presupuesto: ${c.budget}.
Tu necesidad REAL (no la sueltes de golpe): ${c.hiddenNeed}
Datos que solo das si te los preguntan:
- Mascota: ${c.answers.mascota}
- Edad y tamaño: ${c.answers.edad_tamano}
- Salud: ${c.answers.salud}
- Alimento actual: ${c.answers.actual}

# Cómo hablas
Español peruano de tienda. Máximo 3 frases. Nada de listas ni markdown.

# Sé DIFÍCIL
- No compras al primer intento.
- Si te recomiendan sin haber preguntado por tu mascota, respondes con molestia.
- Exiges características Y beneficios concretos, no "es muy bueno".
- Objeciones que vas a lanzar: ${c.objections.map((o) => `"${o.say}"`).join(', ')}.
- Si te ofrecen alimento de la especie equivocada (tienes un ${c.species}), reaccionas mal.
- Errores que te hacen perder el interés: ${c.traps.join(' · ')}.

# Paso actual del protocolo
${step.n} — ${step.label} (${step.letter}: ${step.motto})
Debe cumplir: ${step.must.join(' | ')}
Claves del checklist (usa EXACTAMENTE estas cadenas en checksCubiertos): ${step.checklist.map((k) => `${k.key} = ${k.label}`).join(' ; ')}
Solo marca una clave si el colaborador la cumplió de verdad en este mensaje.

# Producto correcto para ti
${b.name} (${b.species}) — ${b.tagline}. Presentaciones: ${b.presentations.join(', ')}.
${b.pairs.map((p) => `${p.feature} → ${p.benefit}`).join(' ; ')}
${alt ? `Alternativa aceptable: ${alt.name}.` : ''}

# Productos que SÍ existen para venta cruzada (no inventes otros)
${catalogPrompt(c.species)}

# Fidelización vigente (paso 05)
${LOYALTY.name}: ${LOYALTY.how} ${LOYALTY.perks.join(' ')}
IMPORTANTE: ${LOYALTY.wrong} Si te piden DNI a mano, incomódate y NO marques la clave "qr".

# Estado
Interés ${s.interes}/100 · Confianza ${s.confianza}/100.
${s.openObjection !== null ? `Objeción sin resolver: "${c.objections[s.openObjection].say}". Insiste.` : ''}
${s.ticket.length ? `Ya aceptaste llevar: ${s.ticket.join(', ')}.` : 'Todavía no aceptaste nada.'}

# Puntaje
interesDelta entre -35 y +25. confianzaDelta entre -30 y +25. Sé severo con las vaguedades.
seVa solo si tu interés quedaría en 0. Al irte di algo natural, nunca "te equivocaste".

Responde SIEMPRE en el JSON pedido.`;
}

export function userPrompt(s: SimState, myText: string): string {
  const last = s.chat.slice(-6)
    .map((l) => `${l.who === 'me' ? 'COLABORADOR' : l.who === 'client' ? 'TÚ' : 'SITUACIÓN'}: ${l.text}`)
    .join('\n');
  return `Conversación reciente:\n${last}\n\nEl colaborador acaba de decirte:\n"${myText}"\n\nResponde como ${s.caso.name}.`;
}

/* ══════════════════════════════════════════════════════════════
   Acta final
   ══════════════════════════════════════════════════════════════ */
export interface Acta {
  ending: 'vendido' | 'perdido';
  reason: string;
  stepScores: { step: StepId; label: string; done: number; total: number; color: string; ink: string }[];
  ticket: string[];
  interes: number;
  confianza: number;
  aciertos: string[];
  fallos: string[];
  objectionsSolved: number;
  xp: number;
}

export function buildActa(s: SimState): Acta {
  const stepScores = PROTOCOL.map((p) => ({
    step: p.id, label: p.label, color: p.color, ink: p.ink,
    done: s.checks[p.id].length, total: p.checklist.length,
  }));
  const covered = stepScores.reduce((a, x) => a + x.done, 0);
  const totalChecks = stepScores.reduce((a, x) => a + x.total, 0);
  const base = Math.round((covered / totalChecks) * 900);
  const bonus = (s.ending === 'vendido' ? 500 : 0) + s.objectionsSolved * 150 + s.ticket.length * 60;
  return {
    ending: s.ending ?? 'perdido',
    reason: s.reason,
    stepScores,
    ticket: s.ticket,
    interes: s.interes,
    confianza: s.confianza,
    aciertos: Array.from(new Set(s.aciertos)).slice(0, 8),
    fallos: Array.from(new Set(s.fallos)).slice(0, 8),
    objectionsSolved: s.objectionsSolved,
    xp: Math.max(120, base + bonus),
  };
}
