export type Tier = 'mainstream' | 'premium' | 'superpremium' | 'natural' | 'holistico';
export type Species = 'perro' | 'gato' | 'ambos';

export interface Pair {
  /** Característica / ingrediente (columna izquierda del material) */
  feature: string;
  /** Beneficio correspondiente (columna derecha del material) */
  benefit: string;
  /** Emoji de apoyo visual */
  icon: string;
}

export interface Brand {
  id: string;
  name: string;
  tier: Tier;
  species: Species;
  tagline: string;
  color: string;
  color2: string;
  logo: string;
  /** true si el logotipo es de tinta clara y necesita fondo oscuro para verse */
  logoOnDark: boolean;
  product: string;
  presentations: string[];
  pairs: Pair[];
}

export const TIERS: Record<Tier, { label: string; order: number; color: string; text: string; desc: string }> = {
  mainstream:   { label: 'Mainstream',    order: 1, color: '#FFE699', text: '#3B2E00', desc: 'La base de la pirámide. Buena nutrición a precio accesible.' },
  premium:      { label: 'Premium',       order: 2, color: '#2E5496', text: '#FFFFFF', desc: 'Fórmulas completas y balanceadas con proteína fresca.' },
  superpremium: { label: 'Super Premium', order: 3, color: '#BCD6ED', text: '#12283F', desc: 'Nutrición científica avanzada, con foco en salud y prevención.' },
  natural:      { label: 'Natural',       order: 4, color: '#BE9000', text: '#FFFFFF', desc: 'Ingredientes naturales, dietas sanas y equilibradas.' },
  holistico:    { label: 'Holístico',     order: 5, color: '#A39E8B', text: '#FFFFFF', desc: 'La cima: alimentación integral, sin granos y de máxima calidad.' },
};

