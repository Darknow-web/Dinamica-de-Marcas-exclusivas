export type Stage = 'cachorro' | 'joven' | 'adulto' | 'senior';
export type Size = 'pequeno' | 'mediano' | 'grande';

export interface Toy {
  id: string;
  img: string;
  name: string;
  category: string;
  stage: Stage;
}

export const STAGES: Record<Stage, { label: string; range: string; emoji: string; tip: string; color: string }> = {
  cachorro: { label: 'Cachorro', range: '0 – 6 meses', emoji: '🐶', color: '#FF8A3D', tip: 'Evitar juguetes demasiado duros que puedan dañar dientes o encías.' },
  joven:    { label: 'Joven',    range: '6 – 12 meses', emoji: '🦴', color: '#F2B705', tip: 'Los juegos de búsqueda y olfato ayudan a mejorar concentración y control de impulsos.' },
  adulto:   { label: 'Adulto',   range: '1 – 7 años',  emoji: '🐕', color: '#3FA34D', tip: 'Introduce juegos que desafíen su inteligencia y prevengan aburrimiento.' },
  senior:   { label: 'Senior',   range: '+ 7 años',    emoji: '🐾', color: '#5B8DEF', tip: 'Evita juguetes que requieran saltos o fuerza excesiva. La seguridad es prioritaria.' },
};

export const TOYS: Toy[] = [
  { id: 'blando-jirafa',        img: './toys/blando-jirafa.png',        name: 'Peluche jirafa',            category: 'Blandos',              stage: 'cachorro' },
  { id: 'blando-pollo',         img: './toys/blando-pollo.png',         name: 'Peluche pollo',             category: 'Blandos',              stage: 'cachorro' },
  { id: 'blando-zorro',         img: './toys/blando-zorro.png',         name: 'Peluche plano zorro',       category: 'Blandos',              stage: 'cachorro' },
  { id: 'mordedor-llama',       img: './toys/mordedor-llama.png',       name: 'Mordedor llama y cactus',   category: 'Mordedores blandos',   stage: 'cachorro' },
  { id: 'mordedor-dental-azul', img: './toys/mordedor-dental-azul.png', name: 'Set dental de dentición',   category: 'Mordedores blandos',   stage: 'cachorro' },
  { id: 'mordedor-hipo',        img: './toys/mordedor-hipo.png',        name: 'Mordedor hipopótamo',       category: 'Mordedores blandos',   stage: 'cachorro' },
  { id: 'cuerda-multicolor',    img: './toys/cuerda-multicolor.png',    name: 'Cuerda fina multicolor',    category: 'Cuerda',               stage: 'cachorro' },

  { id: 'rellenable-queso',     img: './toys/rellenable-queso.png',     name: 'Rellenable queso',          category: 'Juguetes rellenables', stage: 'joven' },
  { id: 'rellenable-oso',       img: './toys/rellenable-oso.png',       name: 'Rellenable oso de caucho',  category: 'Juguetes rellenables', stage: 'joven' },
  { id: 'lanzador-frisbee',     img: './toys/lanzador-frisbee.png',     name: 'Frisbee lanzador',          category: 'Lanzadores',           stage: 'joven' },
  { id: 'cuerda-avion',         img: './toys/cuerda-avion.png',         name: 'Cuerda avión',             category: 'Cuerdas',              stage: 'joven' },
  { id: 'interactivo-pata',     img: './toys/interactivo-pata.png',     name: 'Juego interactivo pata',    category: 'Juguetes interactivos',stage: 'joven' },
  { id: 'resistente-aro',       img: './toys/resistente-aro.png',       name: 'Aro resistente de caucho',  category: 'Resistentes',          stage: 'joven' },

  { id: 'pelotas-playbite',     img: './toys/pelotas-playbite.png',     name: 'Pelotas Play & Bite',       category: 'Pelotas',              stage: 'adulto' },
  { id: 'tira-afloja',          img: './toys/tira-afloja.png',          name: 'Cuerda tira y afloja',      category: 'Juegos de tira y afloja', stage: 'adulto' },
  { id: 'busqueda-pelota',      img: './toys/busqueda-pelota.png',      name: 'Pelota de búsqueda',        category: 'Juegos de búsqueda',   stage: 'adulto' },
  { id: 'hueso-natural',        img: './toys/hueso-natural.png',        name: 'Hueso natural',             category: 'Huesos naturales',     stage: 'adulto' },
  { id: 'deshidratado',         img: './toys/deshidratado.png',         name: 'Snack deshidratado',        category: 'Deshidratados',        stage: 'adulto' },
  { id: 'snuffle-mat',          img: './toys/snuffle-mat.png',          name: 'Alfombra olfativa',         category: 'Estimula la mente',    stage: 'adulto' },

  { id: 'rompecabezas',         img: './toys/rompecabezas.png',         name: 'Rompecabezas sencillo',     category: 'Rompecabezas sencillos', stage: 'senior' },
  { id: 'lickmat-pez',          img: './toys/lickmat-pez.png',          name: 'Lick mat pez',              category: 'Juguetes de olfato',   stage: 'senior' },
  { id: 'pelotas-suaves',       img: './toys/pelotas-suaves.png',       name: 'Pelotas suaves',            category: 'Pelotas suaves',       stage: 'senior' },
];

