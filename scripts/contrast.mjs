#!/usr/bin/env node
/**
 * Valida el contraste de la paleta contra WCAG AA.
 * Falla (exit 1) si algún par baja del mínimo. Correr con: npm run contrast
 */
import { readFileSync } from 'node:fs';

const lum = (hex) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** Lee las variables de :root de global.css para probar los tokens reales */
const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
const T = {};
for (const [, name, val] of css.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{3,8})\s*;/g)) T[name] = val;

const BRANDS = readFileSync(new URL('../src/data/brands.ts', import.meta.url), 'utf8');
/** Cada ficha con el color de su marca, la tinta de su logo y su placa */
const brands = [...BRANDS.matchAll(
  /id: '([\w-]+)',[\s\S]{0,700}?color: '(#[0-9A-Fa-f]{6})'[\s\S]{0,700}?logoInk: '(light|dark)',(?:\s*plate: '(#[0-9A-Fa-f]{6})',)?/g
)].map(([, id, color, ink, plate]) => ({ id, color, ink, plate }));

/** Los niveles se leen de tiers.ts: es lo que usan los componentes de verdad */
const TIERS = readFileSync(new URL('../src/data/tiers.ts', import.meta.url), 'utf8');
const tierRows = [...TIERS.matchAll(
  /id: '(\w+)', label: '([^']+)',[^\n]*?color: '(#[0-9A-Fa-f]{6})', ink: '(#[0-9A-Fa-f]{6})', deep: '(#[0-9A-Fa-f]{6})'/g
)].map(([, id, label, color, ink, deep]) => ({ id, label, color, ink, deep }));

/** [etiqueta, primer plano, fondo, mínimo] */
const checks = [
  ['Texto sobre tarjeta',            T.ink,        T.card,    4.5],
  ['Texto sobre fondo de página',    T.ink,        T.bg,      4.5],
  ['Texto secundario sobre tarjeta', T['ink-dim'], T.card,    4.5],
  ['Texto secundario sobre página',  T['ink-dim'], T.bg,      4.5],
  ['Texto sobre superficie arena',   T.ink,        T.arena,   4.5],
  ['Blanco sobre botón rojo',        '#FFFFFF',    T.red,     4.5],
  ['Rojo sobre tarjeta',             T.red,        T.card,    4.5],
  ['Verde de acierto sobre tarjeta', T.ok,         T.card,    4.5],
  ['Rojo de error sobre tarjeta',    T.bad,        T.card,    4.5],
];

// Niveles: tal como los usan los componentes (tiers.ts, no los tokens CSS)
for (const t of tierRows) {
  checks.push([`Nivel ${t.label}: tinta sobre su color`, t.ink, t.color, 4.5]);
  checks.push([`Nivel ${t.label}: color oscuro sobre blanco`, t.deep, '#FFFFFF', 3]);
}
if (tierRows.length !== 5) checks.push(['tiers.ts: se esperaban 5 niveles', '', '', 4.5]);

// Cada logotipo contra la placa en la que se dibuja de verdad
for (const b of brands) {
  const plate = b.ink === 'light' ? (b.plate ?? b.color) : '#FFFFFF';
  const ink = b.ink === 'light' ? '#FFFFFF' : b.color;
  checks.push([`Logo ${b.id} sobre su placa`, ink, plate, 3]);
}
if (brands.length !== 14) checks.push([`brands.ts: se leyeron ${brands.length} fichas, se esperaban 14`, '', '', 4.5]);

// Colores de equipo: siempre llevan tinta blanca encima (escudo, banners, podio)
const TEAMS = readFileSync(new URL('../src/game/teams.ts', import.meta.url), 'utf8');
const teamColors = [...TEAMS.matchAll(/color: '(#[0-9A-Fa-f]{6})', label: '([^']+)'/g)]
  .map(([, color, label]) => ({ color, label }));
for (const t of teamColors) checks.push([`Equipo ${t.label}: blanco sobre su color`, '#FFFFFF', t.color, 4.5]);
if (teamColors.length < 6) checks.push([`teams.ts: solo ${teamColors.length} colores de equipo`, '', '', 4.5]);

let failed = 0;
const pad = (s, n) => s.padEnd(n);
console.log('\n  CONTRASTE — mínimo AA (4.5:1 texto normal · 3:1 texto grande y gráficos)\n');
for (const [label, fg, bg, min] of checks) {
  if (!fg || !bg) { console.log(`  ${pad(label, 44)} — token faltante (${fg} / ${bg})`); failed++; continue; }
  const r = ratio(fg, bg);
  const pass = r >= min;
  if (!pass) failed++;
  console.log(`  ${pass ? '✓' : '✗'} ${pad(label, 44)} ${r.toFixed(2).padStart(6)}:1   min ${min}   ${fg} sobre ${bg}${pass ? '' : '   <-- FALLA'}`);
}
console.log(failed
  ? `\n  ${failed} combinación(es) por debajo del mínimo. Corrige los tokens antes de publicar.\n`
  : `\n  Las ${checks.length} combinaciones pasan.\n`);
process.exit(failed ? 1 : 0);
