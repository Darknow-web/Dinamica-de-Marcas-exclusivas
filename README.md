# 🐾 Reto Marcas Exclusivas — SuperPet

Aplicativo web interactivo para capacitar a los colaboradores de tienda en el
**portafolio de marcas exclusivas** y en el **protocolo de venta SDOMMA**.

Se entra escaneando un QR desde el celular: no requiere instalación y guarda el avance
en el propio equipo.

---

## 🎮 Qué contiene

### Se juega solo
| Modo | Qué se practica |
|---|---|
| **Relaciona la Ficha** | La dinámica de las cartillas: unir los 6 ingredientes de una ficha con sus 6 beneficios, contrarreloj. 14 fichas (7 de perro + 7 de gato). |
| **Arma la Pirámide** | Ubicar cada marca en su nivel: Mainstream → Premium → Super Premium → Natural → Holístico, con los colores oficiales de la lámina. |
| **Desafío de Marcas** | Quiz en 3 niveles. **Fácil** (20 s, ×1): marca, especie y nivel. **Medio** (15 s, ×2): presentaciones exactas e ingrediente ↔ beneficio. **Difícil** (10 s, ×3): posicionamiento, contra qué competidor peleamos y diferencias entre la versión perro y gato de una misma marca. |
| **Atención al Cliente** | Simulación conversacional con 10 clientes distintos. |

### Se juega en equipo — Sala en Vivo
| Etapa | Qué pasa |
|---|---|
| **Sala** | El facilitador abre una sala con código de 4 letras. Los conectados aparecen en vivo. |
| **Sorteo** | La app reparte a las personas en equipos y distribuye **las 14 fichas de forma equitativa**, mezclando perro/gato y todos los niveles (con 4 equipos: 4/4/3/3). |
| **Nombre del grupo** | Cada integrante propone y vota desde su celular; gana el más votado. |
| **Exposición** | Cada equipo pasa adelante y el facilitador califica ✅/❌ dupla por dupla. |
| **Ronda de velocidad** | La app sortea **un representante distinto por equipo en cada pregunta**. Solo él ve los botones; gana puntos por acertar y por rapidez. |
| **Podio** | Animación con 1.º, 2.º y 3.º, y una tarjeta del equipo que más debe reforzar. |

Cada interacción tiene animación, sonido sintetizado (Web Audio, sin archivos externos),
vibración háptica y confeti en los logros. **22 medallas** en cuatro grupos y una tabla de
clasificación que suma el puntaje individual **más** lo que aportó su equipo.

---

## 🤝 El role play

Es una **conversación con estado**, no un cuestionario.

- Cada paso ofrece **opciones escritas a mano, y cada opción trae la respuesta exacta que el
  cliente le da a esa opción**. El cliente nunca contesta algo que no corresponde.
- El cliente llega con una frase y **su necesidad real está oculta** — solo la suelta si se le
  pregunta bien. Si preguntas la edad, te contesta la edad.
- Hay **interés** y **confianza**. Solo la opción correcta suma; una tibia casi no mueve la aguja
  y no completa el paso; una mala baja fuerte y el cliente lo dice con sus palabras.
- **Insistir con lo mismo no suma nunca** y el cliente se impacienta: *"Ya le dije. ¿Me está
  escuchando?"*
- Cuando acepta la marca **lanza su objeción** y no se avanza hasta resolverla: "en la veterinaria
  me lo dan más barato", "solo estaba mirando", "mi perro no va a querer el cambio".
- **Se va si lo pierdes.** Nunca aparece un "te equivocaste", sino lo que diría una persona:
  *"Ya, gracias, voy a ver en otro lado."*
- A mitad de la atención saltan **incidentes de servicio**: otro cliente interrumpe, se forma cola
  en caja, se rompe un empaque.
- Al terminar se entrega un **acta de venta**: nota por cada paso del SDOMMA, qué se llevó el
  cliente, qué se hizo bien y qué mejorar.

Con la key de Gemini configurada, el cliente además conversa libremente. Sin ella corre el árbol
escrito, que es el modo por defecto.

El paso 05 refleja la mecánica vigente: el cliente **escanea el QR de caja, se registra por
WhatsApp en SuperPet Beneficios** y desbloquea desafíos que liberan cupones. Pedirle el DNI a
mano cuenta como error.

---

## 🔌 Servicios externos (opcionales)

La app **funciona completa sin configurar nada**. Ambos servicios degradan solos:

| Servicio | Si está configurado | Si no |
|---|---|---|
| **Firebase** | Sala en vivo real entre celulares: conectados, equipos, pulsador | **Modo local**: el facilitador corre toda la dinámica desde su celular |
| **Gemini** | El cliente conversa libremente y evalúa texto abierto | **Diálogo escrito a mano**: mismas objeciones y mismo cierre, sin internet |

El estado de ambos se ve en **Modo Facilitador**.