/** ¿Por qué son importantes los juguetes? (pág. 13 del material) */
export const TOY_IMPORTANCE = [
  { icon: '🏃', text: 'Favorecen el desarrollo físico y la coordinación.' },
  { icon: '🧠', text: 'Estimulan la mente y reducen el aburrimiento.' },
  { icon: '🤝', text: 'Fortalecen el vínculo entre el perro y su dueño.' },
  { icon: '🛋️', text: 'Previenen conductas destructivas y ansiedad por separación.' },
  { icon: '🐾', text: 'Ayudan a socializar al perro con otros animales y personas.' },
];

/** Tipos de juguetes y sus beneficios (pág. 17) */
export const TOY_TYPES: { type: string; benefit: string; icon: string }[] = [
  { type: 'Mordedores',           benefit: 'Alivian dentición, fortalecen mandíbula y reducen estrés.',      icon: '🦷' },
  { type: 'Pelotas',              benefit: 'Favorecen ejercicio físico, coordinación y juegos de búsqueda.', icon: '🎾' },
  { type: 'Juguetes interactivos',benefit: 'Estimulan inteligencia y habilidades de resolución de problemas.', icon: '🧩' },
  { type: 'Juguetes de cuerda',   benefit: 'Fortalecen dientes, encías y permiten juegos de tira y afloja.', icon: '🪢' },
  { type: 'Juguetes de olfato',   benefit: 'Fomentan exploración y reducen aburrimiento.',                   icon: '👃' },
];

/** ¿Cómo elegir juguetes según el tamaño del perro? (pág. 16) */
export const TOY_SIZES: Record<Size, { label: string; range: string; emoji: string; rules: string[]; examples: string }> = {
  pequeno: {
    label: 'Perros pequeños', range: '< 10 kg', emoji: '🐕‍🦺',
    rules: ['Juguetes ligeros y pequeños.', 'Evitar juguetes demasiado duros que puedan dañar dientes o encías.'],
    examples: 'Pelotas pequeñas, mordedores blandos, juguetes de cuerda fina.',
  },
  mediano: {
    label: 'Perros medianos', range: '10 – 25 kg', emoji: '🐩',
    rules: ['Juguetes resistentes pero manejables.'],
    examples: 'Mordedores de caucho duro, lanzadores medianos, rompecabezas de nivel intermedio.',
  },
  grande: {
    label: 'Perros grandes', range: '> 25 kg', emoji: '🐕',
    rules: ['Juguetes robustos y duraderos.', 'Evitar juguetes que puedan romperse y generar riesgo de ingestión.'],
    examples: 'Pelotas grandes y resistentes, mordedores de caucho reforzado, juguetes de cuerda gruesa.',
  },
};

/** Seguridad al elegir y usar juguetes (pág. 18) — mezcladas con distractores para el juego */
export const TOY_SAFETY: { text: string; safe: boolean }[] = [
  { text: 'Supervisar siempre los primeros juegos.', safe: true },
  { text: 'Evitar piezas pequeñas que puedan tragarse.', safe: true },
  { text: 'Revisar juguetes regularmente: desechar los dañados.', safe: true },
  { text: 'No usar juguetes humanos que puedan romperse fácilmente.', safe: true },
  { text: 'Mantener juguetes limpios para prevenir bacterias y hongos.', safe: true },
  { text: 'Dejar al cachorro solo con un juguete nuevo para que lo explore.', safe: false },
  { text: 'Reutilizar un juguete roto mientras todavía tenga partes útiles.', safe: false },
  { text: 'Darle una botella de plástico dura como mordedor.', safe: false },
  { text: 'Usar pelotas de tenis humanas para perros grandes todo el día.', safe: false },
  { text: 'Lavar los juguetes solo cuando se vean muy sucios.', safe: false },
];
