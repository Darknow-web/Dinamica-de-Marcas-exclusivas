export interface Option { text: string; ok: boolean; why: string }
export interface Step { step: string; icon: string; prompt: string; options: Option[] }
export interface Case {
  id: string;
  client: string;
  avatar: string;
  need: string;
  brandId: string;
  steps: Step[];
}

/** Los 6 pasos del protocolo de venta SuperPet */
export const PROTOCOL = [
  { key: 'bienvenida', label: 'Bienvenida',    icon: '👋' },
  { key: 'indaga',     label: 'Indaga',        icon: '🔎' },
  { key: 'ofrece',     label: 'Ofrece',        icon: '🎁' },
  { key: 'cruzada',    label: 'Venta cruzada', icon: '🔁' },
  { key: 'afiliacion', label: 'Afiliación',    icon: '💳' },
  { key: 'cierre',     label: 'Cierre',        icon: '✅' },
];

const B = (icon: string, prompt: string, options: Option[], step: string) => ({ step, icon, prompt, options });

export const CASES: Case[] = [
  {
    id: 'c1',
    client: 'Sra. Rosa',
    avatar: '👩',
    need: 'Su perro adulto hace heces muy olorosas y le pica la piel.',
    brandId: 'dogxtreme',
    steps: [
      B('👋', 'La clienta entra a la tienda mirando la góndola de alimentos. ¿Qué haces?', [
        { text: '“¡Bienvenida a SuperPet! Soy Ana, ¿cómo se llama tu engreído?”', ok: true, why: 'La bienvenida se hace con sonrisa, nombre y una pregunta que abre la conversación.' },
        { text: 'Esperar a que ella pregunte para no incomodarla.', ok: false, why: 'Si no saludamos, perdemos el control de la venta y el cliente se va solo.' },
        { text: '“¿Va a llevar algo?”', ok: false, why: 'Es una pregunta cerrada, invita a responder “no”.' },
      ], 'bienvenida'),
      B('🔎', 'Ahora toca indagar. ¿Cuál es la mejor pregunta?', [
        { text: '“¿Qué edad tiene, qué come hoy y cómo notas su digestión y su pelaje?”', ok: true, why: 'Indagar = edad, tamaño, alimento actual y el problema concreto. Sin esto no puedes recomendar.' },
        { text: '“¿Cuánto quiere gastar?”', ok: false, why: 'El precio se conversa después del beneficio, no antes.' },
        { text: '“¿Le doy el de siempre?”', ok: false, why: 'Asumir sin preguntar hace que pierdas la oportunidad de mejorar su nutrición.' },
      ], 'indaga'),
      B('🎁', 'Ella confirma: heces olorosas y piel con picazón. ¿Qué ofreces y con qué argumento?', [
        { text: 'DOGXTREME: tiene Yucca Shidiguera que reduce el olor en heces y aceite de salmón para la salud de la piel y el pelaje.', ok: true, why: '¡Correcto! Característica → beneficio conectado con la necesidad real del cliente.' },
        { text: 'DOGXTREME porque es el que está en promoción esta semana.', ok: false, why: 'La promoción no es un beneficio para la mascota; el cliente compra la solución.' },
        { text: 'CATXTREME, que también tiene yucca shidiguera.', ok: false, why: 'CATXTREME es alimento para gatos. Siempre valida la especie.' },
      ], 'ofrece'),
      B('🔁', 'Momento de venta cruzada. ¿Qué sumas?', [
        { text: 'Un Dental Stick DOGXTREME y un mordedor de caucho para su higiene y entretenimiento.', ok: true, why: 'La venta cruzada complementa el alimento con snack y juguete de la misma marca o categoría.' },
        { text: 'Otra bolsa de alimento de otra marca por si acaso.', ok: false, why: 'Duplicar alimento confunde al cliente y puede causar problemas digestivos.' },
        { text: 'Nada, mejor no presionar.', ok: false, why: 'Ofrecer un complemento útil es servicio, no presión.' },
      ], 'cruzada'),
      B('💳', '¿Cómo presentas la afiliación?', [
        { text: '“Te afilio en 1 minuto y desde hoy acumulas puntos y accedes a precios de socio.”', ok: true, why: 'Afiliación explicada en beneficio y con tiempo corto: rápida y concreta.' },
        { text: '“¿Quiere afiliarse?” y si duda, seguir.', ok: false, why: 'Pregunta cerrada sin beneficio: casi siempre recibirás un “no”.' },
        { text: 'No mencionarla porque alarga la atención.', ok: false, why: 'La afiliación es parte del protocolo y fideliza al cliente.' },
      ], 'afiliacion'),
      B('✅', 'Cierre de venta. ¿Qué haces?', [
        { text: 'Confirmar lo que lleva, explicar la transición de alimento en 7 días y despedir invitando a volver.', ok: true, why: 'Cerrar es asegurar la experiencia: resumen, indicación de uso y despedida cálida.' },
        { text: 'Entregar la bolsa y decir “caja por allá”.', ok: false, why: 'Cierre frío: no genera recompra ni recomendación.' },
        { text: 'Ofrecer tres productos más al llegar a caja.', ok: false, why: 'Saturar en el cierre puede hacer que el cliente desista de todo.' },
      ], 'cierre'),
    ],
  },
  {
    id: 'c2',
    client: 'Joven Diego',
    avatar: '🧑',
    need: 'Adoptó un cachorro de 3 meses, raza pequeña. No sabe qué darle.',
    brandId: 'nath',
    steps: [
      B('👋', 'Diego entra con el cachorro en brazos.', [
        { text: '“¡Bienvenido a SuperPet! ¡Qué lindo! ¿Cómo se llama y cuántos meses tiene?”', ok: true, why: 'Bienvenida + pregunta abierta sobre la mascota: crea confianza inmediata.' },
        { text: '“Los alimentos para cachorro están al fondo.”', ok: false, why: 'Derivar sin acompañar pierde la venta y la asesoría.' },
        { text: '“¿Ya lo vacunaste?”', ok: false, why: 'Es útil, pero no es la apertura: primero saludo y nombre.' },
      ], 'bienvenida'),
      B('🔎', '¿Qué indagas?', [
        { text: 'Edad, raza y tamaño adulto esperado, y si tuvo algún problema digestivo.', ok: true, why: 'Cachorro + tamaño define la línea (Puppy Mini) y el tipo de croqueta.' },
        { text: 'Si prefiere sabor pollo o cordero.', ok: false, why: 'El sabor es secundario frente a la etapa de vida y el tamaño.' },
        { text: 'Si va a comprar hoy.', ok: false, why: 'Presiona sin haber generado valor.' },
      ], 'indaga'),
      B('🎁', '¿Qué le ofreces?', [
        { text: 'NATH Puppy Mini Chicken & Brown Rice 3 kg: proteínas hidrolizadas de fácil digestión y reduce alergias, e Immune Boost para reforzar su sistema inmunológico.', ok: true, why: 'Super premium con Immune Boost: ideal para un cachorro que recién arma sus defensas.' },
        { text: 'SALVAJE Adulto con Pollo 15 kg, rinde más.', ok: false, why: 'Es alimento adulto y un formato enorme para un cachorro pequeño.' },
        { text: 'WELLNESS CORE porque es lo más caro y mejor.', ok: false, why: 'Vender por precio y no por necesidad rompe la confianza.' },
      ], 'ofrece'),
      B('🔁', 'Venta cruzada para un cachorro de 3 meses:', [
        { text: 'Mordedores blandos y un juguete de cuerda fina, evitando juguetes muy duros que dañen dientes o encías.', ok: true, why: 'Etapa cachorro (0-6 meses): blandos, mordedores suaves y cuerda fina.' },
        { text: 'Un hueso natural grande para que se entretenga.', ok: false, why: 'Demasiado duro para la dentición de un cachorro.' },
        { text: 'Un rompecabezas avanzado.', ok: false, why: 'Aún no tiene el control de impulsos para ese nivel.' },
      ], 'cruzada'),
      B('💳', 'Afiliación:', [
        { text: '“Como es tu primer cachorro, te afilio para que acumules puntos en cada bolsa y recibas recordatorios de su etapa.”', ok: true, why: 'Afiliación con beneficio personalizado a su momento de vida.' },
        { text: 'Dejar el volante de afiliación en la bolsa.', ok: false, why: 'Sin explicación, no se afilia nadie.' },
        { text: 'Afiliarlo sin avisarle.', ok: false, why: 'Nunca: la afiliación se hace con consentimiento del cliente.' },
      ], 'afiliacion'),
      B('✅', 'Cierre:', [
        { text: 'Resumir la compra, explicar la ración diaria por peso y la próxima visita para cambiar a línea adulto.', ok: true, why: 'Cierre que asegura recompra y buen uso del producto.' },
        { text: 'Cobrar rápido para atender al siguiente.', ok: false, why: 'La experiencia de cierre es lo último que recuerda el cliente.' },
        { text: 'Decirle que pregunte en internet las porciones.', ok: false, why: 'El asesor es la fuente de confianza, no internet.' },
      ], 'cierre'),
    ],
  },
  {
    id: 'c3',
    client: 'Sr. Luis',
    avatar: '👨',
    need: 'Su gato esterilizado ya tuvo un episodio de cristales urinarios.',
    brandId: 'catzilla',
    steps: [
      B('👋', 'Entra preocupado con una receta del veterinario.', [
        { text: '“Bienvenido a SuperPet, soy Luis. Cuéntame qué le pasó a tu gatito, te ayudo.”', ok: true, why: 'Empatía + disposición: el cliente preocupado necesita sentirse escuchado.' },
        { text: '“Eso se lo tiene que ver el veterinario.”', ok: false, why: 'Cierra la conversación y deja al cliente sin solución nutricional.' },
        { text: '“Tenemos alimento medicado, ¿lo quiere?”', ok: false, why: 'Ofrecer antes de indagar es adivinar.' },
      ], 'bienvenida'),
      B('🔎', '¿Qué indagas?', [
        { text: 'Edad del gato, si está esterilizado, qué come hoy y qué indicó el veterinario.', ok: true, why: 'La esterilización y el historial urinario definen la recomendación.' },
        { text: 'Cuántos gatos tiene en casa.', ok: false, why: 'Es dato útil, pero no resuelve el problema urinario.' },
        { text: 'Si el gato es de raza.', ok: false, why: 'No es determinante para el pH urinario.' },
      ], 'indaga'),
      B('🎁', '¿Qué ofreces y por qué?', [
        { text: 'CATZILLA: contiene DL-metionina, que ayuda a controlar el pH urinario y prevenir la aparición de cristales, además de inulina para la salud intestinal.', ok: true, why: 'Característica ↔ beneficio exactamente sobre la necesidad del cliente.' },
        { text: 'DOGZILLA, que es de la misma familia natural.', ok: false, why: 'Es alimento para perros. Valida siempre la especie.' },
        { text: 'CATXTREME porque tiene taurina.', ok: false, why: 'La taurina cuida corazón y vista; aquí el foco es el pH urinario.' },
      ], 'ofrece'),
      B('🔁', 'Venta cruzada:', [
        { text: 'Un bebedero/fuente de agua y un juguete de olfato para mantenerlo activo e hidratado.', ok: true, why: 'La hidratación es clave en problemas urinarios: el complemento tiene sentido clínico.' },
        { text: 'Un hueso natural.', ok: false, why: 'Es un producto para perros.' },
        { text: 'Más bolsas del mismo alimento con descuento.', ok: false, why: 'Volumen no es venta cruzada.' },
      ], 'cruzada'),
      B('💳', 'Afiliación:', [
        { text: '“Te afilio para llevar el control de sus compras y avisarte cuando toque la recompra del alimento.”', ok: true, why: 'Beneficio concreto: continuidad del tratamiento nutricional.' },
        { text: 'Explicarle todo el reglamento del programa.', ok: false, why: 'Demasiada información desmotiva; comunica el beneficio.' },
        { text: 'No ofrecerla porque está apurado.', ok: false, why: 'Siempre se ofrece, en una frase corta.' },
      ], 'afiliacion'),
      B('✅', 'Cierre:', [
        { text: 'Confirmar productos, recordar la transición gradual y agua fresca siempre disponible, y despedirse.', ok: true, why: 'Cierre con indicaciones de uso: asegura resultado y recompra.' },
        { text: 'Decirle que si no funciona, devuelva la bolsa.', ok: false, why: 'Transmite inseguridad sobre lo que acabas de recomendar.' },
        { text: 'Terminar sin resumen.', ok: false, why: 'El cliente se va con dudas.' },
      ], 'cierre'),
    ],
  },
  {
    id: 'c4',
    client: 'Sra. Carmen',
    avatar: '👵',
    need: 'Perro senior de 9 años, con problemas para levantarse y poco apetito.',
    brandId: 'core',
    steps: [
      B('👋', 'Ingresa despacio, buscando ayuda.', [
        { text: '“Bienvenida a SuperPet, permítame acompañarla. ¿Cómo se llama su perrito?”', ok: true, why: 'Bienvenida cálida y acompañamiento físico: servicio de verdad.' },
        { text: 'Señalar el pasillo de alimentos senior.', ok: false, why: 'No hay asesoría, solo indicación.' },
        { text: '“Los senior están en oferta.”', ok: false, why: 'Precio antes que necesidad.' },
      ], 'bienvenida'),
      B('🔎', '¿Qué indagas?', [
        { text: 'Edad, peso, si le cuesta subir o levantarse, y si dejó de comer su alimento actual.', ok: true, why: 'Articulaciones + palatabilidad son las dos claves del caso.' },
        { text: 'Si prefiere bolsa grande o chica.', ok: false, why: 'Es logística, no necesidad.' },
        { text: 'Si el perro duerme adentro o afuera.', ok: false, why: 'No define la recomendación nutricional aquí.' },
      ], 'indaga'),
      B('🎁', '¿Qué ofreces?', [
        { text: 'WELLNESS CORE: primer ingrediente proteína fresca que aporta palatabilidad, y glucosamina y condroitina para el mantenimiento de las articulaciones.', ok: true, why: 'Dos características ↔ dos beneficios que responden a las dos necesidades.' },
        { text: 'SALVAJE porque es más económico.', ok: false, why: 'No cubre articulaciones ni el problema de apetito.' },
        { text: 'CATZILLA, que tiene inulina.', ok: false, why: 'Es alimento para gatos.' },
      ], 'ofrece'),
      B('🔁', 'Venta cruzada para un perro senior:', [
        { text: 'Rompecabezas sencillo, juguete de olfato y pelotas suaves; evitar juguetes que requieran saltos o fuerza excesiva.', ok: true, why: 'Etapa senior (+7 años): estimulación mental y seguridad primero.' },
        { text: 'Frisbee lanzador para que haga ejercicio.', ok: false, why: 'Requiere saltos: riesgo para sus articulaciones.' },
        { text: 'Cuerda gruesa de tira y afloja.', ok: false, why: 'Fuerza excesiva, no recomendable en senior.' },
      ], 'cruzada'),
      B('💳', 'Afiliación:', [
        { text: '“La afilio ahora y su compra le suma puntos, además le avisamos cuando llegue su alimento.”', ok: true, why: 'Beneficio claro y trámite corto.' },
        { text: 'Pedirle que se afilie sola por la web.', ok: false, why: 'Trasladar el esfuerzo al cliente reduce la afiliación.' },
        { text: 'Omitir la afiliación por su edad.', ok: false, why: 'El protocolo aplica a todos los clientes por igual.' },
      ], 'afiliacion'),
      B('✅', 'Cierre:', [
        { text: 'Resumen de compra, transición de 7 días mezclando alimentos y sugerir control veterinario por las articulaciones.', ok: true, why: 'Cierre responsable: producto + indicación + derivación cuando corresponde.' },
        { text: 'Prometer que en 3 días caminará como cachorro.', ok: false, why: 'Nunca prometas resultados médicos.' },
        { text: 'Cobrar y no decir nada más.', ok: false, why: 'Se pierde el vínculo y la recompra.' },
      ], 'cierre'),
    ],
  },
  {
    id: 'c5',
    client: 'Sr. Marco',
    avatar: '🧔',
    need: 'Tiene 3 perros grandes, presupuesto ajustado, quiere rendimiento.',
    brandId: 'salvaje',
    steps: [
      B('👋', 'Entra pidiendo “lo más barato que tengan”.', [
        { text: '“Bienvenido a SuperPet. Cuéntame cuántos perros tienes y qué tamaño, así te doy la opción que más te rinde.”', ok: true, why: 'Reencuadra el “barato” hacia “rendimiento”, sin juzgar el presupuesto.' },
        { text: '“Lo más barato es este, ahí está.”', ok: false, why: 'Sin asesoría no hay valor agregado ni fidelización.' },
        { text: '“Aquí no tenemos cosas baratas.”', ok: false, why: 'Descalifica al cliente y lo pierde.' },
      ], 'bienvenida'),
      B('🔎', '¿Qué indagas?', [
        { text: 'Cuántos kilos consumen al mes entre los tres, edades y si hay algún problema digestivo.', ok: true, why: 'El consumo mensual permite calcular formato y costo por día.' },
        { text: 'Cuánto dinero tiene en el bolsillo.', ok: false, why: 'Incómodo e innecesario.' },
        { text: 'Si le gustaría probar lo holístico.', ok: false, why: 'Aún no sabes si encaja con su realidad.' },
      ], 'indaga'),
      B('🎁', '¿Qué ofreces?', [
        { text: 'SALVAJE Base Adulto 15 kg: primer ingrediente proteína deshidratada que aporta digestibilidad y pulpa de manzana que aporta fibra, en formato de mayor rendimiento.', ok: true, why: 'Mainstream bien argumentado: nutrición correcta al costo por día que necesita.' },
        { text: 'TRUE ORIGINS WILD porque es lo mejor de la pirámide.', ok: false, why: 'No responde a su realidad de presupuesto: probablemente no vuelva.' },
        { text: 'Cualquier bolsa grande sin importar la marca.', ok: false, why: 'Recomendar sin criterio nutricional no es asesorar.' },
      ], 'ofrece'),
      B('🔁', 'Venta cruzada:', [
        { text: 'Juguetes robustos y duraderos para perros grandes: pelotas grandes resistentes y cuerda gruesa.', ok: true, why: 'Perros > 25 kg: robustos y sin riesgo de romperse e ingerirse.' },
        { text: 'Juguetes de cuerda fina, que son más baratos.', ok: false, why: 'Se rompen y generan riesgo de ingestión en perros grandes.' },
        { text: 'Ningún juguete, ya gastó suficiente.', ok: false, why: 'La venta cruzada bien hecha aumenta ticket y satisfacción.' },
      ], 'cruzada'),
      B('💳', 'Afiliación:', [
        { text: '“Con 3 perros la afiliación te conviene: acumulas puntos en cada compra grande y accedes a precio socio.”', ok: true, why: 'Beneficio directamente ligado a su caso.' },
        { text: 'No ofrecerla porque compra barato.', ok: false, why: 'Prejuzgar al cliente hace perder fidelización.' },
        { text: 'Ofrecerla al final, en caja, de pasada.', ok: false, why: 'Pierde fuerza; debe ir con su beneficio explicado.' },
      ], 'afiliacion'),
      B('✅', 'Cierre:', [
        { text: 'Confirmar cantidad, calcular cuántos días le dura y agendar mentalmente su próxima visita.', ok: true, why: 'Le das control de su gasto: eso genera recompra.' },
        { text: 'Decirle que vuelva cuando se acabe, sin más.', ok: false, why: 'Cierre genérico, sin valor.' },
        { text: 'Ofrecer un cuarto producto sorpresa.', ok: false, why: 'Saturación en el cierre.' },
      ], 'cierre'),
    ],
  },
  {
    id: 'c6',
    client: 'Srta. Valeria',
    avatar: '👩‍🦰',
    need: 'Quiere “lo mejor” para su perro: alimentación natural, sin granos.',
    brandId: 'wild',
    steps: [
      B('👋', 'Llega decidida y con preguntas técnicas.', [
        { text: '“¡Bienvenida a SuperPet! Veo que investigas bastante, cuéntame qué buscas para tu perro.”', ok: true, why: 'Reconoce su conocimiento y abre la conversación.' },
        { text: 'Responder solo lo que pregunte.', ok: false, why: 'Pierdes la oportunidad de asesorar y ampliar la venta.' },
        { text: '“Todo lo natural está en ese estante.”', ok: false, why: 'No hay acompañamiento.' },
      ], 'bienvenida'),
      B('🔎', '¿Qué indagas?', [
        { text: 'Edad y actividad del perro, qué come hoy y qué entiende ella por “natural” (sin granos, proteína fresca, etc.).', ok: true, why: 'Alinear expectativas evita recomendar algo que ella no percibe como “lo mejor”.' },
        { text: 'Si le importa el precio.', ok: false, why: 'Aún no has generado valor.' },
        { text: 'Nada, ya sabe lo que quiere.', ok: false, why: 'Sin indagar no puedes asegurar la elección correcta.' },
      ], 'indaga'),
      B('🎁', '¿Qué ofreces?', [
        { text: 'TRUE ORIGINS WILD: primer ingrediente proteína fresca (palatabilidad), prebióticos que estimulan la microflora intestinal y frutas y verduras deshidratadas que aportan vitaminas y minerales.', ok: true, why: 'Holístico: la cima de la pirámide, con el argumento técnico que ella valora.' },
        { text: 'SALVAJE, que también es natural.', ok: false, why: 'Es mainstream: no responde a su expectativa de alimentación holística.' },
        { text: 'NATH, porque es aprobado por veterinarios.', ok: false, why: 'Es super premium y excelente, pero no es la línea sin granos que ella busca.' },
      ], 'ofrece'),
      B('🔁', 'Venta cruzada:', [
        { text: 'Latas WILD soft catch (Sardine o Duck) como topper y un juguete interactivo para estimular su mente.', ok: true, why: 'Complemento de la misma línea + enriquecimiento ambiental.' },
        { text: 'Un alimento mainstream para mezclar y ahorrar.', ok: false, why: 'Contradice la propuesta holística que acabas de recomendar.' },
        { text: 'Nada, ya lleva lo más caro.', ok: false, why: 'La venta cruzada aplica siempre que aporte valor.' },
      ], 'cruzada'),
      B('💳', 'Afiliación:', [
        { text: '“Te afilio para que acumules puntos: con la línea holística el beneficio se nota rápido.”', ok: true, why: 'Beneficio relevante para un ticket alto.' },
        { text: 'Suponer que ya está afiliada.', ok: false, why: 'Siempre se valida.' },
        { text: 'Ofrecerla solo si pregunta.', ok: false, why: 'El protocolo se cumple con todos.' },
      ], 'afiliacion'),
      B('✅', 'Cierre:', [
        { text: 'Resumir, explicar la transición de 7 días desde su alimento actual y agradecer por confiar en SuperPet.', ok: true, why: 'Cierre completo: producto, uso y vínculo.' },
        { text: 'Decir “listo, caja allá”.', ok: false, why: 'Cierre frío tras una asesoría larga: desperdicia el trabajo hecho.' },
        { text: 'Recomendarle cambiar de golpe el alimento.', ok: false, why: 'Provoca problemas digestivos: siempre transición gradual.' },
      ], 'cierre'),
    ],
  },
];
