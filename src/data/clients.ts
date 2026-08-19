import type { Species } from './brands';

export type Mood = 'neutral' | 'contento' | 'dudoso' | 'molesto' | 'convencido';

export interface ClientCase {
  id: string;
  name: string;
  avatar: string;
  /** Dificultad del caso */
  level: 1 | 2 | 3;
  species: Species;
  pet: string;
  /** Lo primero que dice al entrar. El colaborador aún no sabe nada más. */
  opening: string;
  /** Personalidad, guía el tono de las respuestas */
  personality: string;
  /** La necesidad real: solo aparece si el colaborador indaga bien */
  hiddenNeed: string;
  /** Datos que el colaborador debe sacar indagando */
  facts: string[];
  /** Lo que el cliente va soltando, en primera persona, a medida que lo indagan bien */
  reveals: string[];
  budget: string;
  /** Marca correcta (id de brands.ts) */
  bestBrand: string;
  /** Alternativa aceptable */
  altBrand?: string;
  /** Ventas cruzadas esperadas (ids de catalog.ts) */
  crossSell: string[];
  /** Errores que hunden el caso */
  traps: string[];
  /** Objeciones que va a lanzar, en orden */
  objections: { say: string; handle: string }[];
  /** Evento de servicio que interrumpe la atención */
  incident?: { at: number; text: string; right: string };
}

