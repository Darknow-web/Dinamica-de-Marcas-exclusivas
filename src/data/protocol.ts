/**
 * Protocolo de venta SuperPet — modelo SDOMMA.
 * Contenido textual de las láminas oficiales del protocolo.
 */
export type StepId = 'bienvenida' | 'necesidad' | 'ofrece' | 'cruzada' | 'fideliza' | 'cierre';

export interface Step {
  id: StepId;
  n: string;
  label: string;
  /** Letra del acrónimo SDOMMA */
  letter: string;
  /** Frase larga del acrónimo */
  motto: string;
  color: string;
  ink: string;
  /** Lo que el colaborador DEBE hacer en el paso (viñetas de la lámina) */
  must: string[];
  /** Ejemplo de guion de la lámina */
  script: string;
  /** Señales que el motor busca para dar el paso por cumplido */
  checklist: { key: string; label: string }[];
}

export const PROTOCOL: Step[] = [
  {
    id: 'bienvenida', n: '01', label: 'Bienvenida', letter: 'S', motto: 'Sorprende con energía',
    color: '#E21600', ink: '#FFFFFF',
    must: [
      'Saluda e indica tu nombre.',
      'Establece contacto visual.',
      'Ten una actitud cálida y enérgica que transmita confianza al cliente.',
    ],
    script: 'Hola. Mi nombre es Carlos. Bienvenido a SuperPet. ¿En qué puedo servirle?',
    checklist: [
      { key: 'saluda', label: 'Saludó al cliente' },
      { key: 'nombre', label: 'Dio su nombre' },
      { key: 'apertura', label: 'Abrió la conversación con calidez' },
    ],
  },
  {
    id: 'necesidad', n: '02', label: 'Identifica la necesidad', letter: 'D', motto: 'Disfruta conversar',
    color: '#FFC107', ink: '#3B2A00',
    must: [
      'Preguntar específicamente por el producto que busca (propósito).',
      'Consultar por la necesidad / esencia.',
    ],
    script: '¿Qué tipo de mascota tiene? ¿Cuál es la edad y tamaño de la mascota? ¿Sufre de alguna enfermedad o es alérgico a algún medicamento? ¿Toma medicamentos prescriptivos por el veterinario?',
    checklist: [
      { key: 'mascota', label: 'Preguntó qué mascota tiene' },
      { key: 'edad_tamano', label: 'Preguntó edad y tamaño' },
      { key: 'salud', label: 'Preguntó por enfermedades, alergias o medicación' },
      { key: 'actual', label: 'Preguntó qué come hoy o qué problema tiene' },
    ],
  },
  {
    id: 'ofrece', n: '03', label: 'Ofrece lo mejor', letter: 'O', motto: 'Ofrece lo mejor',
    color: '#00C4E8', ink: '#04303A',
    must: [
      'Especifica el valor agregado del producto (efectividad, experiencias y asesoramiento correcto).',
      'Mencionar 3 características y 3 beneficios del producto.',
    ],
    script: 'El (producto), que es (características) y le va a permitir a su mascota (beneficio). Coménteme, ¿qué producto se estaría llevando?',
    checklist: [
      { key: 'marca_ok', label: 'Recomendó la marca correcta para la necesidad y la especie' },
      { key: 'tres_carac', label: 'Mencionó 3 características' },
      { key: 'tres_benef', label: 'Conectó 3 beneficios con la necesidad' },
    ],
  },
  {
    id: 'cruzada', n: '04', label: 'Venta cruzada', letter: 'M', motto: 'Mantén contacto',
    color: '#C42BB5', ink: '#FFFFFF',
    must: [
      'Ofrece un producto que complemente el beneficio del producto vendido.',
      'Menciona que varios clientes han realizado la misma compra (experiencia positiva del producto).',
    ],
    script: 'También contamos con este producto y/o en oferta que lo tenemos en stock hasta (fecha límite), que también ayudará en el beneficio de su producto adquirido. Recomendación: antipulgas y antiparasitario.',
    checklist: [
      { key: 'complemento', label: 'Ofreció un complemento coherente con la necesidad' },
      { key: 'especie_ok', label: 'El complemento es de la especie correcta' },
      { key: 'prueba_social', label: 'Usó prueba social o argumento de beneficio' },
    ],
  },
  {
    id: 'fideliza', n: '05', label: 'Fideliza al cliente', letter: 'M', motto: 'Mantén contacto',
    color: '#C42BB5', ink: '#FFFFFF',
    must: [
      'Incentivar el registro en SuperPet Beneficios: el cliente escanea el QR de caja y completa sus datos por WhatsApp.',
      'Explicar que acumula desafíos que liberan cupones canjeables en tienda y en la web.',
      'Validar que los productos que está llevando sean los correctos y su fecha de expiración.',
    ],
    script: '¿Le gustaría registrarse en SuperPet Beneficios? Escanee este QR y en WhatsApp completa sus datos en un minuto. Desde su primera compra empieza a desbloquear desafíos y cupones para su mascota.',
    checklist: [
      { key: 'qr', label: 'Ofreció el registro escaneando el QR (por WhatsApp)' },
      { key: 'beneficio', label: 'Explicó desafíos y cupones, no solo "regístrese"' },
      { key: 'valida', label: 'Validó productos y fecha de vencimiento' },
    ],
  },
  {
    id: 'cierre', n: '06', label: 'Cierre de venta', letter: 'A', motto: 'Agradece con cariño',
    color: '#3B82F6', ink: '#FFFFFF',
    must: [
      'Fideliza con una despedida cálida.',
      'Incentiva que el cliente responda la encuesta de satisfacción con 9 y 10.',
      'Agradece cordialmente su visita.',
    ],
    script: 'Gracias por su compra. Vuelva pronto. Recuerde que le llegará una encuesta para evaluar su experiencia en la tienda. Nos ayudará mucho con su calificación del 9 al 10 si fue satisfactoria.',
    checklist: [
      { key: 'resumen', label: 'Confirmó lo que se lleva y cómo usarlo' },
      { key: 'encuesta', label: 'Pidió la encuesta con 9 o 10' },
      { key: 'despedida', label: 'Agradeció y despidió con calidez' },
    ],
  },
];

export const STEP_ORDER: StepId[] = PROTOCOL.map((s) => s.id);
export const stepById = (id: StepId) => PROTOCOL.find((s) => s.id === id)!;

/** El acrónimo completo, para la pantalla de estudio */
export const SDOMMA = [
  { letter: 'S', motto: 'Sorprende con energía', color: '#E21600' },
  { letter: 'D', motto: 'Disfruta conversar', color: '#FFC107' },
  { letter: 'O', motto: 'Ofrece lo mejor', color: '#00C4E8' },
  { letter: 'M', motto: 'Mantén contacto', color: '#C42BB5' },
  { letter: 'M', motto: 'Mantén contacto', color: '#C42BB5' },
  { letter: 'A', motto: 'Agradece con cariño', color: '#3B82F6' },
];
