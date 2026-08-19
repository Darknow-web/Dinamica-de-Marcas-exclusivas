

/**
 * Cliente de Gemini. La API key viene de la variable de entorno que inyecta
 * Google AI Studio al publicar (`API_KEY` / `GEMINI_API_KEY`).
 * Si no hay key, `available` es false y el role play corre en modo guionado.
 */
import { readKey, aiAvailable } from './apiKey';
export { aiAvailable };

const KEY = readKey();

/** El SDK se descarga solo la primera vez que se usa el role play con IA. */
let clientPromise: Promise<any> | null = null;
const ai = () => {
  if (!clientPromise) {
    clientPromise = import('@google/genai').then((m) => new m.GoogleGenAI({ apiKey: KEY }));
  }
  return clientPromise;
};

export const TURN_SCHEMA = {
  type: 'OBJECT',
  properties: {
    clienteDice: { type: 'STRING', description: 'Lo que responde el cliente, en primera persona, español peruano de tienda. Máximo 3 frases.' },
    emocion: { type: 'STRING', enum: ['neutral', 'contento', 'dudoso', 'molesto', 'convencido'] },
    interesDelta: { type: 'NUMBER', description: 'Cambio de interés, de -35 a +25.' },
    confianzaDelta: { type: 'NUMBER', description: 'Cambio de confianza, de -30 a +25.' },
    checksCubiertos: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Claves del checklist del paso actual que el colaborador acaba de cumplir.' },
    aciertos: { type: 'ARRAY', items: { type: 'STRING' } },
    fallos: { type: 'ARRAY', items: { type: 'STRING' } },
    objecionResuelta: { type: 'BOOLEAN' },
    objecionNueva: { type: 'STRING', description: 'Objeción nueva que lanza el cliente, o cadena vacía.' },
    productoAgregado: { type: 'STRING', description: 'Nombre del producto que el cliente acepta llevar, o cadena vacía.' },
    seVa: { type: 'BOOLEAN' },
    motivoSeVa: { type: 'STRING' },
  },
  required: ['clienteDice', 'emocion', 'interesDelta', 'confianzaDelta', 'checksCubiertos', 'aciertos', 'fallos', 'objecionResuelta', 'objecionNueva', 'productoAgregado', 'seVa', 'motivoSeVa'],
} as const;

export interface TurnResult {
  clienteDice: string;
  emocion: 'neutral' | 'contento' | 'dudoso' | 'molesto' | 'convencido';
  interesDelta: number;
  confianzaDelta: number;
  checksCubiertos: string[];
  aciertos: string[];
  fallos: string[];
  objecionResuelta: boolean;
  objecionNueva: string;
  productoAgregado: string;
  seVa: boolean;
  motivoSeVa: string;
}

/** Una llamada a Gemini con salida JSON estricta. Devuelve null si algo falla. */
export async function askGemini(system: string, user: string): Promise<TurnResult | null> {
  if (!aiAvailable) return null;
  try {
    const client = await ai();
    const res = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: user,
      config: {
        systemInstruction: system,
        responseMimeType: 'application/json',
        responseSchema: TURN_SCHEMA as any,
        temperature: 0.9,
        maxOutputTokens: 700,
      },
    });
    const txt = (res as any).text ?? '';
    if (!txt) return null;
    const parsed = JSON.parse(txt) as TurnResult;
    if (typeof parsed?.clienteDice !== 'string' || !parsed.clienteDice.trim()) return null;
    return parsed;
  } catch (e) {
    console.warn('[IA] Gemini no respondió, se usa el modo guionado.', e);
    return null;
  }
}
