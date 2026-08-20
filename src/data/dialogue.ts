import type { ClientCase } from './clients';
import type { StepId } from './protocol';
import { brandById, SPECIES_LABEL } from './brands';
import { CATALOG } from './catalog';

export type Quality = 'good' | 'ok' | 'bad';

export interface DialogueOption {
  id: string;
  /** Lo que dice el colaborador */
  text: string;
  quality: Quality;
  /** Claves del checklist del paso que cubre esta opción */
  checks: string[];
  /** La respuesta EXACTA del cliente a esta opción */
  reply: string;
  interes: number;
  confianza: number;
  /** Por qué estuvo bien o mal — se muestra en el acta */
  note: string;
  /** Producto que el cliente acepta llevar */
  adds?: string;
  /** Al elegirla, el cliente suelta su objeción */
  raisesObjection?: boolean;
}

const item = (id: string) => CATALOG.find((c) => c.id === id);

/* ══════════════════════════════════════════════════════════════
   Opciones por paso. Cada respuesta está escrita para su opción.
   ══════════════════════════════════════════════════════════════ */

function bienvenida(c: ClientCase): DialogueOption[] {
  return [
    {
      id: 'b-good', quality: 'good', checks: ['saluda', 'nombre', 'apertura'],
      text: '¡Hola, bienvenido a SuperPet! Mi nombre es Ana. ¿En qué puedo ayudarlo hoy?',
      reply: `Hola, buenas. Sí, mire… ${c.opening}`,
      interes: 8, confianza: 8,
      note: 'Saludó, dio su nombre y abrió la conversación: el cliente se soltó de inmediato.',
    },
    {
      id: 'b-ok', quality: 'ok', checks: ['saluda'],
      text: 'Buenas. ¿Va a llevar algo?',
      reply: 'Eh… sí, algo voy a llevar. ¿Usted trabaja acá?',
      interes: -2, confianza: -3,
      note: 'Saludó, pero sin dar su nombre ni abrir la conversación. El cliente quedó dudando de quién lo atiende.',
    },
    {
      id: 'b-bad', quality: 'bad', checks: [],
      text: '(Seguir acomodando la góndola y esperar a que él pregunte.)',
      reply: 'Disculpe… ¿hay alguien que me pueda atender?',
      interes: -14, confianza: -14,
      note: 'No lo saludó. El primer paso del protocolo es Sorprender con energía, y aquí se perdió.',
    },
  ];
}

function necesidad(c: ClientCase): DialogueOption[] {
  return [
    {
      id: 'n-mascota', quality: 'good', checks: ['mascota'],
      text: '¿Qué tipo de mascota tiene? ¿Cómo se llama?',
      reply: c.answers.mascota,
      interes: 6, confianza: 6,
      note: 'Preguntó por la mascota: sin eso no se puede recomendar nada.',
    },
    {
      id: 'n-edad', quality: 'good', checks: ['edad_tamano'],
      text: '¿Qué edad tiene y cuánto pesa más o menos?',
      reply: c.answers.edad_tamano,
      interes: 6, confianza: 6,
      note: 'Preguntó edad y tamaño: define la etapa y el formato correcto.',
    },
    {
      id: 'n-salud', quality: 'good', checks: ['salud'],
      text: '¿Sufre de alguna enfermedad, es alérgico o toma algún medicamento del veterinario?',
      reply: c.answers.salud,
      interes: 7, confianza: 8,
      note: 'Preguntó por salud y medicación: es la pregunta que evita recomendar mal.',
    },
    {
      id: 'n-actual', quality: 'good', checks: ['actual'],
      text: '¿Qué alimento le da hoy y qué ha notado que no le gusta?',
      reply: c.answers.actual,
      interes: 7, confianza: 7,
      note: 'Preguntó por el alimento actual y el problema: ahí aparece la necesidad real.',
    },
    {
      id: 'n-bad', quality: 'bad', checks: [],
      text: '¿Cuánto quiere gastar?',
      reply: 'Recién llego y ¿ya me pregunta por plata? Primero escuche qué necesito, pues.',
      interes: -13, confianza: -12,
      note: 'El precio se conversa después del beneficio, nunca antes de entender la necesidad.',
    },
  ];
}

