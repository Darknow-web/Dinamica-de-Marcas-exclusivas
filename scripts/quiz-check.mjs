#!/usr/bin/env node
/**
 * Revisa el banco de preguntas del Reto 3:
 *  · que ninguna pregunta se repita dentro del banco (ni el enunciado con las
 *    mismas opciones, que en pantalla se ven idénticas),
 *  · que cada nivel alcance para 6 grupos,
 *  · que dos grupos nunca reciban la misma pregunta.
 * Uso: npm run quiz
 */
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Las imágenes no importan acá: se reemplazan por su nombre de archivo.
const stubAssets = {
  name: 'stub-assets',
  setup(b) {
    b.onResolve({ filter: /\.(png|jpe?g|svg|webp)$/ }, (a) => ({ path: a.path, namespace: 'asset' }));
    b.onLoad({ filter: /.*/, namespace: 'asset' }, (a) => ({ contents: `export default ${JSON.stringify(a.path)}`, loader: 'js' }));
  },
};

const out = join(mkdtempSync(join(tmpdir(), 'quiz-')), 'quiz.mjs');
await build({
  entryPoints: ['src/data/quiz.ts'], bundle: true, format: 'esm', outfile: out,
  platform: 'node', plugins: [stubAssets], logLevel: 'error',
});
const { buildQuizSets, poolSizes, PER_LEVEL, LEVEL_ORDER, allQuestions } = await import(out);

let fallas = 0;
const mal = (m) => { console.log(`   ✗ ${m}`); fallas++; };

/* 1 · el banco no debe traer preguntas gemelas */
const banco = allQuestions();
const vistas = new Map();
for (const q of banco) {
  const clave = `${q.prompt} ⇢ ${[...q.options].sort().join('|')}`;
  if (vistas.has(clave)) mal(`dos preguntas se ven iguales en pantalla: "${q.prompt}" (${vistas.get(clave)} y ${q.id})`);
  else vistas.set(clave, q.id);
}
const ids = banco.map((q) => q.id);
if (new Set(ids).size !== ids.length) mal('hay ids repetidos en el banco');
for (const q of banco) {
  if (!q.options.includes(q.answer)) mal(`${q.id}: la respuesta no está entre las opciones`);
  if (new Set(q.options).size !== q.options.length) mal(`${q.id}: opciones repetidas`);
  if (q.options.length < 4) mal(`${q.id}: solo ${q.options.length} alternativas`);
  if (!q.why?.trim()) mal(`${q.id}: sin explicación`);
}

/* 2 · cada nivel debe alcanzar para 6 grupos */
const sizes = poolSizes();
console.log(`\n  Banco: ${banco.length} preguntas —`, LEVEL_ORDER.map((l) => `${l} ${sizes[l]}`).join(' · '));
for (const l of LEVEL_ORDER) {
  if (sizes[l] < PER_LEVEL * 6) mal(`nivel ${l}: ${sizes[l]} preguntas, no alcanza para 6 grupos (${PER_LEVEL * 6})`);
}

/* 3 · ningún grupo comparte pregunta con otro */
for (const n of [2, 3, 4, 5, 6]) {
  const sets = buildQuizSets(n, 'SALA');
  const grupos = Object.values(sets);
  const todas = grupos.flatMap((g) => g.map((q) => q.id));
  const repes = todas.filter((id, i) => todas.indexOf(id) !== i);
  const largos = grupos.map((g) => g.length);
  const orden = grupos[0].map((q) => q.level).join(',');
  if (repes.length) mal(`${n} grupos: ${new Set(repes).size} preguntas repetidas entre grupos`);
  if (largos.some((x) => x !== PER_LEVEL * 3)) mal(`${n} grupos: alguno no recibió ${PER_LEVEL * 3} preguntas (${largos.join('/')})`);
  const esperado = LEVEL_ORDER.flatMap((l) => Array(PER_LEVEL).fill(l)).join(',');
  if (orden !== esperado) mal(`${n} grupos: la dificultad no sube (${orden})`);
  console.log(`   · ${n} grupos: ${largos.join('/')} preguntas, 0 repetidas, dificultad en aumento`);
}

if (fallas) { console.log(`\n  ${fallas} problema(s).\n`); process.exit(1); }
console.log('\n  El banco de preguntas está sano.\n');
