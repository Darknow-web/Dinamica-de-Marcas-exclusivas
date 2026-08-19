import { brandById } from '../data/brands';
import type { Brand } from '../data/brands';
import { CATALOG, LOYALTY, catalogPrompt, forSpecies } from '../data/catalog';
import type { ClientCase, Mood } from '../data/clients';
import { PROTOCOL, STEP_ORDER } from '../data/protocol';
import type { StepId } from '../data/protocol';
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
  objectionsSolved: number;
  objectionsRaised: number;
  openObjection: string | null;
  incidentShown: boolean;
  turns: number;
  chat: ChatLine[];
  mood: Mood;
  over: boolean;
  /** por qué terminó */
  ending: 'vendido' | 'perdido' | null;
  reason: string;
  aciertos: string[];
  fallos: string[];
}

export const newSim = (caso: ClientCase): SimState => ({
  caso,
  brand: brandById(caso.bestBrand),
  interes: 55,
  confianza: 50,
  step: 'bienvenida',
  checks: { bienvenida: [], necesidad: [], ofrece: [], cruzada: [], fideliza: [], cierre: [] },
  stepsDone: [],
  ticket: [],
  objectionsSolved: 0,
  objectionsRaised: 0,
  openObjection: null,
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

/** Aplica el resultado de un turno (venga de la IA o del guion) */
export function applyTurn(s: SimState, r: TurnResult, myText: string): SimState {
  const step = currentStep(s);
  const checks = Array.from(new Set([...s.checks[s.step], ...r.checksCubiertos.filter((k) => step.checklist.some((c) => c.key === k))]));
  const stepComplete = step.checklist.every((c) => checks.includes(c.key));

  const chat: ChatLine[] = [...s.chat, { who: 'me', text: myText }, { who: 'client', text: r.clienteDice }];

  const interes = clamp(s.interes + r.interesDelta);
  const confianza = clamp(s.confianza + r.confianzaDelta);
  const ticket = r.productoAgregado ? Array.from(new Set([...s.ticket, r.productoAgregado])) : s.ticket;

  const idx = STEP_ORDER.indexOf(s.step);
  const nextStep = stepComplete && idx < STEP_ORDER.length - 1 ? STEP_ORDER[idx + 1] : s.step;
  const stepsDone = stepComplete ? Array.from(new Set([...s.stepsDone, s.step])) : s.stepsDone;

  let over = false;
  let ending: SimState['ending'] = null;
  let reason = '';

  if (r.seVa || interes <= 0) {
    over = true; ending = 'perdido';
    reason = r.motivoSeVa || 'El cliente perdió el interés durante la atención.';
  } else if (stepComplete && s.step === 'cierre') {
    over = true; ending = 'vendido';
    reason = 'Cerraste la venta cumpliendo el protocolo.';
  }

  return {
    ...s,
    interes, confianza,
    step: nextStep,
    checks: { ...s.checks, [s.step]: checks },
    stepsDone,
    ticket,
    objectionsSolved: s.objectionsSolved + (r.objecionResuelta ? 1 : 0),
    objectionsRaised: s.objectionsRaised + (r.objecionNueva ? 1 : 0),
    openObjection: r.objecionNueva || (r.objecionResuelta ? null : s.openObjection),
    turns: s.turns + 1,
    chat,
    mood: r.emocion,
    over, ending, reason,
    aciertos: [...s.aciertos, ...r.aciertos],
    fallos: [...s.fallos, ...r.fallos],
  };
}

/* ══════════════════════════════════════════════════════════════
   Prompt del sistema para Gemini
   ══════════════════════════════════════════════════════════════ */
export function systemPrompt(s: SimState): string {
  const c = s.caso;
  const step = currentStep(s);
  const b = s.brand;
  const alt = c.altBrand ? brandById(c.altBrand) : null;

  return `Eres un CLIENTE REAL en una tienda de mascotas SuperPet en Lima, Perú. NO eres un asistente: eres el cliente. Nunca rompas el personaje ni des consejos al colaborador.

# Tu personaje
Nombre: ${c.name}
Mascota: ${c.pet} (${c.species})
Personalidad: ${c.personality}
Presupuesto: ${c.budget}
Tu necesidad REAL (no la reveles de golpe; solo aparece si te preguntan bien): ${c.hiddenNeed}
Datos que solo darás si te los preguntan: ${c.facts.join(' · ')}

# Cómo hablas
Español peruano coloquial de tienda. Frases cortas, máximo 3. Nada de listas ni markdown.
Si el colaborador es vago o no pregunta nada, respondes seco y con desconfianza.
Si te convence con argumentos concretos, te abres y preguntas más.

# Sé DIFÍCIL
- No compras al primer intento. Nunca.
- Si te recomienda un producto sin haber preguntado por tu mascota, respóndele con molestia o duda.
- Exige que te explique características Y beneficios concretos, no frases genéricas.
- Lanza objeciones reales cuando toque: ${c.objections.map((o) => `"${o.say}"`).join(', ')}.
- Si te ofrecen alimento de la especie equivocada (tu mascota es ${c.species}), reacciona mal: baja mucho el interés.
- Errores que te hacen perder el interés rápido: ${c.traps.join(' · ')}.

# El paso del protocolo en el que va el colaborador ahora
${step.n} — ${step.label} (${step.letter}: ${step.motto})
Debe cumplir: ${step.must.join(' | ')}
Claves del checklist que puedes marcar como cubiertas (usa EXACTAMENTE estas cadenas en checksCubiertos): ${step.checklist.map((k) => `${k.key} = ${k.label}`).join(' ; ')}
Solo marca una clave si el colaborador REALMENTE la cumplió en este mensaje. Si dijo algo vago, no la marques.

# Producto correcto para ti
${b.name} (${b.species}) — ${b.tagline}. Presentaciones: ${b.presentations.join(', ')}.
Características → beneficios: ${b.pairs.map((p) => `${p.feature} → ${p.benefit}`).join(' ; ')}
${alt ? `Alternativa aceptable: ${alt.name}.` : ''}

# Productos que SÍ existen en SuperPet para venta cruzada (no inventes otros)
${catalogPrompt(c.species)}

# Programa de fidelización vigente (paso 05)
${LOYALTY.name}: ${LOYALTY.how} ${LOYALTY.perks.join(' ')}
IMPORTANTE: ${LOYALTY.wrong} Si el colaborador te pide DNI, correo y teléfono a mano, incomódate y NO marques la clave "qr".

# Estado actual
Tu interés: ${s.interes}/100. Tu confianza: ${s.confianza}/100.
${s.openObjection ? `Objeción tuya que sigue sin resolver: "${s.openObjection}". Insiste en ella si no te la responden.` : ''}
${s.ticket.length ? `Ya aceptaste llevar: ${s.ticket.join(', ')}.` : 'Todavía no aceptaste llevar nada.'}

# Reglas de puntaje
- interesDelta: entre -35 y +25. Sé severo con las vaguedades y generoso con los argumentos concretos.
- confianzaDelta: entre -30 y +25. Baja si te ignoran, te presionan o te dan información falsa.
- seVa: ponlo en true SOLO si tu interés quedaría en 0 o si te faltaron el respeto. Al irte, di algo natural como "Ya, gracias, voy a ver en otro lado", nunca "te equivocaste".
- productoAgregado: solo si aceptaste llevarlo de verdad, con el nombre tal como aparece en el catálogo de arriba.

Responde SIEMPRE en el formato JSON pedido.`;
}

export function userPrompt(s: SimState, myText: string): string {
  const last = s.chat.slice(-6).map((l) => `${l.who === 'me' ? 'COLABORADOR' : l.who === 'client' ? 'TÚ' : 'SITUACIÓN'}: ${l.text}`).join('\n');
  return `Conversación reciente:\n${last}\n\nEl colaborador acaba de decirte:\n"${myText}"\n\nResponde como ${s.caso.name}.`;
}

/* ══════════════════════════════════════════════════════════════
   Modo guionado (sin IA): evalúa por palabras clave
   ══════════════════════════════════════════════════════════════ */
const norm = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const HAS = (t: string, words: string[]) => words.some((w) => t.includes(w));

/** Palabras que evidencian cada clave del checklist */
const CUES: Record<string, string[]> = {
  saluda: ['hola', 'buenas', 'bienvenid', 'buenos dias', 'buenas tardes'],
  nombre: ['mi nombre', 'me llamo', 'soy '],
  apertura: ['en que puedo', 'como puedo ayud', 'que se le ofrece', 'cuenteme', 'como esta'],
  mascota: ['que mascota', 'perro o gato', 'tiene perro', 'tiene gato', 'que raza', 'como se llama su'],
  edad_tamano: ['edad', 'cuantos anos', 'cuantos meses', 'peso', 'cuanto pesa', 'tamano', 'grande o pequeno'],
  salud: ['enferm', 'alergi', 'medicament', 'veterinario', 'tratamiento', 'diagnostic'],
  actual: ['que come', 'que le da', 'que alimento', 'que marca le', 'que problema', 'que le pasa', 'como esta comiendo'],
  marca_ok: [],
  tres_carac: ['ingrediente', 'contiene', 'lleva', 'formula', 'proteina', 'aceite', 'prebiotic', 'taurina'],
  tres_benef: ['beneficio', 'le ayuda', 'le va a', 'mejora', 'reduce', 'refuerza', 'controla', 'fortalece'],
  complemento: ['tambien', 'ademas', 'le sumo', 'le recomiendo', 'llevaria', 'complement'],
  especie_ok: [],
  prueba_social: ['clientes', 'muchos', 'la mayoria', 'suelen llevar', 'nos piden', 'recomiendan'],
  qr: ['qr', 'escane', 'whatsapp', 'beneficios'],
  beneficio: ['desafio', 'cupon', 'puntos', 'premio', 'regalo', 'descuento'],
  valida: ['vencimiento', 'expiracion', 'fecha', 'verific', 'revis'],
  resumen: ['se lleva', 'resumen', 'transicion', 'siete dias', '7 dias', 'mezcl', 'racion'],
  encuesta: ['encuesta', 'calific', 'del 9', '9 al 10', 'nueve', 'puntaje'],
  despedida: ['gracias', 'vuelva', 'que le vaya', 'hasta luego', 'buen dia'],
};

/** Evalúa el texto del colaborador sin IA */
export function scriptedTurn(s: SimState, myText: string): TurnResult {
  const t = norm(myText);
  const step = currentStep(s);
  const c = s.caso;
  const b = s.brand;

  const already = s.checks[s.step];
  const checksAll = step.checklist.filter((k) => {
    if (k.key === 'marca_ok') return t.includes(norm(b.name).split(' ')[0]);
    if (k.key === 'especie_ok') {
      const wrong = c.species === 'perro' ? ['arena', 'rascador', 'arenero'] : ['correa', 'collar'];
      return HAS(t, ['tambien', 'ademas', 'recomiendo']) && !HAS(t, wrong);
    }
    return HAS(t, CUES[k.key] ?? []);
  }).map((k) => k.key);
  /** solo cuentan las señales NUEVAS: repetir lo ya dicho no avanza la venta */
  const checks = checksAll.filter((k) => !already.includes(k));
  const repeated = checksAll.length > 0 && checks.length === 0;

  // ¿mencionó el alimento de la especie equivocada?
  const wrongSpeciesBrand = c.species === 'perro'
    ? ['catxtreme', 'catzilla', 'salvaje base']
    : ['dogxtreme', 'dogzilla'];
  const badSpecies = HAS(t, wrongSpeciesBrand);

  const aciertos: string[] = [];
  const fallos: string[] = [];
  let interesDelta = 0;
  let confianzaDelta = 0;

  if (checks.length) {
    // el primer acierto del paso vale; los siguientes rinden menos (nada de subir de golpe)
    interesDelta += 5 + Math.max(0, checks.length - 1) * 2;
    confianzaDelta += 4 + Math.max(0, checks.length - 1) * 2;
    aciertos.push(...checks.map((k) => step.checklist.find((x) => x.key === k)!.label));
  } else if (repeated) {
    interesDelta -= 10;
    confianzaDelta -= 8;
    fallos.push('Repitió algo que el cliente ya había respondido.');
  } else {
    interesDelta -= 12;
    confianzaDelta -= 9;
    fallos.push(`No se notó nada del paso "${step.label}".`);
  }

  // el cliente se impacienta si la atención se alarga sin avanzar
  if (s.turns >= 4) interesDelta -= 3;

  if (badSpecies) {
    interesDelta -= 30;
    confianzaDelta -= 25;
    fallos.push(`Le ofreció una marca de la especie equivocada. Su mascota es un ${c.species}.`);
  }

  if (t.length < 12) {
    interesDelta -= 8;
    fallos.push('Respuesta demasiado corta para asesorar.');
  }
  // frases genéricas sin argumento
  if (HAS(t, ['es bueno', 'es el mejor', 'muy bueno', 'le va a encantar', 'llevese', 'es lo que mas sale']) && checks.length < 2) {
    interesDelta -= 7;
    fallos.push('Argumento genérico: no dijo característica ni beneficio concretos.');
  }

  // ¿resolvió la objeción abierta?
  let objecionResuelta = false;
  if (s.openObjection) {
    const handled = HAS(t, ['porque', 'rinde', 'costo por dia', 'transicion', 'garant', 'beneficio', 'cupon', 'calidad', 'ingrediente', 'compar']);
    if (handled) {
      objecionResuelta = true;
      interesDelta += 10;
      confianzaDelta += 9;
      aciertos.push('Respondió la objeción del cliente.');
    } else {
      interesDelta -= 10;
      fallos.push('Dejó la objeción del cliente sin responder.');
    }
  }

  // ¿lanza una objeción nueva?
  const next = c.objections[s.objectionsRaised];
  const stepComplete = step.checklist.every((k) => [...s.checks[s.step], ...checks].includes(k.key));
  const objecionNueva = !s.openObjection && next && stepComplete && s.turns >= 1 ? next.say : '';

  // ¿aceptó un producto de venta cruzada?
  let productoAgregado = '';
  if (s.step === 'cruzada' && checks.includes('complemento')) {
    const match = forSpecies(c.species).find((it) => t.includes(norm(it.name).slice(0, 9)));
    productoAgregado = match?.name ?? CATALOG.find((x) => x.id === c.crossSell[0])?.name ?? '';
  }
  if (s.step === 'ofrece' && checks.includes('marca_ok')) productoAgregado = b.name;

  const interes = Math.max(0, Math.min(100, s.interes + interesDelta));
  const seVa = interes <= 0;

  const say = buildScriptedSay(s, { checks, badSpecies, objecionResuelta, objecionNueva, seVa, repeated });

  return {
    clienteDice: say,
    emocion: seVa ? 'molesto' : interesDelta > 8 ? 'contento' : interesDelta < -6 ? 'dudoso' : 'neutral',
    interesDelta, confianzaDelta,
    checksCubiertos: checks,
    aciertos, fallos,
    objecionResuelta,
    objecionNueva,
    productoAgregado,
    seVa,
    motivoSeVa: seVa ? 'Se cansó de no recibir una asesoría concreta.' : '',
  };
}

function buildScriptedSay(
  s: SimState,
  o: { checks: string[]; badSpecies: boolean; objecionResuelta: boolean; objecionNueva: string; seVa: boolean; repeated: boolean }
): string {
  const c = s.caso;
  if (o.seVa) return 'Ya, gracias. Mejor voy a ver en otro lado.';
  if (o.badSpecies) return `Disculpe… pero yo tengo un ${c.species}. Eso no me sirve.`;
  if (o.objecionNueva) return o.objecionNueva;
  if (o.objecionResuelta) return 'Mmm, ya, eso sí tiene sentido. ¿Y qué más me puede decir?';
  if (o.repeated) {
    return ['Eso ya se lo dije, joven.', 'Ya le respondí eso… ¿me está escuchando?',
            'Otra vez lo mismo. A ver, ¿qué me recomienda?'][s.turns % 3];
  }

  if (!o.checks.length) {
    return ['Ajá… ¿y eso en qué me ayuda?', 'No le entiendo mucho, explíqueme mejor.', 'Ya pues, ¿pero qué me recomienda?'][s.turns % 3];
  }

  switch (s.step) {
    case 'bienvenida':
      return ['Hola, buenas tardes.', 'Buenas. Sí, gracias.', 'Hola, qué tal.'][s.turns % 3];
    case 'necesidad': {
      // suelta un dato nuevo cada vez que lo indagan bien, en sus propias palabras
      const i = Math.min(s.checks.necesidad.length, c.reveals.length - 1);
      return c.reveals[i] ?? c.reveals[c.reveals.length - 1];
    }
    case 'ofrece':
      return ['¿Y ese qué tiene de diferente? Cuénteme bien, no quiero equivocarme.',
              '¿Y eso cuánto me dura? Explíqueme para qué le sirve a mi mascota.',
              'Ya… ¿y en qué le ayuda exactamente?'][s.turns % 3];
    case 'cruzada':
      return ['Ah, no sabía que tenían eso. A ver, muéstremelo.',
              '¿Y para qué le serviría eso?'][s.turns % 2];
    case 'fideliza':
      return ['¿Y eso me demora mucho? Ando un poco apurado.',
              '¿Y para qué me sirve registrarme?'][s.turns % 2];
    case 'cierre':
      return 'Ya está, me lo llevo. Gracias por la ayuda.';
    default:
      return 'Cuénteme más.';
  }
}

/** Acta final de la atención */
export interface Acta {
  ending: 'vendido' | 'perdido';
  reason: string;
  stepScores: { step: StepId; label: string; done: number; total: number; color: string }[];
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
    step: p.id, label: p.label, color: p.color,
    done: s.checks[p.id].length, total: p.checklist.length,
  }));
  const covered = stepScores.reduce((a, x) => a + x.done, 0);
  const totalChecks = stepScores.reduce((a, x) => a + x.total, 0);
  const base = Math.round((covered / totalChecks) * 900);
  const bonus = (s.ending === 'vendido' ? 500 : 0) + s.objectionsSolved * 120 + s.ticket.length * 60;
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