function ofrece(c: ClientCase): DialogueOption[] {
  const b = brandById(c.bestBrand);
  const three = b.pairs.slice(0, 3);
  const wrongSpecies = c.species === 'perro' ? 'CATXTREME' : 'DOGXTREME';
  const otherAnimal = c.species === 'perro' ? 'gato' : 'perro';

  return [
    {
      id: 'o-good', quality: 'good', checks: ['marca_ok', 'tres_carac', 'tres_benef'],
      text: `Le recomiendo ${b.name}. Tiene ${three.map((p) => p.feature.toLowerCase()).join(', ')}; eso le da ${three.map((p) => p.benefit.toLowerCase()).join(', ')}. Viene en ${b.presentations.join(' y ')}.`,
      reply: c.acceptsBrand,
      interes: 16, confianza: 14,
      note: `Recomendó ${b.name} con tres características y tres beneficios conectados con la necesidad. Así se argumenta.`,
      adds: b.name, raisesObjection: true,
    },
    {
      id: 'o-ok', quality: 'ok', checks: ['marca_ok'],
      text: `Llévese ${b.name}, es muy bueno y es el que más sale.`,
      reply: 'Ya, ¿pero qué tiene de bueno? Todos me dicen lo mismo de todas las bolsas.',
      interes: -4, confianza: -6,
      note: 'Nombró la marca correcta pero sin una sola característica ni beneficio. "Es muy bueno" no vende.',
    },
    {
      id: 'o-bad', quality: 'bad', checks: [],
      text: `Le recomiendo ${wrongSpecies}, tiene muy buenos ingredientes.`,
      reply: `Un momento… yo tengo un ${c.species}, no un ${otherAnimal}. ¿Me está escuchando?`,
      interes: -26, confianza: -24,
      note: `Le ofreció alimento de ${otherAnimal} a un cliente con ${c.species}. Siempre valide la especie antes de recomendar.`,
    },
  ];
}

function cruzada(c: ClientCase): DialogueOption[] {
  const good = item(c.crossSell[0]);
  const wrong = c.species === 'perro' ? item('arena') : item('collar');
  return [
    {
      id: 'c-good', quality: 'good', checks: ['complemento', 'especie_ok', 'prueba_social'],
      text: good
        ? `También le sumo ${good.name.toLowerCase()}. ${good.pitch} Varios clientes se lo llevan justo con este alimento.`
        : 'También le recomiendo un antipulgas; la mayoría de clientes se lo lleva junto con el alimento.',
      reply: c.acceptsCross,
      interes: 12, confianza: 10,
      note: 'Complemento coherente con la necesidad y con prueba social. Así se hace la venta cruzada.',
      adds: good?.name ?? 'Antipulgas y garrapatas',
    },
    {
      id: 'c-ok', quality: 'ok', checks: ['complemento'],
      text: '¿Va a llevar algo más?',
      reply: 'No sé… ¿qué más debería llevar? Usted es el que sabe.',
      interes: -3, confianza: -4,
      note: 'Preguntar "algo más" no es venta cruzada: hay que proponer un producto concreto y decir para qué sirve.',
    },
    {
      id: 'c-bad', quality: 'bad', checks: [],
      text: wrong ? `¿Le muestro ${wrong.name.toLowerCase()}? Está en oferta.` : 'Llévese algo más, está todo en oferta.',
      reply: c.species === 'perro'
        ? 'Pero yo no tengo gato, joven. ¿Para qué quiero arena?'
        : 'Yo tengo un gato, no le voy a poner correa. ¿Está seguro de lo que me ofrece?',
      interes: -18, confianza: -18,
      note: 'El complemento era de la otra especie. La venta cruzada tiene que servirle a SU mascota.',
    },
  ];
}

function fideliza(): DialogueOption[] {
  return [
    {
      id: 'f-good', quality: 'good', checks: ['qr', 'beneficio', 'valida'],
      text: 'Le dejo el QR de SuperPet Beneficios: lo escanea, se abre WhatsApp y completa sus datos en un minuto. Desde hoy acumula desafíos que le liberan cupones. Y ya le revisé que los productos y la fecha de vencimiento estén correctos.',
      reply: 'Ah, ¿así de rápido? Ya, páseme el QR. Y gracias por revisar las fechas, eso nadie lo hace.',
      interes: 12, confianza: 14,
      note: 'Explicó el registro por QR y WhatsApp con su beneficio, y validó productos y vencimiento.',
    },
    {
      id: 'f-ok', quality: 'ok', checks: ['qr'],
      text: '¿Se quiere registrar en SuperPet?',
      reply: 'Mmm, no sé… ¿para qué me sirve? Mejor otro día.',
      interes: -4, confianza: -3,
      note: 'Ofreció el registro sin decir para qué sirve. Sin beneficio explicado, casi nadie se afilia.',
    },
    {
      id: 'f-bad', quality: 'bad', checks: [],
      text: 'Para registrarlo bríndeme su DNI, correo electrónico y número de teléfono.',
      reply: 'Uy no, ¿todos mis datos así nomás? Prefiero no, gracias.',
      interes: -15, confianza: -16,
      note: 'Ese ya no es el procedimiento. Hoy el cliente escanea el QR y completa sus datos él mismo por WhatsApp.',
    },
  ];
}

