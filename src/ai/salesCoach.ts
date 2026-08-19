import type { TurnResult } from './gemini';
import { aiAvailable } from './apiKey';
import { scriptedTurn, systemPrompt, userPrompt, currentStep } from '../game/salesEngine';
import type { SimState } from '../game/salesEngine';
import { forSpecies } from '../data/catalog';

export { aiAvailable };

/**
 * Resuelve un turno de la conversación. Intenta con Gemini y, si no hay key o
 * la llamada falla, cae al motor guionado. La UI no nota la diferencia.
 */
export async function resolveTurn(s: SimState, myText: string): Promise<{ result: TurnResult; usedAI: boolean }> {
  if (aiAvailable) {
    const { askGemini } = await import('./gemini');
    const ai = await askGemini(systemPrompt(s), userPrompt(s, myText));
    if (ai) {
      // El motor guionado sirve de red de seguridad para el puntaje del checklist:
      // si la IA no marcó nada pero el texto sí tenía señales claras, las sumamos.
      const script = scriptedTurn(s, myText);
      const checks = Array.from(new Set([...ai.checksCubiertos, ...script.checksCubiertos]));
      return { result: { ...ai, checksCubiertos: checks }, usedAI: true };
    }
  }
  return { result: scriptedTurn(s, myText), usedAI: false };
}

/** Tres frases sugeridas para el paso actual: para quien no quiere escribir. */
export function suggestions(s: SimState): string[] {
  const step = currentStep(s);
  const b = s.brand;
  const c = s.caso;
  const cross = forSpecies(c.species).filter((it) => c.crossSell.includes(it.id));
  const three = b.pairs.slice(0, 3);

  switch (step.id) {
    case 'bienvenida':
      return [
        '¡Hola, bienvenido a SuperPet! Mi nombre es Ana, ¿en qué puedo ayudarlo hoy?',
        'Buenas tardes, soy Ana. ¿Cómo se llama su engreído?',
        '¿Va a llevar algo?',
      ];
    case 'necesidad':
      return [
        '¿Qué mascota tiene y qué edad y peso tiene? ¿Sufre de alguna enfermedad o toma algún medicamento del veterinario?',
        '¿Qué alimento le da hoy y qué problema ha notado?',
        '¿Cuánto quiere gastar?',
      ];
    case 'ofrece':
      return [
        `Le recomiendo ${b.name}: ${three.map((p) => p.feature).join(', ')}. Eso le va a dar ${three.map((p) => p.benefit.toLowerCase()).join(', ')}.`,
        `Tenemos ${b.name} en ${b.presentations.join(' y ')}. ¿Cuál le acomoda?`,
        'Llévese este, es el que más sale.',
      ];
    case 'cruzada':
      return [
        cross[0]
          ? `También le sumo ${cross[0].name.toLowerCase()}: ${cross[0].pitch} Varios clientes se lo llevan junto con el alimento.`
          : 'También le recomiendo un antipulgas, la mayoría de clientes se lo lleva junto con el alimento.',
        cross[1] ? `¿Le muestro ${cross[1].name.toLowerCase()}? Complementa el beneficio del alimento que se lleva.` : '¿Le muestro un snack para complementar?',
        'Nada más, ¿verdad?',
      ];
    case 'fideliza':
      return [
        'Le dejo el QR de SuperPet Beneficios: lo escanea, se le abre WhatsApp y completa sus datos en un minuto. Desde hoy acumula desafíos que le liberan cupones. Además reviso que los productos y la fecha de vencimiento estén correctos.',
        '¿Se quiere registrar? Escanea el QR de la caja y listo, ahí le llegan sus cupones.',
        'Deme su DNI, correo y teléfono para registrarlo.',
      ];
    case 'cierre':
      return [
        'Entonces se lleva todo esto. Recuerde hacer la transición mezclando el alimento durante 7 días. Le va a llegar una encuesta, nos ayuda mucho si nos califica con 9 o 10. ¡Gracias por su visita, vuelva pronto!',
        'Listo, la caja está por allá. Gracias.',
        'Eso sería todo.',
      ];
    default:
      return [];
  }
}
