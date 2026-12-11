# 🐾 Reto Marcas Exclusivas — SuperPet

Aplicativo web para correr, en vivo y desde el celular, la dinámica de capacitación sobre el
**portafolio de marcas exclusivas**.

Todo es **grupal y en línea**. El facilitador abre una sala y proyecta un QR; los colaboradores
entran desde su celular, **eligen a qué grupo entrar**, le ponen nombre y escudo a su equipo, y
compiten en **tres retos que suman a un solo marcador**. Un ganador.

---

## 🎮 Los tres retos

| # | Reto | Qué hace el grupo |
|---|---|---|
| **1** | **Relacionar** | A cada grupo le toca una ficha de marca distinta y une sus **6 ingredientes con sus 6 beneficios**, contrarreloj (2:30). Los grupos trabajan a la vez. |
| **2** | **Pirámide** | Cada grupo ubica su portafolio (perro o gato, alternado) en los 5 niveles: Mainstream → Premium → Super Premium → Natural → Holístico. También a la vez. |
| **3** | **Preguntas rápidas** | **Por turnos**, en el orden que decide el facilitador. 15 preguntas con **dificultad en aumento**: 5 fáciles (20 s, ×1), 5 intermedias (15 s, ×2), 5 difíciles (10 s, ×3). |

Los tres retos se normalizan a **1000 puntos máximo cada uno**, así que ninguno pesa más que
otro en la suma final.

### El líder marca, el grupo decide

**Antes de cada reto el grupo vota a su líder.** Solo el celular del líder tiene los botones
activos; los demás integrantes ven el mismo tablero en vivo, en modo lectura, para poder
discutir. **Quien ya dirigió un reto no vuelve a aparecer como candidato** mientras queden
compañeros disponibles: los tres retos los dirigen tres personas distintas. Si el grupo tiene
menos de tres integrantes, se permite repetir.

### Preguntas que no se repiten entre grupos

El banco tiene **197 preguntas** (42 fáciles · 101 intermedias · 54 difíciles) generadas del
material oficial: fotos de producto, niveles de pirámide, presentaciones exactas, duplas
ingrediente ↔ beneficio, matriz de posicionamiento, competencia y diferencias entre la versión
perro y la de gato de una misma marca.

Al arrancar el Reto 3 la sala reparte las preguntas en **bloques disjuntos con semilla derivada
del código de sala**: alcanza para **6 grupos × 15 preguntas sin que ninguna se repita**, y el
reparto es estable, así que la pantalla proyectada y el celular del líder muestran siempre lo
mismo.

### En el turno de cada grupo

- La **pantalla del facilitador** muestra la pregunta en grande, con el cronómetro, para proyectar.
- El **celular del líder** muestra la misma pregunta y los botones.
- Los **demás grupos** ven "Turno de Los Colmillos" y el marcador en vivo.
- El facilitador **decide y reordena** los turnos con ↑ / ↓ antes de empezar.

El cronómetro se calcula desde la hora en que la sala mostró la pregunta, no desde cada
dispositivo: todos ven el mismo número.

---

## 🔌 Firebase es obligatorio

La dinámica es en línea entre celulares, así que **necesita su base de datos**. Sin configurarla,
la app lo dice claramente en vez de funcionar a medias.

La sala en vivo usa **Cloud Firestore**.