function cierre(c: ClientCase): DialogueOption[] {
  return [
    {
      id: 'z-good', quality: 'good', checks: ['resumen', 'encuesta', 'despedida'],
      text: 'Entonces se lleva esto. Haga la transición mezclando el alimento nuevo con el actual durante 7 días. Le va a llegar una encuesta: nos ayuda mucho si nos califica con 9 o 10. ¡Gracias por su visita, vuelva pronto!',
      reply: `Muchas gracias, ${c.name.split(' ').slice(-1)[0]} se va a poner feliz. Nos vemos el próximo mes.`,
      interes: 12, confianza: 12,
      note: 'Cerró con resumen, indicación de uso, encuesta y una despedida cálida. Así vuelve el cliente.',
    },
    {
      id: 'z-ok', quality: 'ok', checks: ['despedida'],
      text: 'Listo, gracias. La caja está por allá.',
      reply: 'Ah… ya. Gracias.',
      interes: -3, confianza: -4,
      note: 'Cierre frío: no resumió la compra, no explicó cómo usarla ni pidió la encuesta.',
    },
    {
      id: 'z-bad', quality: 'bad', checks: [],
      text: '¿Seguro que no quiere llevar nada más? Tenemos varias ofertas más.',
      reply: 'Ya le dije que no. Mejor cóbreme nomás.',
      interes: -12, confianza: -10,
      note: 'Saturar al cliente en el cierre puede hacer que desista de todo. El cierre es para asegurar, no para vender más.',
    },
  ];
}

/** Opciones para responder la objeción que el cliente acaba de lanzar */
function objection(c: ClientCase, index: number): DialogueOption[] {
  const o = c.objections[index];
  if (!o) return [];
  return [
    {
      id: `obj-${index}-good`, quality: 'good', checks: [],
      text: o.answer,
      reply: 'Mmm… ya, visto así tiene sentido. Está bien, sigamos.',
      interes: 14, confianza: 12,
      note: `Resolvió la objeción "${o.say}": ${o.handle}`,
    },
    {
      id: `obj-${index}-ok`, quality: 'ok', checks: [],
      text: 'Sí, entiendo… pero de verdad es un buen producto.',
      reply: 'Eso ya me lo dijo. Yo le estoy preguntando otra cosa.',
      interes: -8, confianza: -8,
      note: 'Repetir que "es bueno" no responde una objeción. Hay que atacar la duda concreta.',
    },
    {
      id: `obj-${index}-bad`, quality: 'bad', checks: [],
      text: 'Bueno, si no le convence, tenemos otras marcas más baratas.',
      reply: 'O sea que ni usted cree en lo que me está vendiendo. Mejor lo pienso.',
      interes: -20, confianza: -20,
      note: 'Ceder ante la primera objeción destruye la confianza. Primero se argumenta, no se retrocede.',
    },
  ];
}

/** Devuelve las opciones del turno actual */
export function optionsFor(
  c: ClientCase,
  step: StepId,
  covered: string[],
  openObjection: number | null,
  used: string[] = []
): DialogueOption[] {
  if (openObjection !== null) {
    const list = objection(c, openObjection);
    const fresh = list.filter((o) => !used.includes(o.id));
    return fresh.length ? fresh : list;
  }

  const byStep: Record<StepId, DialogueOption[]> = {
    bienvenida: bienvenida(c),
    necesidad: necesidad(c),
    ofrece: ofrece(c),
    cruzada: cruzada(c),
    fideliza: fideliza(),
    cierre: cierre(c),
  };

  // en "Identifica la necesidad" se ocultan las preguntas ya respondidas
  if (step === 'necesidad') {
    const left = byStep.necesidad.filter((o) => o.quality === 'bad' || o.checks.some((k) => !covered.includes(k)));
    const fresh = left.filter((o) => !used.includes(o.id));
    return fresh.length > 1 ? fresh : left.length ? left : byStep.necesidad;
  }
  // en el resto, no se repite una opción ya usada mientras queden otras
  const fresh = byStep[step].filter((o) => !used.includes(o.id));
  return fresh.length ? fresh : byStep[step];
}

export const speciesLabel = SPECIES_LABEL;
