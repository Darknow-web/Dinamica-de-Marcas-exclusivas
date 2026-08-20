import type { TurnResult } from './gemini';
import { aiAvailable } from './apiKey';
import { systemPrompt, userPrompt } from '../game/salesEngine';
import type { SimState } from '../game/salesEngine';

export { aiAvailable };

/**
 * Resuelve un turno escrito por el colaborador usando Gemini.
 * Devuelve null si no hay key o si la llamada falla: en ese caso la pantalla
 * usa el árbol de diálogo escrito a mano (src/data/dialogue.ts).
 */
export async function resolveTurn(s: SimState, myText: string): Promise<TurnResult | null> {
  if (!aiAvailable) return null;
  const { askGemini } = await import('./gemini');
  return askGemini(systemPrompt(s), userPrompt(s, myText));
}