1. En [console.firebase.google.com](https://console.firebase.google.com), abre el proyecto y crea la base **Firestore**.
2. **Configuración del proyecto → Tus apps → Web (`</>`)** → copia los valores de la app.
3. Ponlos como variables de entorno `VITE_FIREBASE_*` (lista en [`src/config/firebase.ts`](src/config/firebase.ts)):
   en local dentro de `.env.local`, y en Cloudflare en la configuración de compilación.
   **Nunca** en el repositorio: es público.
4. Las reglas de Firestore están en [`firestore.rules`](firestore.rules). Hoy están abiertas
   (cualquiera puede leer y escribir): hay que cerrarlas antes de usarla en serio.

El SDK de Firebase se descarga **solo cuando se usa**, así que el arranque pesa ~125 kB
comprimidos.

### Modo de prueba local

Abrir la app con `?demo=1` corre la sala sobre `localStorage` en vez de Firebase. **No es un modo
para el usuario**: sirve para ensayar los tres retos en varias pestañas sin credenciales, y es lo
que usa `npm run shots`. Quien entra por el QR normal nunca lo ve.

---

## 🚀 Cómo levantarlo

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera /dist listo para publicar
npm run preview  # revisa el build
```

Es una app **Vite + React + TypeScript** con `base: './'`, así que `dist/` funciona en cualquier
hosting estático (Cloudflare, GitHub Pages, Vercel, Netlify).

### Publicar en Cloudflare

`wrangler.jsonc` publica `dist/` como sitio estático en Cloudflare Workers:

```bash
npm run build
npx wrangler deploy
```

### Repartir el acceso

La sala de espera genera el QR de la URL real más un código de 4 letras.
- **Lima:** proyecta el QR.
- **Provincia:** comparte el link por WhatsApp, o dales el código.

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
| Niveles | `#FFCC31` · `#FF3131` · `#8B58B3` · `#31BEF3` · `#318BCC` | cada uno con su tinta validada |
| Escudos de equipo | `#C4241A` · `#1F6FAB` · `#7A46A2` · `#0C7539` · `#A8461A` · `#A32390` | todos con tinta blanca encima |

**Los logotipos van sobre la placa que su tinta necesita**, no sobre el color de su marca:
un logo oscuro (SALVAJE, NATH, WILD) sobre placa blanca, uno de tinta blanca (DOGXTREME,
CATXTREME, CATZILLA, CORE) sobre placa del color de la marca. Al revés desaparecen. Eso lo
define el campo `logoInk` de `src/data/brands.ts`.

---

## 🔍 Revisar sin adivinar

Tres scripts para no trabajar a ciegas:

```bash
npm run contrast    # valida TODA la paleta contra WCAG AA y falla si algo no llega
npm run quiz        # revisa el banco de preguntas del Reto 3
npm run shots       # ensaya la dinámica completa con 4 celulares y captura cada pantalla
```

**`npm run contrast`** mide los tokens de `global.css`, los cinco niveles de `tiers.ts`, los
colores de equipo de `teams.ts` y **los 14 logotipos contra la placa en la que realmente se
dibujan**. Si algún par baja de 4.5:1 (3:1 para texto grande y gráficos) imprime `FALLA` y sale
con error.

**`npm run quiz`** revisa que ninguna pregunta se repita dentro del banco (ni el enunciado con
las mismas opciones, que en pantalla se ven idénticas), que la respuesta correcta siempre esté
entre las alternativas, que cada nivel alcance para 6 grupos y que **dos grupos nunca reciban la
misma pregunta**.

**`npm run shots`** necesita el build servido:

```bash
npm run build && npm run preview   # en otra terminal
npm run shots
```

Abre cuatro "celulares" a la vez —el facilitador y tres colaboradores— y recorre la dinámica
entera: sala de espera → escudo del equipo → los tres retos → podio. Guarda 20 capturas en
`design/` y **falla** si el líder de un reto vuelve a dirigir el siguiente, si alguien que no es
líder puede marcar, si dos grupos comparten pregunta, o si hay errores de consola o imágenes
rotas. Correr los tres antes de publicar.

---

## 📦 Dónde editar el contenido

| Archivo | Qué contiene |
|---|---|
| `src/data/brands.ts` | Las 14 fichas: nivel, especie, presentaciones y las 6 duplas ingrediente → beneficio |
| `src/data/tiers.ts` | Los 5 niveles con su color y su descripción de cliente objetivo |
| `src/data/positioning.ts` | Matriz de posicionamiento y marcas de la competencia |
| `src/data/quiz.ts` | Generador del banco y el reparto sin solapamiento entre grupos |
| `src/game/teams.ts` | Colores, formas y símbolos disponibles para el escudo |
| `src/game/scoring.ts` | Cómo se normalizan los tres retos a 1000 puntos cada uno |
| `src/net/types.ts` | El modelo de la sala: fases, equipos, líderes por reto y orden de turnos |

Los logotipos, fotos de producto y colores se extrajeron del material oficial y viven en
`public/brands/` y `public/products/`.

---

## 🗂 El modelo de la sala

```
rooms/{code}/
  hostUid, phase, createdAt, nGroups
  order[]                       ← el orden de turnos que define el facilitador
  turn                          ← grupo que está jugando el Reto 3
  players/{uid}   { name, avatar, teamId, online, lastSeen }
  teams/{id} {
    name, emblem { shape, color, icon }
    leaders { r1, r2, r3 }      ← uid del líder de cada reto
    votes/{reto}/{votante} = candidato
    scores { r1, r2, r3 }
    match   { brandId, solved[], mistakes, startedAt, finishedAt }
    pyramid { species, placed{}, mistakes, startedAt, finishedAt }
    quiz    { questions[], idx, answers{}, shownAt, finishedAt }
  }
```

`phase`: `lobby` → `vote1` → `r1` → `vote2` → `r2` → `vote3` → `r3` → `podium`.

Los grupos que quedan vacíos no ocupan turno ni aparecen en el podio. Si el facilitador corta un
reto antes de tiempo, cada grupo se queda con lo que alcanzó a resolver.

---

## 📱 Compatibilidad

Optimizado para celular (360–430 px) y usable en tablet y escritorio. Botones grandes, alto
contraste y una sola acción por pantalla, pensado para colaboradores con poca familiaridad con
la tecnología. Cada interacción tiene animación, sonido sintetizado (Web Audio, sin archivos
externos), vibración háptica y confeti en los logros.