### Activar la sala en vivo
1. Crea un proyecto en [console.firebase.google.com](https://console.firebase.google.com).
2. Menú **Realtime Database** → Crear base de datos → modo de prueba.
3. **Configuración del proyecto → Tus apps → Web (`</>`)** → registra la app.
4. Pega los valores en [`src/config/firebase.ts`](src/config/firebase.ts). Listo.

### Activar el cliente con IA
La key se lee de `process.env.API_KEY`. **En Google AI Studio ya viene incluida**, no hay que hacer nada.
En otro hosting, define `API_KEY` o `GEMINI_API_KEY` al construir.

> ⚠️ Una API key en el navegador es visible para quien abra la app. Para una capacitación interna
> es aceptable; si se publica al público conviene ponerla detrás de un proxy.

---

## 🚀 Cómo levantarlo

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera /dist listo para publicar
npm run preview  # revisa el build
```

Es una app **Vite + React + TypeScript** con `base: './'`, así que `dist/` funciona en
cualquier hosting estático (AI Studio, GitHub Pages, Vercel, Netlify).
Los SDK de Firebase y Gemini se descargan **solo cuando se usan**, así que el arranque
pesa ~150 kB comprimidos.

### Repartir el acceso
En **Modo Facilitador** se genera el QR de la URL real.
- **Lima:** proyecta o imprime el QR.
- **Provincia:** comparte el link por WhatsApp; para la sala en vivo se suma el código de 4 letras.

---

## 🎨 Colores corporativos

Todo vive en las variables `:root` de [`src/styles/global.css`](src/styles/global.css).
La app es **clara**, siguiendo el manual: el Azul Oscuro es el color de **texto**, no de fondo.

| Rol | Color | Contraste verificado |
|---|---|---|
| Fondo de página | Beige `#FFECE5` | — |
| Tarjetas | Blanco `#FFFFFF` | — |
| Texto | Azul Oscuro `#060643` | 18.8:1 sobre blanco |
| Texto secundario | `#4A4E78` | 7.9:1 sobre blanco |
| Acción | Rojo SuperPet `#E21600` | blanco encima 4.8:1 |
| Superficie de apoyo | Arena `#F4D0A8` | texto encima 13.0:1 |
| SDOMMA | `#E21600` · `#FFC107` · `#00C4E8` · `#C42BB5` · `#3B82F6` | cada uno con su tinta validada |
| Niveles | `#FFCC31` · `#FF3131` · `#8B58B3` · `#31BEF3` · `#318BCC` | ídem |

**Los logotipos van sobre la placa que su tinta necesita**, no sobre el color de su marca:
un logo oscuro (SALVAJE, NATH, WILD) sobre placa blanca, uno de tinta blanca (DOGXTREME,
CATXTREME, CATZILLA, CORE) sobre placa del color de la marca. Al revés desaparecen. Eso lo
define el campo `logoInk` de `src/data/brands.ts`.

---

## 🔍 Revisar el diseño sin adivinar

Dos scripts para no trabajar a ciegas:

```bash
npm run contrast    # valida TODA la paleta contra WCAG AA y falla si algo no llega
npm run shots       # captura las 25 pantallas a 390 px en design/
```

`npm run contrast` mide los tokens de `global.css`, los cinco niveles de `tiers.ts` y **los 14
logotipos contra la placa en la que realmente se dibujan**. Si algún par baja de 4.5:1 (3:1 para
texto grande y gráficos) imprime `FALLA` y sale con error. Correrlo antes de publicar.

`npm run shots` necesita el build servido:

```bash
npm run build && npm run preview   # en otra terminal
npm run shots
```

Además de las capturas, avisa si hay errores de consola o imágenes rotas.

---

## 📦 Dónde editar el contenido

| Archivo | Qué contiene |
|---|---|
| `src/data/brands.ts` | Las 14 fichas: nivel, especie, presentaciones y las 6 duplas ingrediente → beneficio |
| `src/data/tiers.ts` | Los 5 niveles con su color y su descripción de cliente objetivo |
| `src/data/positioning.ts` | Matriz de posicionamiento y marcas de la competencia |
| `src/data/protocol.ts` | Los 6 pasos del SDOMMA con su checklist y guion |
| `src/data/catalog.ts` | Catálogo de venta cruzada y el programa SuperPet Beneficios |
| `src/data/clients.ts` | Los 10 casos de cliente con objeciones, trampas e incidentes |
| `src/data/quiz.ts` | Generador de preguntas de los 3 niveles |
| `src/data/dialogue.ts` | Las opciones de cada paso del role play con la respuesta del cliente a cada una |

Los logotipos, fotos de producto y colores se extrajeron del material oficial y viven en
`public/brands/` y `public/products/`. Si dejas los archivos oficiales del logo SuperPet en
`public/logo/`, se reemplazan sin tocar código.

---

## 📱 Compatibilidad

Optimizado para celular (360–430 px) y usable en tablet y escritorio. Botones grandes, alto
contraste y una sola acción por pantalla, pensado para colaboradores con poca familiaridad
con la tecnología. El avance se guarda en `localStorage` de cada equipo.
