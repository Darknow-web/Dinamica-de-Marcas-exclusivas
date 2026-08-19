/** Lee la API key sin importar el SDK, para no arrastrarlo al bundle inicial. */
export const readKey = (): string => {
  try {
    const env = (typeof process !== 'undefined' ? (process as any).env : undefined) ?? {};
    return env.API_KEY || env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || '';
  } catch { return ''; }
};

export const aiAvailable = Boolean(readKey());
