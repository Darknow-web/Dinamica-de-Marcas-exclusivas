import type { Species } from './brands';

/**
 * Catálogo de venta cruzada de SuperPet.
 * Sirve para que el role play solo ofrezca productos que la cadena realmente vende.
 */
export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  species: Species[] | 'ambos';
  emoji: string;
  /** Con qué necesidades del cliente combina bien */
  pairsWith: string[];
  /** Argumento de venta en una línea */
  pitch: string;
}

const A = 'ambos' as const;

export const CATALOG: CatalogItem[] = [
  // ── Snacks ──
  { id: 'snack-dental', name: 'Snack dental', category: 'Snacks', species: A, emoji: '🦷',
    pairsWith: ['sarro', 'mal aliento', 'higiene bucal', 'cachorro'],
    pitch: 'Previene el sarro y refresca el aliento mientras lo entretiene.' },
  { id: 'snack-funcional', name: 'Snack funcional (articulaciones / peso / piel)', category: 'Snacks', species: A, emoji: '🍪',
    pairsWith: ['articulaciones', 'sobrepeso', 'piel', 'senior'],
    pitch: 'Refuerza el mismo beneficio del alimento en formato premio.' },
  { id: 'snack-entrenamiento', name: 'Snack de entrenamiento', category: 'Snacks', species: A, emoji: '🎓',
    pairsWith: ['cachorro', 'adiestramiento', 'conducta'],
    pitch: 'Porciones pequeñas para premiar sin desbalancear su dieta.' },
  { id: 'humedo', name: 'Alimento húmedo / lata', category: 'Alimento húmedo', species: A, emoji: '🥫',
    pairsWith: ['inapetencia', 'hidratación', 'cristales', 'senior', 'transición'],
    pitch: 'Suma hidratación y palatabilidad; ideal como topper en la transición.' },

  // ── Farmacia e higiene ──
  { id: 'antipulgas', name: 'Antipulgas y garrapatas', category: 'Farmacia', species: A, emoji: '🛡️',
    pairsWith: ['pulgas', 'rascado', 'paseos', 'parque', 'piel'],
    pitch: 'Protección mensual; la recomendación estándar del protocolo.' },
  { id: 'antiparasitario', name: 'Antiparasitario interno', category: 'Farmacia', species: A, emoji: '💊',
    pairsWith: ['desparasitación', 'cachorro', 'digestión'],
    pitch: 'Desparasitación periódica: sin parásitos el alimento sí rinde.' },
  { id: 'vitaminas', name: 'Vitaminas y suplementos', category: 'Farmacia', species: A, emoji: '🧴',
    pairsWith: ['senior', 'articulaciones', 'pelaje', 'recuperación'],
    pitch: 'Complementa el alimento cuando la mascota necesita un refuerzo.' },

  // ── Salud e higiene ──
  { id: 'shampoo', name: 'Shampoo según tipo de pelo', category: 'Higiene', species: A, emoji: '🧼',
    pairsWith: ['piel', 'pelaje', 'olor', 'baño'],
    pitch: 'Cuida la piel por fuera mientras el alimento la cuida por dentro.' },
  { id: 'cepillo', name: 'Cepillo / Furminator', category: 'Higiene', species: A, emoji: '🪮',
    pairsWith: ['muda', 'pelo', 'bolas de pelo', 'pelaje'],
    pitch: 'Reduce la caída de pelo en casa y las bolas de pelo.' },
  { id: 'toallitas', name: 'Toallitas húmedas', category: 'Higiene', species: A, emoji: '🧻',
    pairsWith: ['limpieza', 'paseos', 'cachorro'],
    pitch: 'Limpieza rápida entre baños.' },

  // ── Solo gato ──
  { id: 'arena', name: 'Arena sanitaria (TK Pet, KlinKat, Cat\'s Best)', category: 'Arena', species: ['gato'], emoji: '🏖️',
    pairsWith: ['olor', 'arenero', 'gato', 'orina'],
    pitch: 'Controla el olor y facilita ver cambios en la orina del gato.' },
  { id: 'arenero', name: 'Arenero y pala', category: 'Arena', species: ['gato'], emoji: '🧺',
    pairsWith: ['gato nuevo', 'arenero', 'cristales'],
    pitch: 'Un arenero limpio y accesible previene que retenga la orina.' },
  { id: 'fuente', name: 'Fuente de agua', category: 'Accesorios', species: ['gato'], emoji: '⛲',
    pairsWith: ['cristales', 'pH urinario', 'hidratación', 'riñón'],
    pitch: 'El agua en movimiento hace que el gato beba más: clave en problemas urinarios.' },
  { id: 'rascador', name: 'Rascador', category: 'Accesorios', species: ['gato'], emoji: '🪵',
    pairsWith: ['uñas', 'muebles', 'conducta', 'gato nuevo'],
    pitch: 'Salva los muebles y le da su espacio propio.' },

  // ── Accesorios ──
  { id: 'comedero', name: 'Comedero / bebedero', category: 'Accesorios', species: A, emoji: '🍽️',
    pairsWith: ['cachorro', 'mascota nueva', 'comida rápida'],
    pitch: 'Comedero adecuado a su tamaño; los lentos evitan que trague aire.' },
  { id: 'cama', name: 'Cama', category: 'Accesorios', species: A, emoji: '🛏️',
    pairsWith: ['senior', 'articulaciones', 'mascota nueva', 'descanso'],
    pitch: 'Descanso firme: importante cuando le cuesta levantarse.' },
  { id: 'transportadora', name: 'Transportadora', category: 'Accesorios', species: A, emoji: '🧳',
    pairsWith: ['veterinario', 'viaje', 'gato', 'mascota nueva'],
    pitch: 'Traslados seguros al veterinario, sin estrés.' },
  { id: 'collar', name: 'Collar, correa y placa', category: 'Accesorios', species: ['perro'], emoji: '🦮',
    pairsWith: ['paseos', 'cachorro', 'adiestramiento'],
    pitch: 'Paseo seguro y con identificación.' },
  { id: 'juguete', name: 'Juguete', category: 'Accesorios', species: A, emoji: '🎾',
    pairsWith: ['ansiedad', 'aburrimiento', 'cachorro', 'energía'],
    pitch: 'Canaliza su energía y previene conductas destructivas.' },

  // ── Servicios ──
  { id: 'grooming', name: 'Servicio de baño y grooming', category: 'Servicios', species: A, emoji: '✂️',
    pairsWith: ['pelaje', 'muda', 'olor', 'uñas'],
    pitch: 'Lo dejamos listo aquí mismo; se agenda en un minuto.' },
  { id: 'delivery', name: 'Delivery express', category: 'Servicios', species: A, emoji: '🛵',
    pairsWith: ['bolsa grande', 'sin auto', 'compra pesada'],
    pitch: 'Si la bolsa es pesada se la llevamos a casa el mismo día.' },
];

export const forSpecies = (s: Species) =>
  CATALOG.filter((c) => c.species === 'ambos' || (Array.isArray(c.species) && c.species.includes(s)));

export const catalogItem = (id: string) => CATALOG.find((c) => c.id === id);

/** Resumen compacto que se le pasa a la IA para que no invente productos */
export const catalogPrompt = (s: Species) =>
  forSpecies(s).map((c) => `- ${c.name} (${c.category}): ${c.pitch}`).join('\n');

/** Programa de fidelización vigente */
export const LOYALTY = {
  name: 'SuperPet Beneficios',
  how: 'El cliente escanea el QR que está en la zona de caja (o desde la web), se abre WhatsApp y ahí completa sus datos en un minuto.',
  perks: [
    'Cada compra desbloquea desafíos.',
    'Al completar un desafío se libera un cupón canjeable en tienda o en la web.',
    'Desafío de bienvenida: regalo para la mascota en compras desde S/19.',
  ],
  wrong: 'Pedirle el DNI, correo y teléfono a mano ya no es el procedimiento: hace perder tiempo y el cliente desconfía.',
};