export const BRANDS: Brand[] = [
  {
    id: 'salvaje',
    name: 'SALVAJE',
    tier: 'mainstream',
    species: 'perro',
    tagline: 'Fuente natural de energía que ayuda a mejorar su salud digestiva',
    color: '#3A4750',
    color2: '#8A8172',
    logo: './brands/salvaje.png',
    logoOnDark: false,
    product: './products/salvaje.jpg',
    presentations: [
      'Salvaje Base Adulto con Pollo — 15 kg',
      'Salvaje Base Adulto con Cordero — 15 kg',
      'Salvaje Base Adulto con Salmón — 15 kg',
      'Salvaje Base Adulto Esterilizado — 12 kg',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína deshidratada', benefit: 'Digestibilidad', icon: '🥩' },
      { feature: 'Aceite de pescado', benefit: 'Salud de la piel y saborizante natural', icon: '🐟' },
      { feature: 'Tocoferoles', benefit: 'Conservante natural', icon: '🅴' },
      { feature: 'Pulpa de manzana', benefit: 'Aporte de fibra', icon: '🍎' },
      { feature: 'Cebada', benefit: 'Aporta vitalidad', icon: '🌾' },
      { feature: 'Levadura de cerveza', benefit: 'Refuerzo del sistema inmunitario', icon: '🍺' },
    ],
  },
  {
    id: 'dogxtreme',
    name: 'DOGXTREME',
    tier: 'premium',
    species: 'perro',
    tagline: 'Xtreme Taste, Xtreme Nutrition · 20% carne',
    color: '#10577F',
    color2: '#3E8FBF',
    logo: './brands/dogxtreme.png',
    logoOnDark: true,
    product: './products/dogxtreme.jpg',
    presentations: [
      'Chicken with Rice — 12 kg',
      'Lamb with Rice — 12 kg',
      'Salmon & Brown Rice — 12 kg',
      'Dental Stick (snack)',
      'Bites (snack)',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Aceite de salmón', benefit: 'Salud de la piel y el pelaje', icon: '🐠' },
      { feature: 'Yucca Shidiguera', benefit: 'Reduce el olor en heces', icon: '🌵' },
      { feature: 'Pulpa de remolacha', benefit: 'Mejora la absorción de los nutrientes y la salud digestiva', icon: '🫒' },
      { feature: 'Tocoferoles', benefit: 'Aporte de antioxidantes', icon: '🅴' },
      { feature: 'Cebada', benefit: 'Aporta vitalidad', icon: '🌾' },
    ],
  },
  {
    id: 'catxtreme',
    name: 'CATXTREME',
    tier: 'premium',
    species: 'gato',
    tagline: 'Complete & Balanced Formula · Contiene taurina',
    color: '#8E2B22',
    color2: '#D5622F',
    logo: './brands/catxtreme.png',
    logoOnDark: true,
    product: './products/catxtreme.jpg',
    presentations: [
      'Chicken with Rice — Adult & Kitten 1.5 kg',
      'Chicken with Rice — Adult Sterilized 2.5 kg',
      'Salmon & Whole Wheat — Adult Sterilized 2.5 kg',
      'Salmon & Whole Wheat — Adult 1.5 kg',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Taurina', benefit: 'Cuidado del corazón y vista', icon: '❤️' },
      { feature: 'Cebada', benefit: 'Aporta vitalidad', icon: '🌾' },
      { feature: 'Yucca shidiguera', benefit: 'Reduce el olor en heces', icon: '🌵' },
      { feature: 'Levadura de cerveza', benefit: 'Refuerzo del sistema inmunitario', icon: '🍺' },
      { feature: 'Pulpa achicori', benefit: 'Fibra prebiótica que promueve la salud digestiva', icon: '🌿' },
    ],
  },
  {
    id: 'nath',
    name: 'NATH',
    tier: 'superpremium',
    species: 'ambos',
    tagline: 'Scientific Health Nutrition · Immune Boost, veterinary approved',
    color: '#1F4E79',
    color2: '#7FB0DA',
    logo: './brands/nath.png',
    logoOnDark: false,
    product: './products/nath.jpg',
    presentations: [
      'Adult Maxi Chicken & Brown Rice — 12 kg',
      'Puppy Mini Chicken & Brown Rice — 3 kg',
      'Kitten Chicken & Rice',
      'Línea perro y gato con Immune Boost',
    ],
    pairs: [
      { feature: 'Polifenoles del té verde', benefit: 'Cuidan el ADN y las neuronas de la mascota', icon: '🍵' },
      { feature: 'Proteínas hidrolizadas', benefit: 'Fácil digestión y reducir alergias', icon: '🧪' },
      { feature: 'Immune Boost', benefit: 'Reforzar su sistema inmunológico', icon: '🛡️' },
      { feature: 'Glucosamina y condroitina', benefit: 'Mantenimiento de las articulaciones', icon: '🦴' },
      { feature: 'Gatos: DL-metionina', benefit: 'Controlar el pH urinario y prevenir la aparición de cristales', icon: '💧' },
      { feature: 'Gatos: L-carnitina', benefit: 'Estimula la conversión de grasa en energía', icon: '⚡' },
    ],
  },
  {
    id: 'dogzilla',
    name: 'DOGZILLA',
    tier: 'natural',
    species: 'perro',
    tagline: 'El poder de una dieta natural, sana y equilibrada',
    color: '#0F7B79',
    color2: '#39B2AF',
    logo: './brands/dogzilla.png',
    logoOnDark: false,
    product: './products/dogzilla.jpg',
    presentations: [
      'Chicken & Rice — Adult Small Breeds 3 kg',
      'Lamb & Rice — Adult All Breeds',
      'Chicken & Rice — Puppy All Breeds 2 kg',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Aceite de pollo', benefit: 'Saborizante natural', icon: '🧴' },
      { feature: 'Taurina', benefit: 'Cuidado del corazón y vista', icon: '❤️' },
      { feature: 'Aceite de pescado', benefit: 'Salud de la piel y el pelaje', icon: '🐟' },
      { feature: 'Condroitina y glucosamina', benefit: 'Mantenimiento de las articulaciones', icon: '🦴' },
      { feature: 'Pulpa de remolacha', benefit: 'Mejora la absorción de los nutrientes y la salud digestiva', icon: '🫒' },
    ],
  },
  {
    id: 'catzilla',
    name: 'CATZILLA',
    tier: 'natural',
    species: 'gato',
    tagline: 'El poder de una dieta natural, sana y equilibrada',
    color: '#C96F73',
    color2: '#E8A6A8',
    logo: './brands/catzilla.png',
    logoOnDark: true,
    product: './products/catzilla.jpg',
    presentations: [
      'Fresh Chicken — Kitten 2 kg',
      'Fresh Chicken — Adult',
      'Fresh Salmon — Adult 6 kg',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Aceite de pescado', benefit: 'Salud de la piel y saborizante natural', icon: '🐟' },
      { feature: 'Pulpa de remolacha', benefit: 'Mejora la absorción de los nutrientes y la salud digestiva', icon: '🫒' },
      { feature: 'Yucca shidiguera', benefit: 'Reduce el olor en heces', icon: '🌵' },
      { feature: 'Prebiótico: Inulina', benefit: 'Favorecer la salud intestinal', icon: '🌱' },
      { feature: 'DL-metionina', benefit: 'Controlar el pH urinario y prevenir la aparición de cristales', icon: '💧' },
    ],
  },
  {
    id: 'pure',
    name: 'TRUE ORIGINS PURE',
    tier: 'natural',
    species: 'ambos',
    tagline: 'Back to the origins of nature',
    color: '#C85C22',
    color2: '#EFA275',
    logo: './brands/pure.png',
    logoOnDark: false,
    product: './products/pure.jpg',
    presentations: [
      'Original Chicken & Rice',
      'Original Lamb & Pear',
      'No Grain Salmon & Tuna',
      'Beef & Pear',
      'Turkey Bone Broth (lata)',
      'Líneas Puppy · Adult · Cat',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Aceite de salmón', benefit: 'Salud de la piel y saborizante natural', icon: '🐠' },
      { feature: 'Taurina', benefit: 'Cuidado del corazón y vista', icon: '❤️' },
      { feature: 'Pulpa de remolacha', benefit: 'Mejora la absorción de los nutrientes y la salud digestiva', icon: '🫒' },
      { feature: 'Yucca shidiguera', benefit: 'Reduce el olor en heces', icon: '🌵' },
      { feature: 'Frutas y verduras deshidratadas', benefit: 'Aporte de vitaminas y minerales', icon: '🥕' },
    ],
  },
  {
    id: 'wild',
    name: 'TRUE ORIGINS WILD',
    tier: 'holistico',
    species: 'ambos',
    tagline: 'Fresh prepared · 99% natural',
    color: '#1D5A2D',
    color2: '#6BA872',
    logo: './brands/wild.png',
    logoOnDark: false,
    product: './products/wild.jpg',
    presentations: [
      'Ocean River — Fresh prepared Tuna',
      'Country Water — Fresh prepared Chicken & Salmon',
      'Fenlands — Fresh prepared Wild Boar 3 kg',
      'Sardine soft catch (lata)',
      'Duck soft catch (lata)',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Aceite de salmón', benefit: 'Salud de la piel y saborizante natural', icon: '🐠' },
      { feature: 'Prebióticos', benefit: 'Estimulación de la microflora intestinal', icon: '🌱' },
      { feature: 'Frutas y verduras deshidratadas', benefit: 'Aporte de vitaminas y minerales', icon: '🥕' },
      { feature: 'Garbanzos', benefit: 'Fortalecer los huesos', icon: '🫘' },
      { feature: 'Yucca shidiguera', benefit: 'Reduce olor en heces', icon: '🌵' },
    ],
  },
  {
    id: 'core',
    name: 'WELLNESS CORE',
    tier: 'holistico',
    species: 'ambos',
    tagline: 'Alimentación Natural · Grain Free · Protein Rich',
    color: '#E8611D',
    color2: '#0F5E8C',
    logo: './brands/core.png',
    logoOnDark: false,
    product: './products/core.jpg',
    presentations: [
      'Dog Adult Original',
      'Dog Adult Ocean',
      'Dog Adult Lamb',
      'Cat Adult Ocean',
      'Cat Adult Original',
    ],
    pairs: [
      { feature: 'Primer ingrediente proteína fresca', benefit: 'Palatabilidad', icon: '🍗' },
      { feature: 'Prebióticos y probióticos', benefit: 'Mejorar la digestión y fortalece el sistema inmunológico', icon: '🦠' },
      { feature: 'Aceite de salmón', benefit: 'Salud de la piel y saborizante natural', icon: '🐠' },
      { feature: 'Pulpa de remolacha', benefit: 'Mejora la absorción de los nutrientes y la salud digestiva', icon: '🫒' },
      { feature: 'Frutas y verduras deshidratadas', benefit: 'Aporte de vitaminas y minerales', icon: '🥕' },
      { feature: 'Glucosamina y condroitina', benefit: 'Mantenimiento de las articulaciones', icon: '🦴' },
    ],
  },
];

export const brandById = (id: string) => BRANDS.find((b) => b.id === id)!;
export const brandsByTier = (t: Tier) => BRANDS.filter((b) => b.tier === t);
