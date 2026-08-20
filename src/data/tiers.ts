export type Tier = 'mainstream' | 'premium' | 'superpremium' | 'natural' | 'holistico';

export interface TierInfo {
  id: Tier;
  label: string;
  order: number;
  /** Color oficial de la lámina "Categoría de alimentación para mascotas" */
  color: string;
  /** Tinta legible sobre `color` — validada con npm run contrast */
  ink: string;
  /** Versión oscurecida, para texto o bordes finos sobre blanco */
  deep: string;
  emoji: string;
  /** Descripción del cliente objetivo, textual del material */
  desc: string;
}

export const TIER_LIST: TierInfo[] = [
  {
    id: 'mainstream', label: 'Mainstream', order: 1, color: '#FFCC31', ink: '#060643', deep: '#A67C00', emoji: '📋',
    desc: 'Alimentación básica nutricionalmente equilibrada, enfocada en clientes que buscan calidad/precio.',
  },
  {
    id: 'premium', label: 'Premium', order: 2, color: '#FF3131', ink: '#060643', deep: '#C81414', emoji: '📰',
    desc: 'Alimentación completa, enfocada a clientes que buscan la mejor relación calidad/precio.',
  },
  {
    id: 'superpremium', label: 'Super Premium', order: 3, color: '#8B58B3', ink: '#FFFFFF', deep: '#7A46A2', emoji: '💎',
    desc: 'Alimentación avanzada especializada, para clientes que evalúan la composición del alimento y no están obsesionados con el precio.',
  },
  {
    id: 'natural', label: 'Natural', order: 4, color: '#31BEF3', ink: '#060643', deep: '#0E7FAE', emoji: '📈',
    desc: 'Alimentación 100% natural, formulada con ingredientes de excelente calidad, para clientes que evalúan la composición del alimento.',
  },
  {
    id: 'holistico', label: 'Holístico', order: 5, color: '#318BCC', ink: '#060643', deep: '#1F6FAB', emoji: '🏆',
    desc: 'Alimentación naturalmente hipoalergénica, para clientes con mascotas sensibles, que evalúan la composición del alimento y no están obsesionados con el precio.',
  },
];

export const TIERS: Record<Tier, TierInfo> = Object.fromEntries(
  TIER_LIST.map((t) => [t.id, t])
) as Record<Tier, TierInfo>;

/** De la base de la pirámide hacia la cima */
export const TIER_ORDER: Tier[] = TIER_LIST.map((t) => t.id);