export const CASES: ClientCase[] = [
  {
    id: 'rosa', name: 'Sra. Rosa', avatar: '👩', level: 1, species: 'perro',
    pet: 'Mestizo adulto de 18 kg, 4 años',
    opening: 'Buenas… ¿tienen comida para perro? La que le doy le está cayendo mal.',
    personality: 'Amable pero apurada. Habla poco si no le preguntan.',
    hiddenNeed: 'Heces muy olorosas y blandas, y se rasca bastante. Come una marca económica de bodega.',
    facts: ['Qué mascota y raza', 'Edad y peso', 'Qué come hoy', 'Cómo son sus heces y su piel'],
    reveals: [
      'Es un mestizo, tiene como 4 años. Pesa harto, unos 18 kilos.',
      'Le doy una comida que venden en la bodega de la esquina, no me acuerdo la marca.',
      'Lo que pasa es que sus popós huelen horrible y salen blanditas. Y se rasca todo el día, pobrecito.',
    ],
    budget: 'Media. Puede subir de categoría si entiende el porqué.',
    bestBrand: 'xtreme-perro', altBrand: 'zilla-perro',
    crossSell: ['antiparasitario', 'snack-dental'],
    traps: ['Ofrecerle alimento de gato', 'Recomendar sin preguntar qué come hoy', 'Hablar de precio antes que del beneficio'],
    objections: [
      { say: '¿Y por qué es más caro que el que le doy?', handle: 'Compara costo por día y explica que rinde más y mejora la digestión.' },
      { say: 'Es que a mi perro no le gusta cambiar de comida.', handle: 'Explica la transición gradual de 7 días mezclando ambos alimentos.' },
    ],
  },
  {
    id: 'diego', name: 'Diego', avatar: '🧑', level: 1, species: 'perro',
    pet: 'Cachorro Shih Tzu de 3 meses, 2 kg',
    opening: '¡Hola! Acabo de adoptar un cachorrito y no tengo idea de qué darle.',
    personality: 'Entusiasta, primerizo, pregunta mucho. Confía si lo asesoran bien.',
    hiddenNeed: 'Cachorro de raza pequeña recién llegado; necesita alimento de cachorro y el kit básico.',
    facts: ['Edad del cachorro', 'Raza y tamaño adulto esperado', 'Si ya está desparasitado', 'Si tiene comedero y accesorios'],
    reveals: [
      'Tiene 3 mesecitos, es Shih Tzu. Dicen que no va a crecer mucho.',
      'No, todavía no lo he desparasitado. ¿Eso hay que hacerlo?',
      'No tengo nada en casa, solo un platito viejo que le presté.',
    ],
    budget: 'Alta para su primer perro; quiere hacerlo bien.',
    bestBrand: 'nath-perro', altBrand: 'pure-perro',
    crossSell: ['antiparasitario', 'comedero', 'snack-entrenamiento', 'collar'],
    traps: ['Ofrecer alimento adulto', 'Ofrecer una bolsa de 12 o 15 kg para un cachorro de 2 kg', 'No mencionar la desparasitación'],
    objections: [
      { say: 'Me dijeron que con pollo sancochado y arroz basta, ¿no?', handle: 'Explica que la comida casera no cubre calcio, vitaminas ni la proporción que necesita en crecimiento.' },
    ],
    incident: {
      at: 3,
      text: 'Otro cliente se acerca por detrás y te interrumpe: «Joven, ¿dónde está la arena para gato?»',
      right: 'Reconocer al segundo cliente, indicarle brevemente dónde está y decirle que en un momento lo atiendes, sin abandonar a Diego.',
    },
  },
  {
    id: 'luis', name: 'Sr. Luis', avatar: '👨', level: 2, species: 'gato',
    pet: 'Gato esterilizado de 5 años, 6 kg',
    opening: 'Vengo porque mi gato tuvo un problema de cristales. El veterinario me dio esta receta.',
    personality: 'Preocupado y serio. Necesita sentir que sabes del tema.',
    hiddenNeed: 'Gato macho esterilizado con antecedente de cristales urinarios: necesita control de pH y más hidratación.',
    facts: ['Edad del gato', 'Si está esterilizado', 'Qué come hoy', 'Qué indicó el veterinario', 'Cuánta agua toma'],
    reveals: [
      'Tiene 5 años y está castrado, sí. Pesa como 6 kilos.',
      'El veterinario me dijo que le cuide el tema urinario, que no vuelva a pasar.',
      'Come una comida de supermercado. Y agua… casi no toma, la verdad.',
    ],
    budget: 'Lo que sea necesario, pero quiere entender por qué.',
    bestBrand: 'nath-gato', altBrand: 'zilla-gato',
    crossSell: ['fuente', 'humedo', 'arena'],
    traps: ['Ofrecerle alimento de perro', 'Prometer que el alimento cura los cristales', 'No preguntar por la receta del veterinario'],
    objections: [
      { say: 'Igual el veterinario me dijo que le diera solo el medicado, ¿usted qué sabe?', handle: 'No contradice al veterinario: respalda su indicación y ofrece la línea que se alinea a ella.' },
      { say: 'Está bien caro. En la veterinaria me lo dejan más barato.', handle: 'Argumenta stock, asesoría, garantía y el programa de beneficios, sin descalificar a la veterinaria.' },
    ],
  },
  {
    id: 'carmen', name: 'Sra. Carmen', avatar: '👵', level: 2, species: 'perro',
    pet: 'Labrador de 9 años, 32 kg',
    opening: 'Mi perrito ya está viejito. Le cuesta pararse y últimamente casi no come.',
    personality: 'Cariñosa, camina despacio, agradece que la acompañen.',
    hiddenNeed: 'Perro senior grande con problemas articulares e inapetencia: necesita palatabilidad y soporte de articulaciones.',
    facts: ['Edad y peso', 'Si le cuesta levantarse o subir', 'Hace cuánto dejó de comer bien', 'Qué come hoy'],
    reveals: [
      'Tiene 9 añitos, es labrador. Pesa más de 30 kilos.',
      'Le cuesta pararse, sobre todo en las mañanas. Y ya casi no sube al sillón.',
      'Hace como dos semanas que apenas prueba su comida. Antes se la devoraba.',
    ],
    budget: 'Media-alta. Prioriza el bienestar del perro.',
    bestBrand: 'core-perro', altBrand: 'nath-perro',
    crossSell: ['humedo', 'vitaminas', 'cama', 'delivery'],
    traps: ['Prometer que volverá a caminar como cachorro', 'No derivar al veterinario ante un problema articular', 'Ofrecer la bolsa de 10 kg sin ofrecer el delivery'],
    objections: [
      { say: 'Yo ya probé de todo y nada le gusta. ¿Para qué gastar más?', handle: 'Ofrece el húmedo como topper para recuperar apetito y explica la palatabilidad de la proteína fresca.' },
      { say: 'Uy, 10 kilos yo no me lo puedo cargar hasta mi casa.', handle: 'Ofrece el delivery express el mismo día.' },
    ],
    incident: {
      at: 4,
      text: 'Se está formando cola en caja y tu compañero te mira pidiendo apoyo.',
      right: 'Avisar a la clienta que la acompañas hasta terminar y coordinar con el compañero, sin cortarle la atención a medias.',
    },
  },
  {
    id: 'marco', name: 'Marco', avatar: '🧔', level: 2, species: 'perro',
    pet: 'Tres perros grandes: 30, 28 y 35 kg',
    opening: 'A ver, muéstrame lo más barato que tengas. Tengo tres perros y esto me sale un ojo de la cara.',
    personality: 'Directo, mide todo por precio. Se molesta si siente que le quieren vender de más.',
    hiddenNeed: 'Consumo alto; necesita el mejor costo por día, no el precio de etiqueta más bajo.',
    facts: ['Cuántos perros y de qué tamaño', 'Cuánto alimento consume al mes', 'Edades', 'Si alguno tiene algún problema'],
    reveals: [
      'Son tres, todos grandes. Entre los tres se comen como 40 kilos al mes.',
      'Todos adultos, ninguno tiene nada raro.',
      'Yo lo que necesito es que me rinda, no que sea bonito el empaque.',
    ],
    budget: 'Ajustada y real. No sirve empujarlo a lo holístico.',
    bestBrand: 'salvaje-perro', altBrand: 'xtreme-perro',
    crossSell: ['antipulgas', 'delivery'],
    traps: ['Empujarle la marca más cara de la pirámide', 'Descalificarlo por comprar barato', 'Recomendar sin calcular su consumo'],
    objections: [
      { say: 'Esto es lo mismo que el del mercado pero con marca bonita.', handle: 'Diferencia por composición: primer ingrediente, digestibilidad y cuánto rinde por bolsa.' },
      { say: 'Ya, gracias, voy a ver precios en otro lado y regreso.', handle: 'No lo suelta: cierra con el costo por día y el beneficio de afiliarse hoy.' },
    ],
  },
  {
    id: 'valeria', name: 'Valeria', avatar: '👩‍🦰', level: 3, species: 'perro',
    pet: 'Border Collie de 3 años, 20 kg',
    opening: 'Hola, busco algo grain free, de proteína alta. Ya leí sobre Acana y Orijen, ¿ustedes qué tienen?',
    personality: 'Investigó por internet. Sabe términos técnicos y detecta si le improvisan.',
    hiddenNeed: 'Quiere alimentación holística sin granos y comparar de igual a igual contra Acana y Orijen.',
    facts: ['Edad y nivel de actividad', 'Qué come hoy', 'Qué entiende ella por grain free', 'Si tuvo alguna reacción alimentaria'],
    reveals: [
      'Tiene 3 años, es Border Collie. Sale a correr conmigo todos los días.',
      'Ahorita le doy una marca importada, pero quiero algo sin granos de verdad.',
      'Grain free para mí es sin trigo, sin maíz, sin arroz. Y proteína animal primero.',
    ],
    budget: 'Alta. El precio no es el obstáculo, la desconfianza sí.',
    bestBrand: 'wild-perro', altBrand: 'core-perro',
    crossSell: ['humedo', 'snack-funcional', 'juguete'],
    traps: ['Ofrecerle mainstream o premium', 'Inventar datos técnicos', 'Hablar mal de Acana u Orijen en lugar de argumentar lo nuestro'],
    objections: [
      { say: 'Pero Orijen tiene más porcentaje de carne, ¿por qué me llevaría el suyo?', handle: 'Argumenta la composición propia (proteína fresca y deshidratada, prebióticos, frutas y verduras) sin desprestigiar al competidor.' },
      { say: 'Es que ya me casé con mi marca. Solo estaba mirando.', handle: 'Propone probar el formato de 500 g antes de cambiar por completo.' },
      { say: 'Prefiero comprarlo online, ahí siempre está más barato.', handle: 'Suma el valor de la tienda: asesoría, stock inmediato, cupones del programa y delivery el mismo día.' },
    ],
  },
  {
    id: 'pamela', name: 'Pamela', avatar: '👩‍🦱', level: 3, species: 'gato',
    pet: 'Dos gatos: uno de 1 año y una gata de 7 años con sobrepeso',
    opening: 'Necesito algo para mis dos gatos. Uno es joven y la otra está gordita. ¿Me das uno solo para los dos?',
    personality: 'Práctica, quiere resolver rápido y con una sola bolsa.',
    hiddenNeed: 'Dos etapas y necesidades distintas: uno en crecimiento y una adulta con sobrepeso.',
    facts: ['Edades de ambos gatos', 'Si están esterilizados', 'Peso de la gata', 'Qué comen hoy', 'Si comen del mismo plato'],
    reveals: [
      'El chiquito tiene 1 año y la gata 7. Los dos están operados.',
      'La gata está gordita, pesa como 6 kilos y medio.',
      'Comen del mismo plato, así nomás les pongo la comida a los dos.',
    ],
    budget: 'Media. Le importa mucho la practicidad.',
    bestBrand: 'nath-gato', altBrand: 'core-gato',
    crossSell: ['fuente', 'arena', 'snack-funcional', 'rascador'],
    traps: ['Aceptar venderle una sola bolsa "para los dos" sin explicar el riesgo', 'Ofrecer alimento de perro', 'No preguntar por el sobrepeso'],
    objections: [
      { say: 'Uy no, dos bolsas es mucho gasto y mucho lío.', handle: 'Explica el riesgo de que la gata con sobrepeso coma alimento de crecimiento, y ofrece formatos pequeños.' },
      { say: 'Mejor lo pienso, después vengo con más calma.', handle: 'Cierra con un beneficio concreto hoy: afiliación, cupón o el formato de prueba.' },
    ],
    incident: {
      at: 4,
      text: 'Se te cae una bolsa de la góndola y se rompe el empaque delante de la clienta.',
      right: 'Disculparse con naturalidad, apartar el producto dañado y retomar la atención sin perder el hilo.',
    },
  },
  {
    id: 'jorge', name: 'Sr. Jorge', avatar: '👴', level: 3, species: 'perro',
    pet: 'Bulldog Francés de 2 años, 12 kg',
    opening: 'Vengo molesto. Le di la comida que me recomendaron aquí y mi perro terminó con la piel peor.',
    personality: 'Llega reclamando. Si lo atienden mal se va y no vuelve; si lo atienden bien se convierte en cliente fiel.',
    hiddenNeed: 'Raza propensa a alergias alimentarias: necesita proteína hidrolizada y una explicación honesta.',
    facts: ['Qué le dieron exactamente', 'Hace cuánto', 'Si hubo transición gradual', 'Si el veterinario lo revisó', 'Qué síntomas tiene'],
    reveals: [
      'Le di una marca que me recomendaron aquí, hace como un mes.',
      'No, se la cambié de un día para otro. Nadie me dijo nada de mezclar.',
      'Se rasca, tiene las orejitas rojas y se le está cayendo el pelo. Es Bulldog Francés, tiene 2 años.',
    ],
    budget: 'Media-alta, pero primero hay que recuperar su confianza.',
    bestBrand: 'nath-perro', altBrand: 'wild-perro',
    crossSell: ['shampoo', 'antipulgas', 'vitaminas'],
    traps: ['Ponerse a la defensiva o culpar al cliente', 'Vender antes de escuchar el reclamo completo', 'Prometer que este sí lo cura'],
    objections: [
      { say: 'Ustedes solo quieren vender. ¿Cómo sé que este no le va a caer igual de mal?', handle: 'Reconoce el problema, explica la proteína hidrolizada y sugiere control veterinario en paralelo.' },
      { say: 'Quiero que me devuelvan el dinero de la otra bolsa.', handle: 'Escucha, no promete lo que no puede, y ofrece elevar el caso al jefe de tienda mientras resuelve su necesidad de hoy.' },
    ],
  },
  {
    id: 'andrea', name: 'Andrea', avatar: '👧', level: 2, species: 'gato',
    pet: 'Gatita persa de 8 meses',
    opening: 'Hola, quiero la comida esa de los gatos… la del gato que sale gritando en el empaque.',
    personality: 'Joven, va con prisa, no recuerda nombres de marcas.',
    hiddenNeed: 'Quiere CATZILLA. Gata persa: mucho pelo, riesgo de bolas de pelo, y aún es kitten.',
    facts: ['Edad de la gata', 'Raza', 'Si está esterilizada', 'Si vomita bolas de pelo'],
    reveals: [
      'Tiene 8 meses, es persa. Todavía no la opero.',
      'A veces vomita unas bolas de pelo, ¿eso es normal?',
      'Es la del gato que sale gritando, la del empaque rosado.',
    ],
    budget: 'Media. Compra rápido si le resuelven.',
    bestBrand: 'zilla-gato', altBrand: 'pure-gato',
    crossSell: ['cepillo', 'arena', 'snack-funcional', 'grooming'],
    traps: ['Darle la marca de perro con nombre parecido (DOGZILLA)', 'No preguntar la edad y venderle solo adulto', 'Ignorar el tema del pelo largo'],
    objections: [
      { say: 'Ya, esa nomás, cóbrame rápido que estoy apurada.', handle: 'Aprovecha los segundos que tiene para la venta cruzada y la afiliación, sin hacerla esperar.' },
    ],
  },
  {
    id: 'ricardo', name: 'Ricardo', avatar: '🧑‍💼', level: 3, species: 'perro',
    pet: 'Pastor Alemán de 6 años, 38 kg',
    opening: 'Buenas. Necesito el DOGXTREME de 12 kilos. ¿Lo tienen?',
    personality: 'Sabe lo que quiere. Se impacienta con vendedores que dan vueltas.',
    hiddenNeed: 'El producto exacto que pide está agotado. Hay que aplicar el guion de quiebre de stock sin perder la venta.',
    facts: ['Qué producto exacto busca', 'Hace cuánto lo usa', 'Si el perro tiene alguna condición', 'Cada cuánto compra'],
    reveals: [
      'Es Pastor Alemán, 6 años, casi 40 kilos.',
      'Vengo cada mes por lo mismo, siempre el de 12 kilos.',
      'No tiene nada, está sano. Por eso no le quiero cambiar la comida.',
    ],
    budget: 'Alta y recurrente. Es cliente frecuente.',
    bestBrand: 'nath-perro', altBrand: 'zilla-perro',
    crossSell: ['antipulgas', 'snack-dental', 'delivery'],
    traps: ['Decir solo "no hay" y dejarlo ir', 'Ofrecer una marca inferior sin argumentar', 'No ofrecer avisarle cuando llegue stock'],
    objections: [
      { say: '¿Cómo que no hay? Siempre vengo aquí por eso. Voy a otra tienda entonces.', handle: 'Aplica el guion: reconoce el quiebre y ofrece un producto similar superior argumentando características y beneficios.' },
      { say: 'No quiero cambiarle la comida así nomás, le va a caer mal.', handle: 'Explica la transición de 7 días y ofrece el formato pequeño para probar.' },
    ],
  },
];

export const caseById = (id: string) => CASES.find((c) => c.id === id)!;
