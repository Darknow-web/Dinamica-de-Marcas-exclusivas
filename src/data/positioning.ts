import type { Species } from './brands';

/** Columnas de la lámina "Posicionamiento" (alimento seco perro / gato) */
export type Slot =
  | 'economica' | 'basica' | 'premium' | 'superpremium' | 'razas'
  | 'natural-basico' | 'sin-cereales' | 'wild' | 'medicado';

export interface SlotInfo {
  id: Slot;
  label: string;
  /** Bloque superior al que pertenece la columna */
  group: 'Económica' | 'Básica' | 'Avanzado' | 'Natural' | 'Medicado';
  /** Marcas nuestras que ocupan la casilla (ids de brands.ts, sin sufijo de especie) */
  ours: Partial<Record<Species, string[]>>;
  /** Marcas de proveedor con las que competimos en esa casilla */
  rivals: Partial<Record<Species, string[]>>;
}

export const SLOTS: SlotInfo[] = [
  {
    id: 'economica', label: 'Económica', group: 'Económica',
    ours: { perro: [], gato: [] },
    rivals: {
      perro: ['Thor', 'Pedigree', 'Nutrican', 'Mimaskot'],
      gato: ['Friskies', 'Super Cat', 'Whiskas'],
    },
  },
  {
    id: 'basica', label: 'Básica', group: 'Básica',
    ours: { perro: ['salvaje'], gato: ['salvaje'] },
    rivals: {
      perro: ['Dog Chow', 'Ricocan'],
      gato: ['Cat Chow', 'Ricocat', 'Purina One'],
    },
  },
  {
    id: 'premium', label: 'Premium', group: 'Avanzado',
    ours: { perro: ['xtreme'], gato: ['xtreme'] },
    rivals: {
      perro: ['Canbo', 'Old Prince', 'Mio Cane', 'Sportmix', 'Excellent', 'Brit'],
      gato: ['Canbo', 'Mio Gatto', 'Gran Plus', 'Matisse', 'Brit'],
    },
  },
  {
    id: 'superpremium', label: 'Super Premium', group: 'Avanzado',
    ours: { perro: ['nath'], gato: ['nath'] },
    rivals: {
      perro: ['1st Choice', 'Naturalis', 'Pro Plan', 'Hills Science Diet', 'Nutra Nuggets', 'Equilíbrio', 'Nutram'],
      gato: ['1st Choice', 'Naturalis', 'Pro Plan', 'Hills Science Diet', 'Nutra Nuggets', 'Equilíbrio', 'Advance', 'Nutram'],
    },
  },
  {
    id: 'razas', label: 'Razas', group: 'Avanzado',
    ours: { perro: [], gato: [] },
    rivals: { perro: ['Royal Canin'], gato: ['Royal Canin'] },
  },
  {
    id: 'natural-basico', label: 'Natural Básico', group: 'Natural',
    ours: { perro: ['zilla', 'pure'], gato: ['zilla', 'pure'] },
    rivals: {
      perro: ['N&D', 'Belcando', 'Oven-Baked Tradition'],
      gato: ['N&D', 'Leonardo', 'Oven-Baked Tradition'],
    },
  },
  {
    id: 'sin-cereales', label: 'Sin Cereales', group: 'Natural',
    ours: { perro: ['pure'], gato: ['pure'] },
    rivals: {
      perro: ['Earthborn', 'Bravery', "Dr. Clauder's", 'Taste of the Wild'],
      gato: ['Earthborn', 'Bravery', "Dr. Clauder's", 'Taste of the Wild'],
    },
  },
  {
    id: 'wild', label: 'Wild', group: 'Natural',
    ours: { perro: ['core', 'wild'], gato: ['core', 'wild'] },
    rivals: { perro: ['Acana', 'Orijen'], gato: ['Acana', 'Orijen'] },
  },
  {
    id: 'medicado', label: 'Medicado', group: 'Medicado',
    ours: { perro: ['nath'], gato: ['nath'] },
    rivals: {
      perro: ['Vet Life', 'Holliday', 'Hills Prescription Diet', 'Equilíbrio', 'Pro Plan Veterinary Diets'],
      gato: ['Vet Life', 'Holliday', 'Hills Prescription Diet', 'Equilíbrio', 'Pro Plan Veterinary Diets'],
    },
  },
];

export const SLOT_ORDER: Slot[] = SLOTS.map((s) => s.id);
export const slotById = (id: Slot) => SLOTS.find((s) => s.id === id)!;
