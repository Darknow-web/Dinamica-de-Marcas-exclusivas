import type { Tier } from './tiers';
import type { Slot } from './positioning';

export type Species = 'perro' | 'gato';

export interface Pair {
  /** Ingrediente / característica (columna izquierda del material) */
  feature: string;
  /** Beneficio correspondiente (columna derecha) */
  benefit: string;
  icon: string;
}

export interface Brand {
  /** id único de la ficha: `${family}-${species}` */
  id: string;
  /** familia de marca, compartida entre perro y gato */
  family: string;
  name: string;
  species: Species;
  tier: Tier;
  slots: Slot[];
  tagline: string;
  /** Color de marca — se usa de fondo detrás del logotipo */
  color: string;
  /** Color claro de apoyo (degradados) */
  color2: string;
  logo: string;
  /**
   * Tinta del logotipo. 'dark' = logo oscuro, va sobre placa blanca.
   * 'light' = logo blanco, necesita placa oscura o desaparece.
   */
  logoInk: 'light' | 'dark';
  /** Color de la placa cuando el logotipo es de tinta blanca */
  plate?: string;
  product: string;
  presentations: string[];
  pairs: Pair[];
}

const P = (feature: string, benefit: string, icon: string): Pair => ({ feature, benefit, icon });

export const BRANDS: Brand[] = [
  /* ───────────────────────── MAINSTREAM ───────────────────────── */
  {
    id: 'salvaje-perro', family: 'salvaje', name: 'SALVAJE', species: 'perro',
    tier: 'mainstream', slots: ['basica'],
    tagline: 'Fuente natural de energía que ayuda a mejorar su salud digestiva',
    color: '#1D4C63', color2: '#5C8AA6',
    logo: './brands/salvaje.png', logoInk: 'dark', product: './products/salvaje-perro.jpg',
    presentations: ['15 kg'],
    pairs: [
      P('Primer ingrediente proteína deshidratada', 'Digestibilidad', '🥩'),
      P('Aceite de pescado', 'Salud de la piel y saborizante natural', '🐟'),
      P('Tocoferoles', 'Conservante natural', '🅔'),
      P('Pulpa de manzana', 'Aporte de fibra', '🍎'),
      P('Cebada', 'Aporta vitalidad', '🌾'),
      P('Levadura de cerveza', 'Refuerzo del sistema inmunitario', '🍺'),
    ],
  },
  {
    id: 'salvaje-gato', family: 'salvaje', name: 'SALVAJE BASE', species: 'gato',
    tier: 'mainstream', slots: ['basica'],
    tagline: 'Fuente natural de energía que ayuda a mejorar su salud digestiva',
    color: '#1D4C63', color2: '#5C8AA6',
    logo: './brands/salvaje.png', logoInk: 'dark', product: './products/salvaje-gato.jpg',
    presentations: ['12 kg'],
    pairs: [
      P('Primer ingrediente proteína deshidratada', 'Digestibilidad', '🥩'),
      P('Aceite de pescado', 'Salud de la piel y saborizante natural', '🐟'),
      P('Tocoferoles', 'Conservante natural', '🅔'),
      P('Guisantes', 'Favorece la digestión y fortalece su sistema inmunitario de forma natural', '🫛'),
      P('Cebada', 'Aporta vitalidad', '🌾'),
      P('Taurina', 'Beneficiosa para el funcionamiento del sistema cardiaco', '❤️'),
    ],
  },

  /* ───────────────────────── PREMIUM ───────────────────────── */
  {
    id: 'xtreme-perro', family: 'xtreme', name: 'DOGXTREME', species: 'perro',
    tier: 'premium', slots: ['premium'],
    tagline: 'Xtreme Taste, Xtreme Nutrition · 20% carne',
    color: '#0E5273', color2: '#3E8FBF',
    logo: './brands/dogxtreme.png', logoInk: 'light', product: './products/xtreme-perro.jpg',
    presentations: ['3 kg', '12 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Aceite de salmón', 'Salud de la piel y el pelaje', '🐠'),
      P('Yucca Shidiguera', 'Reduce el olor en heces', '🌵'),
      P('Pulpa de remolacha', 'Mejora la absorción de los nutrientes y la salud digestiva', '🫒'),
      P('Tocoferoles', 'Aporte de antioxidantes', '🅔'),
      P('Cebada', 'Aporta vitalidad', '🌾'),
    ],
  },
  {
    id: 'xtreme-gato', family: 'xtreme', name: 'CATXTREME', species: 'gato',
    tier: 'premium', slots: ['premium'],
    tagline: 'Complete & Balanced Formula · Contiene taurina',
    color: '#8E2B22', color2: '#D5622F',
    logo: './brands/catxtreme.png', logoInk: 'light', product: './products/xtreme-gato.jpg',
    presentations: ['1.5 kg', '2.5 kg', '6 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Taurina', 'Cuidado del corazón y vista', '❤️'),
      P('Cebada', 'Aporta vitalidad', '🌾'),
      P('Yucca shidiguera', 'Reduce el olor en heces', '🌵'),
      P('Levadura de cerveza', 'Refuerzo del sistema inmunitario', '🍺'),
      P('Pulpa achicori', 'Fibra prebiótica que promueve la salud digestiva', '🌿'),
    ],
  },

  /* ───────────────────────── SUPER PREMIUM ───────────────────────── */
  {
    id: 'nath-perro', family: 'nath', name: 'NATH', species: 'perro',
    tier: 'superpremium', slots: ['superpremium', 'medicado'],
    tagline: 'Scientific Health Nutrition · Immune Boost, veterinary approved',
    color: '#1F4E79', color2: '#7FB0DA',
    logo: './brands/nath.png', logoInk: 'dark', product: './products/nath-perro.jpg',
    presentations: ['400 g', '3 kg', '12 kg'],
    pairs: [
      P('Polifenoles del té verde', 'Cuidan el ADN y las neuronas de la mascota', '🍵'),
      P('Proteínas hidrolizadas', 'Fácil digestión y reducir alergias', '🧪'),
      P('Immune Boost', 'Reforzar su sistema inmunológico', '🛡️'),
      P('Glucosamina y condroitina', 'Mantenimiento de las articulaciones', '🦴'),
      P('Aceite de salmón', 'Salud de la piel y el pelaje', '🐠'),
      P('Arroz integral', 'Aporte de fibra', '🌾'),
    ],
  },
  {
    id: 'nath-gato', family: 'nath', name: 'NATH', species: 'gato',
    tier: 'superpremium', slots: ['superpremium', 'medicado'],
    tagline: 'Scientific Health Nutrition · Immune Boost, veterinary approved',
    color: '#1F4E79', color2: '#7FB0DA',
    logo: './brands/nath.png', logoInk: 'dark', product: './products/nath-gato.jpg',
    presentations: ['400 g', '2 kg', '4 kg', '10 kg'],
    pairs: [
      P('Polifenoles del té verde', 'Cuidan el ADN y las neuronas de la mascota', '🍵'),
      P('Proteínas hidrolizadas', 'Fácil digestión y reducir alergias', '🧪'),
      P('Immune Boost', 'Reforzar su sistema inmunológico', '🛡️'),
      P('Aceite de salmón', 'Salud de la piel y el pelaje', '🐠'),
      P('DL-metionina', 'Controlar el pH urinario y prevenir la aparición de cristales', '💧'),
      P('L-carnitina', 'Estimula la conversión de grasa en energía', '⚡'),
    ],
  },

  /* ───────────────────────── NATURAL ───────────────────────── */
  {
    id: 'zilla-perro', family: 'zilla', name: 'DOGZILLA', species: 'perro',
    tier: 'natural', slots: ['natural-basico'],
    tagline: 'El poder de una dieta natural, sana y equilibrada',
    color: '#0F7B79', color2: '#39B2AF',
    logo: './brands/dogzilla.png', logoInk: 'dark', product: './products/zilla-perro.jpg',
    presentations: ['3 kg', '12 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Aceite de pollo', 'Saborizante natural', '🧴'),
      P('Taurina', 'Cuidado del corazón y vista', '❤️'),
      P('Aceite de pescado', 'Salud de la piel y el pelaje', '🐟'),
      P('Condroitina y glucosamina', 'Mantenimiento de las articulaciones', '🦴'),
      P('Pulpa de remolacha', 'Mejora la absorción de los nutrientes y la salud digestiva', '🫒'),
    ],
  },
  {
    id: 'zilla-gato', family: 'zilla', name: 'CATZILLA', species: 'gato',
    tier: 'natural', slots: ['natural-basico'],
    tagline: 'El poder de una dieta natural, sana y equilibrada',
    color: '#C25E64', color2: '#E8A6A8',
    logo: './brands/catzilla.png', logoInk: 'light', plate: '#96393F', product: './products/zilla-gato.jpg',
    presentations: ['2 kg', '6 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Aceite de pescado', 'Salud de la piel y saborizante natural', '🐟'),
      P('Pulpa de remolacha', 'Mejora la absorción de los nutrientes y la salud digestiva', '🫒'),
      P('Yucca shidiguera', 'Reduce el olor en heces', '🌵'),
      P('Prebiótico: Inulina', 'Favorecer la salud intestinal', '🌱'),
      P('DL-metionina', 'Controlar el pH urinario y prevenir la aparición de cristales', '💧'),
    ],
  },
  {
    id: 'pure-perro', family: 'pure', name: 'TRUE ORIGINS PURE', species: 'perro',
    tier: 'natural', slots: ['natural-basico', 'sin-cereales'],
    tagline: 'Naturaleza en estado puro · Made with natural ingredients',
    color: '#C25A20', color2: '#EFA275',
    logo: './brands/pure.png', logoInk: 'dark', product: './products/pure-perro.jpg',
    presentations: ['500 g', '3 kg', '12 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Aceite de salmón', 'Salud de la piel y saborizante natural', '🐠'),
      P('Achicori', 'Cuidado del corazón y vista', '🌿'),
      P('Glucosamina y condroitina', 'Mejora la absorción de los nutrientes y la salud digestiva', '🦴'),
      P('Yucca shidiguera', 'Reduce el olor en heces', '🌵'),
      P('Frutas y verduras deshidratadas', 'Aporte de vitaminas y minerales', '🥕'),
    ],
  },
  {
    id: 'pure-gato', family: 'pure', name: 'TRUE ORIGINS PURE', species: 'gato',
    tier: 'natural', slots: ['natural-basico', 'sin-cereales'],
    tagline: 'Naturaleza en estado puro · Made with natural ingredients',
    color: '#C25A20', color2: '#EFA275',
    logo: './brands/pure.png', logoInk: 'dark', product: './products/pure-gato.jpg',
    presentations: ['500 g', '2 kg', '6 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Aceite de salmón', 'Salud de la piel y saborizante natural', '🐠'),
      P('Taurina', 'Cuidado del corazón y vista', '❤️'),
      P('Pulpa de remolacha', 'Mejora la absorción de los nutrientes y la salud digestiva', '🫒'),
      P('Yucca shidiguera', 'Reduce el olor en heces', '🌵'),
      P('Frutas y verduras deshidratadas', 'Aporte de vitaminas y minerales', '🥕'),
    ],
  },

  /* ───────────────────────── HOLÍSTICO ───────────────────────── */
  {
    id: 'wild-perro', family: 'wild', name: 'TRUE ORIGINS WILD', species: 'perro',
    tier: 'holistico', slots: ['wild'],
    tagline: 'Naturaleza en estado salvaje · Made with natural ingredients',
    color: '#1D5A2D', color2: '#6BA872',
    logo: './brands/wild.png', logoInk: 'dark', product: './products/wild-perro.jpg',
    presentations: ['500 g', '3 kg', '12 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca y deshidratada', 'Palatabilidad', '🍗'),
      P('Aceite de salmón', 'Salud de la piel y saborizante natural', '🐠'),
      P('Prebióticos', 'Estimulación de la microflora intestinal', '🌱'),
      P('Frutas y verduras deshidratadas', 'Aporte de vitaminas y minerales', '🥕'),
      P('Cáscara de crustáceos', 'Fortalecer los huesos', '🦐'),
      P('Yucca shidiguera', 'Reduce olor en heces', '🌵'),
    ],
  },
  {
    id: 'wild-gato', family: 'wild', name: 'TRUE ORIGINS WILD', species: 'gato',
    tier: 'holistico', slots: ['wild'],
    tagline: 'Naturaleza en estado salvaje · Made with natural ingredients',
    color: '#1D5A2D', color2: '#6BA872',
    logo: './brands/wild.png', logoInk: 'dark', product: './products/wild-gato.jpg',
    presentations: ['500 g', '2 kg', '6 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca y deshidratada', 'Palatabilidad', '🍗'),
      P('Aceite de salmón', 'Salud de la piel y saborizante natural', '🐠'),
      P('Prebióticos', 'Estimulación de la microflora intestinal', '🌱'),
      P('Frutas y verduras deshidratadas', 'Aporte de vitaminas y minerales', '🥕'),
      P('Huevo hidrolizado', 'Facilita una digestión ultrarrápida y nutre intensamente músculos, articulaciones, piel y pelaje', '🥚'),
      P('Yucca shidiguera', 'Reduce olor en heces', '🌵'),
    ],
  },
  {
    id: 'core-perro', family: 'core', name: 'WELLNESS CORE', species: 'perro',
    tier: 'holistico', slots: ['wild'],
    tagline: 'El bienestar empieza con CORE · Natural · Grain Free · Protein Rich',
    color: '#A8461A', color2: '#E8834A',
    logo: './brands/core.png', logoInk: 'light', product: './products/core-perro.jpg',
    presentations: ['1.75 kg', '10 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca y deshidratada', 'Palatabilidad', '🍗'),
      P('Prebióticos y probióticos', 'Mejorar la digestión y fortalece el sistema inmunológico', '🦠'),
      P('Alverja', 'Excelente fuente de proteínas y fibra', '🫛'),
      P('Pulpa de remolacha', 'Mejora la absorción de los nutrientes y la salud digestiva', '🫒'),
      P('Frutas y verduras deshidratadas', 'Aporte de vitaminas y minerales', '🥕'),
      P('Glucosamina y condroitina', 'Mantenimiento de las articulaciones', '🦴'),
    ],
  },
  {
    id: 'core-gato', family: 'core', name: 'WELLNESS CORE', species: 'gato',
    tier: 'holistico', slots: ['wild'],
    tagline: 'El bienestar empieza con CORE · Natural · Grain Free · Protein Rich',
    color: '#A8461A', color2: '#E8834A',
    logo: './brands/core.png', logoInk: 'light', product: './products/core-gato.jpg',
    presentations: ['1.75 kg', '4 kg'],
    pairs: [
      P('Primer ingrediente proteína fresca', 'Palatabilidad', '🍗'),
      P('Prebióticos y probióticos', 'Mejorar la digestión y fortalece el sistema inmunológico', '🦠'),
      P('Aceite de salmón', 'Salud de la piel y saborizante natural', '🐠'),
      P('Pulpa de remolacha', 'Mejora la absorción de los nutrientes y la salud digestiva', '🫒'),
      P('Frutas y verduras deshidratadas', 'Aporte de vitaminas y minerales', '🥕'),
      P('Yucca Schidigeda', 'Reduce olor en heces', '🌵'),
    ],
  },
];

export const brandById = (id: string) => BRANDS.find((b) => b.id === id)!;
export const bySpecies = (s: Species) => BRANDS.filter((b) => b.species === s);
export const byTier = (t: Tier, s?: Species) =>
  BRANDS.filter((b) => b.tier === t && (!s || b.species === s));
export const familyName = (family: string) =>
  BRANDS.filter((b) => b.family === family).map((b) => b.name).join(' / ');

export const SPECIES_LABEL: Record<Species, string> = { perro: 'Perro', gato: 'Gato' };
export const SPECIES_EMOJI: Record<Species, string> = { perro: '🐶', gato: '🐱' };
