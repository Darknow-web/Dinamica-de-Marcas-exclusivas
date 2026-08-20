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
  /** La respuesta textual del cliente a cada pregunta del paso "Identifica la necesidad" */
  answers: {
    mascota: string;
    edad_tamano: string;
    salud: string;
    actual: string;
  };
  /** Cómo reacciona al argumento correcto de la marca */
  acceptsBrand: string;
  /** Cómo reacciona al complemento correcto */
  acceptsCross: string;
  budget: string;
  /** Marca correcta (id de brands.ts) */
  bestBrand: string;
  /** Alternativa aceptable */
  altBrand?: string;
  /** Ventas cruzadas esperadas (ids de catalog.ts) */
  crossSell: string[];
  /** Errores que hunden el caso */
  traps: string[];
  /** Lo que dice al irse si lo pierdes */
  leaveReason: string;
  /** Objeciones que va a lanzar, en orden */
  objections: {
    /** Lo que dice el cliente */
    say: string;
    /** Lo que el colaborador debería responderle, con sus palabras */
    answer: string;
    /** Por qué esa respuesta funciona — se muestra en el acta */
    handle: string;
  }[];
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
    answers: {
      mascota: 'Es un mestizo, ya adulto. Se llama Rocky.',
      edad_tamano: 'Tiene como 4 años y pesa harto, unos 18 kilos.',
      salud: 'No, enfermo no está. Nunca lo he llevado al veterinario por eso.',
      actual: 'Le doy una comida de la bodega de la esquina. Sus popós huelen horrible y se rasca todo el día.',
    },
    acceptsBrand: 'Ah, ¿o sea que eso es por la comida? Ya, cuénteme más de ese.',
    acceptsCross: 'Ya pues, si usted dice que ayuda, agrégueme eso también.',
    budget: 'Media. Puede subir de categoría si entiende el porqué.',
    bestBrand: 'xtreme-perro', altBrand: 'zilla-perro',
    crossSell: ['antiparasitario', 'snack-dental'],
    traps: ['Ofrecerle alimento de gato', 'Recomendar sin preguntar qué come hoy', 'Hablar de precio antes que del beneficio'],
    leaveReason: 'Se cansó de no recibir una respuesta concreta y salió a ver a otra tienda.',
    objections: [
      { say: '¿Y por qué es más caro que el que le doy?', answer: 'Le rinde más: al mejorar su digestión aprovecha mejor cada ración, así que la bolsa le dura más. Al final el costo por día le sale parecido.', handle: 'Compara costo por día y explica que rinde más y mejora la digestión.' },
      { say: 'Es que a mi perro no le gusta cambiar de comida.', answer: 'Por eso se hace la transición: siete días mezclando el nuevo con el que ya come, empezando con poquito. Casi ninguno la nota.', handle: 'Explica la transición gradual de 7 días mezclando ambos alimentos.' },
    ],
  },
  {
    id: 'diego', name: 'Diego', avatar: '🧑', level: 1, species: 'perro',
    pet: 'Cachorro Shih Tzu de 3 meses, 2 kg',
    opening: '¡Hola! Acabo de adoptar un cachorrito y no tengo idea de qué darle.',
    personality: 'Entusiasta, primerizo, pregunta mucho. Confía si lo asesoran bien.',
    hiddenNeed: 'Cachorro de raza pequeña recién llegado; necesita alimento de cachorro y el kit básico.',
    facts: ['Edad del cachorro', 'Raza y tamaño adulto esperado', 'Si ya está desparasitado', 'Si tiene comedero y accesorios'],
    answers: {
      mascota: 'Es un Shih Tzu, chiquito. Le puse Milo.',
      edad_tamano: 'Tiene 3 mesecitos. Pesa como 2 kilos nomás.',
      salud: 'No, nada. Recién me lo dieron, ni desparasitado está.',
      actual: 'Todavía nada, por eso vine. No tengo ni platito para él.',
    },
    acceptsBrand: '¡Ah, buenazo! Eso suena a lo que necesita. ¿Ese le doy entonces?',
    acceptsCross: 'Sí, sí, todo lo que necesite. Quiero hacerlo bien.',
    budget: 'Alta para su primer perro; quiere hacerlo bien.',
    bestBrand: 'nath-perro', altBrand: 'pure-perro',
    crossSell: ['antiparasitario', 'comedero', 'snack-entrenamiento', 'collar'],
    traps: ['Ofrecer alimento adulto', 'Ofrecer una bolsa de 12 o 15 kg para un cachorro de 2 kg', 'No mencionar la desparasitación'],
    leaveReason: 'Se fue desanimado: llegó ilusionado con su primer cachorro y no lo asesoraron.',
    objections: [
      { say: 'Me dijeron que con pollo sancochado y arroz basta, ¿no?', answer: 'El pollo con arroz no le da el calcio ni las vitaminas que necesita mientras crece. Un cachorro mal balanceado puede tener problemas de huesos más adelante.', handle: 'Explica que la comida casera no cubre calcio, vitaminas ni la proporción que necesita en crecimiento.' },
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
    answers: {
      mascota: 'Es un gato, se llama Tom.',
      edad_tamano: 'Tiene 5 años y pesa como 6 kilos. Está castrado.',
      salud: 'Justo eso: tuvo cristales. El veterinario me dijo que le cuide lo urinario.',
      actual: 'Come una comida de supermercado. Y agua casi no toma, la verdad.',
    },
    acceptsBrand: 'Mmm, eso del pH urinario es justo lo que me dijo el veterinario. Cuénteme bien.',
    acceptsCross: 'Ya, si eso lo hace tomar más agua, me lo llevo.',
    budget: 'Lo que sea necesario, pero quiere entender por qué.',
    bestBrand: 'nath-gato', altBrand: 'zilla-gato',
    crossSell: ['fuente', 'humedo', 'arena'],
    traps: ['Ofrecerle alimento de perro', 'Prometer que el alimento cura los cristales', 'No preguntar por la receta del veterinario'],
    leaveReason: 'Se fue preocupado, sintiendo que aquí no entendían el problema de su gato.',
    objections: [
      { say: 'Igual el veterinario me dijo que le diera solo el medicado, ¿usted qué sabe?', answer: 'Y hace bien en seguirlo. Justamente esta línea acompaña esa indicación, no la reemplaza. Coméntela en su próximo control y él le confirma.', handle: 'No contradice al veterinario: respalda su indicación y ofrece la línea que se alinea a ella.' },
      { say: 'Está bien caro. En la veterinaria me lo dejan más barato.', answer: 'Puede ser. Acá le aseguro stock todo el mes, la asesoría cuando la necesite, y con el registro va acumulando cupones para la próxima compra.', handle: 'Argumenta stock, asesoría, garantía y el programa de beneficios, sin descalificar a la veterinaria.' },
    ],
  },
  {
    id: 'carmen', name: 'Sra. Carmen', avatar: '👵', level: 2, species: 'perro',
    pet: 'Labrador de 9 años, 32 kg',
    opening: 'Mi perrito ya está viejito. Le cuesta pararse y últimamente casi no come.',
    personality: 'Cariñosa, camina despacio, agradece que la acompañen.',
    hiddenNeed: 'Perro senior grande con problemas articulares e inapetencia: necesita palatabilidad y soporte de articulaciones.',
    facts: ['Edad y peso', 'Si le cuesta levantarse o subir', 'Hace cuánto dejó de comer bien', 'Qué come hoy'],
    answers: {
      mascota: 'Es un labradorcito, se llama Sultán.',
      edad_tamano: 'Tiene 9 añitos y pesa más de 30 kilos.',
      salud: 'No toma nada, pero le cuesta pararse en las mañanas y ya no sube al sillón.',
      actual: 'Come lo mismo de siempre, pero hace dos semanas casi no lo prueba.',
    },
    acceptsBrand: 'Ay, ojalá le ayude con las patitas. ¿Y va a querer comerlo?',
    acceptsCross: 'Bueno, si eso lo anima a comer, lléveme también eso.',
    budget: 'Media-alta. Prioriza el bienestar del perro.',
    bestBrand: 'core-perro', altBrand: 'nath-perro',
    crossSell: ['humedo', 'vitaminas', 'cama', 'delivery'],
    traps: ['Prometer que volverá a caminar como cachorro', 'No derivar al veterinario ante un problema articular', 'Ofrecer la bolsa de 10 kg sin ofrecer el delivery'],
    leaveReason: 'Se fue despacito, sin que nadie la ayudara con su perrito viejito.',
    objections: [
      { say: 'Yo ya probé de todo y nada le gusta. ¿Para qué gastar más?', answer: 'Justo por eso: el primer ingrediente es proteína fresca, que es lo que los hace comer. Y le sumo un poco de húmedo encima los primeros días para que arranque.', handle: 'Ofrece el húmedo como topper para recuperar apetito y explica la palatabilidad de la proteína fresca.' },
      { say: 'Uy, 10 kilos yo no me lo puedo cargar hasta mi casa.', answer: 'No se preocupe, se lo mandamos con delivery el mismo día. Usted solo me deja su dirección.', handle: 'Ofrece el delivery express el mismo día.' },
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
    answers: {
      mascota: 'Tres perros, todos grandes.',
      edad_tamano: 'Los tres adultos, entre 28 y 35 kilos cada uno.',
      salud: 'Ninguno tiene nada, están sanos.',
      actual: 'Les doy lo más barato que encuentro. Se comen como 40 kilos al mes entre los tres.',
    },
    acceptsBrand: 'A ver… ¿y me rinde más que el que llevo? Eso es lo que me importa.',
    acceptsCross: 'Ya, eso sí me sirve. Échemelo.',
    budget: 'Ajustada y real. No sirve empujarlo a lo holístico.',
    bestBrand: 'salvaje-perro', altBrand: 'xtreme-perro',
    crossSell: ['antipulgas', 'delivery'],
    traps: ['Empujarle la marca más cara de la pirámide', 'Descalificarlo por comprar barato', 'Recomendar sin calcular su consumo'],
    leaveReason: 'Se fue a comparar precios a otra tienda y probablemente no vuelva.',
    objections: [
      { say: 'Esto es lo mismo que el del mercado pero con marca bonita.', answer: 'No es lo mismo: acá el primer ingrediente es proteína, no relleno. Por eso rinde más y hace menos heces. Compare la etiqueta conmigo.', handle: 'Diferencia por composición: primer ingrediente, digestibilidad y cuánto rinde por bolsa.' },
      { say: 'Ya, gracias, voy a ver precios en otro lado y regreso.', answer: 'Antes de que se vaya, saquemos la cuenta de cuánto le cuesta el día entre sus tres perros. Y si se registra hoy, ya se lleva un cupón.', handle: 'No lo suelta: cierra con el costo por día y el beneficio de afiliarse hoy.' },
    ],
  },
  {
    id: 'valeria', name: 'Valeria', avatar: '👩‍🦰', level: 3, species: 'perro',
    pet: 'Border Collie de 3 años, 20 kg',
    opening: 'Hola, busco algo grain free, de proteína alta. Ya leí sobre Acana y Orijen, ¿ustedes qué tienen?',
    personality: 'Investigó por internet. Sabe términos técnicos y detecta si le improvisan.',
    hiddenNeed: 'Quiere alimentación holística sin granos y comparar de igual a igual contra Acana y Orijen.',
    facts: ['Edad y nivel de actividad', 'Qué come hoy', 'Qué entiende ella por grain free', 'Si tuvo alguna reacción alimentaria'],
    answers: {
      mascota: 'Es un Border Collie, se llama Nala.',
      edad_tamano: 'Tiene 3 años, 20 kilos, y sale a correr conmigo todos los días.',
      salud: 'Nada, está perfecta. Solo quiero cuidarle la alimentación.',
      actual: 'Le doy una importada, pero busco algo grain free de verdad: sin trigo, sin maíz, sin arroz.',
    },
    acceptsBrand: 'Ok, eso sí me suena serio. ¿Y cómo se compara con lo que ya le doy?',
    acceptsCross: 'Está bien, lo pruebo. Agrégamelo.',
    budget: 'Alta. El precio no es el obstáculo, la desconfianza sí.',
    bestBrand: 'wild-perro', altBrand: 'core-perro',
    crossSell: ['humedo', 'snack-funcional', 'juguete'],
    traps: ['Ofrecerle mainstream o premium', 'Inventar datos técnicos', 'Hablar mal de Acana u Orijen en lugar de argumentar lo nuestro'],
    leaveReason: 'Se fue convencida de que aquí no manejan el tema como ella esperaba.',
    objections: [
      { say: 'Pero Orijen tiene más porcentaje de carne, ¿por qué me llevaría el suyo?', answer: 'Orijen es buena, no le voy a decir lo contrario. Lo nuestro lleva proteína fresca y deshidratada, prebióticos y frutas y verduras deshidratadas, y le sale mejor por kilo. Compare las etiquetas.', handle: 'Argumenta la composición propia (proteína fresca y deshidratada, prebióticos, frutas y verduras) sin desprestigiar al competidor.' },
      { say: 'Es que ya me casé con mi marca. Solo estaba mirando.', answer: 'Entonces no la cambie de golpe. Llévese el de 500 gramos, pruébelo una semana y usted me dice.', handle: 'Propone probar el formato de 500 g antes de cambiar por completo.' },
      { say: 'Prefiero comprarlo online, ahí siempre está más barato.', answer: 'Acá se lo lleva hoy mismo, con asesoría y sin esperar el envío. Y con el registro le llegan cupones que en otro lado no va a tener.', handle: 'Suma el valor de la tienda: asesoría, stock inmediato, cupones del programa y delivery el mismo día.' },
    ],
  },
  {
    id: 'pamela', name: 'Pamela', avatar: '👩‍🦱', level: 3, species: 'gato',
    pet: 'Dos gatos: uno de 1 año y una gata de 7 años con sobrepeso',
    opening: 'Necesito algo para mis dos gatos. Uno es joven y la otra está gordita. ¿Me das uno solo para los dos?',
    personality: 'Práctica, quiere resolver rápido y con una sola bolsa.',
    hiddenNeed: 'Dos etapas y necesidades distintas: uno en crecimiento y una adulta con sobrepeso.',
    facts: ['Edades de ambos gatos', 'Si están esterilizados', 'Peso de la gata', 'Qué comen hoy', 'Si comen del mismo plato'],
    answers: {
      mascota: 'Dos gatos: un chiquito y una gata.',
      edad_tamano: 'El chiquito tiene 1 año y la gata 7. Ella pesa como 6 kilos y medio, está gordita.',
      salud: 'Los dos están operados. Enfermos no están.',
      actual: 'Comen del mismo plato, les pongo lo mismo a los dos.',
    },
    acceptsBrand: 'Ah, no sabía que era distinto para cada uno. A ver, explíqueme.',
    acceptsCross: 'Ya, si eso ayuda con el pelo y el agua, me lo llevo.',
    budget: 'Media. Le importa mucho la practicidad.',
    bestBrand: 'nath-gato', altBrand: 'core-gato',
    crossSell: ['fuente', 'arena', 'snack-funcional', 'rascador'],
    traps: ['Aceptar venderle una sola bolsa "para los dos" sin explicar el riesgo', 'Ofrecer alimento de perro', 'No preguntar por el sobrepeso'],
    leaveReason: 'Se fue sin resolver nada: seguirá dándoles lo mismo a sus dos gatos.',
    objections: [
      { say: 'Uy no, dos bolsas es mucho gasto y mucho lío.', answer: 'La entiendo. Pero si la gata con sobrepeso come el de crecimiento va a seguir subiendo. Llévese formatos chicos y separe los platos, es más simple de lo que parece.', handle: 'Explica el riesgo de que la gata con sobrepeso coma alimento de crecimiento, y ofrece formatos pequeños.' },
      { say: 'Mejor lo pienso, después vengo con más calma.', answer: 'Claro. Solo que la registro en un minuto y ya se lleva su cupón. Y si prefiere, empecemos con el formato pequeño.', handle: 'Cierra con un beneficio concreto hoy: afiliación, cupón o el formato de prueba.' },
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
    answers: {
      mascota: 'Un Bulldog Francés, se llama Rocco.',
      edad_tamano: 'Tiene 2 años, 12 kilos.',
      salud: 'Se rasca, tiene las orejas rojas y se le cae el pelo. Eso es lo que le digo.',
      actual: 'Le di la comida que me recomendaron acá, hace un mes. Se la cambié de un día para otro.',
    },
    acceptsBrand: 'Mmm… ya. Eso de la proteína hidrolizada nadie me lo había explicado. Siga.',
    acceptsCross: 'Está bien, deme eso también. Pero espero que ahora sí funcione.',
    budget: 'Media-alta, pero primero hay que recuperar su confianza.',
    bestBrand: 'nath-perro', altBrand: 'wild-perro',
    crossSell: ['shampoo', 'antipulgas', 'vitaminas'],
    traps: ['Ponerse a la defensiva o culpar al cliente', 'Vender antes de escuchar el reclamo completo', 'Prometer que este sí lo cura'],
    leaveReason: 'Se fue más molesto de como llegó. Ese cliente ya no regresa.',
    objections: [
      { say: 'Ustedes solo quieren vender. ¿Cómo sé que este no le va a caer igual de mal?', answer: 'Tiene razón en desconfiar. Este lleva proteína hidrolizada, que es la que se usa justamente cuando hay alergia. Y hágale el control con su veterinario en paralelo.', handle: 'Reconoce el problema, explica la proteína hidrolizada y sugiere control veterinario en paralelo.' },
      { say: 'Quiero que me devuelvan el dinero de la otra bolsa.', answer: 'Su reclamo lo entiendo y se lo paso al jefe de tienda ahora mismo. Mientras tanto resolvamos lo de hoy, para que su perro deje de rascarse.', handle: 'Escucha, no promete lo que no puede, y ofrece elevar el caso al jefe de tienda mientras resuelve su necesidad de hoy.' },
    ],
  },
  {
    id: 'andrea', name: 'Andrea', avatar: '👧', level: 2, species: 'gato',
    pet: 'Gatita persa de 8 meses',
    opening: 'Hola, quiero la comida esa de los gatos… la del gato que sale gritando en el empaque.',
    personality: 'Joven, va con prisa, no recuerda nombres de marcas.',
    hiddenNeed: 'Quiere CATZILLA. Gata persa: mucho pelo, riesgo de bolas de pelo, y aún es kitten.',
    facts: ['Edad de la gata', 'Raza', 'Si está esterilizada', 'Si vomita bolas de pelo'],
    answers: {
      mascota: 'Una gatita persa, se llama Kira.',
      edad_tamano: 'Tiene 8 meses. Chiquita todavía.',
      salud: 'Nada, pero a veces vomita bolas de pelo.',
      actual: 'Come de todo un poco. Yo quiero la del gato que sale gritando en el empaque.',
    },
    acceptsBrand: 'Sí, esa misma. ¿Y esa le va bien a su edad?',
    acceptsCross: 'Ya, dale, échame eso también. Pero rapidito.',
    budget: 'Media. Compra rápido si le resuelven.',
    bestBrand: 'zilla-gato', altBrand: 'pure-gato',
    crossSell: ['cepillo', 'arena', 'snack-funcional', 'grooming'],
    traps: ['Darle la marca de perro con nombre parecido (DOGZILLA)', 'No preguntar la edad y venderle solo adulto', 'Ignorar el tema del pelo largo'],
    leaveReason: 'Se fue apurada a comprarlo en otro lado.',
    objections: [
      { say: 'Ya, esa nomás, cóbrame rápido que estoy apurada.', answer: 'Se la llevo a caja de una vez. Solo una cosa, en diez segundos: por su edad le conviene la de kitten, y le sumo el cepillo para las bolas de pelo.', handle: 'Aprovecha los segundos que tiene para la venta cruzada y la afiliación, sin hacerla esperar.' },
    ],
  },
  {
    id: 'ricardo', name: 'Ricardo', avatar: '🧑‍💼', level: 3, species: 'perro',
    pet: 'Pastor Alemán de 6 años, 38 kg',
    opening: 'Buenas. Necesito el DOGXTREME de 12 kilos. ¿Lo tienen?',
    personality: 'Sabe lo que quiere. Se impacienta con vendedores que dan vueltas.',
    hiddenNeed: 'El producto exacto que pide está agotado. Hay que aplicar el guion de quiebre de stock sin perder la venta.',
    facts: ['Qué producto exacto busca', 'Hace cuánto lo usa', 'Si el perro tiene alguna condición', 'Cada cuánto compra'],
    answers: {
      mascota: 'Un Pastor Alemán, Zeus.',
      edad_tamano: 'Tiene 6 años y casi 40 kilos.',
      salud: 'Nada, está sano. Por eso no le quiero cambiar la comida.',
      actual: 'Siempre le doy el mismo de 12 kilos. Vengo cada mes por eso.',
    },
    acceptsBrand: 'A ver… si me dice que es mejor, escucho. Pero convénzame.',
    acceptsCross: 'Ya, agrégueme eso también entonces.',
    budget: 'Alta y recurrente. Es cliente frecuente.',
    bestBrand: 'nath-perro', altBrand: 'zilla-perro',
    crossSell: ['antipulgas', 'snack-dental', 'delivery'],
    traps: ['Decir solo "no hay" y dejarlo ir', 'Ofrecer una marca inferior sin argumentar', 'No ofrecer avisarle cuando llegue stock'],
    leaveReason: 'Se fue a la tienda de la otra cuadra. Era cliente de todos los meses.',
    objections: [
      { say: '¿Cómo que no hay? Siempre vengo aquí por eso. Voy a otra tienda entonces.', answer: 'Déjeme resolverlo. Ese no lo tengo, pero tengo uno superior: NATH, con Immune Boost y proteína hidrolizada. Se lo dejo a buen precio y le aviso apenas llegue el suyo.', handle: 'Aplica el guion: reconoce el quiebre y ofrece un producto similar superior argumentando características y beneficios.' },
      { say: 'No quiero cambiarle la comida así nomás, le va a caer mal.', answer: 'Por eso hacemos la transición de siete días. Y llévese el de 3 kilos para probar, no el grande.', handle: 'Explica la transición de 7 días y ofrece el formato pequeño para probar.' },
    ],
  },
];

export const caseById = (id: string) => CASES.find((c) => c.id === id)!;
