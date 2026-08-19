# 🐾 Reto Marcas Exclusivas — SuperPet

Aplicativo web interactivo (tipo videojuego) para capacitar a los colaboradores de tienda en
**marcas exclusivas, sus características, beneficios, presentaciones, juguetes y el protocolo de venta**.

Está pensado para entrar **escaneando un QR desde el celular**: no requiere instalación,
funciona en cualquier navegador y guarda el avance en el propio equipo.

---

## 🎮 Qué contiene

| Modo | Qué se practica |
|---|---|
| **Relaciona la Marca** | El clásico de las cartillas: unir cada **característica** con su **beneficio**, con las 6 duplas de cada marca desordenadas, cronómetro, racha y repaso final. |
| **Arma la Pirámide** | Ubicar las 9 marcas en su nivel: Mainstream → Premium → Super Premium → Natural → Holístico. |
| **Presentaciones** | Reconocer la marca por su foto de producto, la especie a la que va dirigida, sus presentaciones reales y su nivel de pirámide. |
| **Zona Juguetes** | 4 retos: etapa de vida (cachorro/joven/adulto/senior), tipo ↔ beneficio, tamaño del perro y seguridad. |
| **Role Play de Venta** | 6 clientes con necesidades reales; se atiende paso a paso con el protocolo **Bienvenida → Indaga → Ofrece → Venta cruzada → Afiliación → Cierre**, conectando la necesidad con la característica y el beneficio correctos. |
| **Modo Equipos** | Reemplaza la dinámica física: sortea marcas por grupo, cronómetro de trabajo, pantalla de exposición donde el facilitador marca ✅/❌ y podio final. |
| **Estudiar** | Todo el material del PDF consultable: marcas, pirámide, juguetes y protocolo. |
| **Medallas / Ranking** | 9 medallas, niveles, XP y ranking local del dispositivo. |
| **Modo Facilitador** | Genera el **QR de la URL** para proyectar, más la guía de cómo correr la dinámica en 45–60 min. |

Cada interacción tiene animación (framer-motion), sonido sintetizado (Web Audio: click, acierto,
error, racha, medalla, victoria), vibración háptica y confeti en los logros.

---

## 🚀 Cómo levantarlo

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera /dist listo para publicar
npm run preview  # revisa el build
```

### Publicar desde Google AI Studio / GitHub
El proyecto es una app **Vite + React + TypeScript** estándar, con `base: './'`, así que el
contenido de `dist/` funciona en cualquier hosting estático (AI Studio, GitHub Pages, Vercel, Netlify).
Una vez publicado, entra a **Modo Facilitador** dentro del app: ahí se genera automáticamente el
**QR de la URL real** para proyectar o imprimir.

---

## 🎨 Colores corporativos

Toda la paleta vive en las variables de `:root` de [`src/styles/global.css`](src/styles/global.css).
Los valores actuales se extrajeron directamente del material PDF:

| Variable | Valor | Uso |
|---|---|---|
| `--sp-red` | `#FF1209` | Rojo SuperPet, botón principal |
| `--sp-yellow` | `#FFC800` | Acento, XP, resaltados |
| `--sp-cream` | `#FFE699` | Acento suave |
| `--tier-mainstream` … `--tier-holistico` | tomados de la pirámide del material | Niveles nutricionales |

**Para aplicar el manual de marca oficial basta con cambiar esas variables**; no hay colores
corporativos escritos a mano en ningún componente. Los colores propios de cada marca de alimento
están en `src/data/brands.ts` (`color` y `color2`).

---

## 📦 Contenido y assets

- Los **logotipos**, las **fotos de presentaciones** y las **imágenes de juguetes** se extrajeron del
  PDF original y viven en `public/brands`, `public/products` y `public/toys`.
- El **logo SuperPet** está en `public/logo/superpet.png`.
- Cada marca declara `logoOnDark` para que los logotipos de tinta clara (DOGXTREME, CATXTREME,
  CATZILLA) se muestren sobre placa oscura y siempre sean legibles.

### Dónde editar el contenido

| Archivo | Qué contiene |
|---|---|
| `src/data/brands.ts` | Las 9 marcas: nivel, especie, las 6 duplas característica ↔ beneficio y las presentaciones. |
| `src/data/toys.ts` | Juguetes por etapa, tipos y beneficios, tamaños y reglas de seguridad. |
| `src/data/roleplay.ts` | Los 6 casos de role play y las opciones de cada paso del protocolo. |

> ⚠️ **Nota sobre las presentaciones:** los nombres y pesos se leyeron de las fotos de producto del
> PDF. Antes de la capacitación conviene validarlos contra el maestro de productos vigente y
> corregirlos en `src/data/brands.ts` si hiciera falta.

---

## 📱 Compatibilidad

- Optimizado para celular (360–430 px) y usable en tablet y escritorio.
- Botones grandes, textos de alto contraste y una sola acción por pantalla, pensado para
  colaboradores con poca familiaridad con la tecnología.
- El avance, las medallas y el ranking se guardan en `localStorage` del navegador de cada equipo.
