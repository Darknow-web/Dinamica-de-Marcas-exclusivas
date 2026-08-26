#!/usr/bin/env node
/**
 * Ensayo completo de la dinámica en modo demo, con cuatro "celulares" a la vez:
 * el facilitador y tres colaboradores. Recorre sala de espera → identidad del
 * grupo → los tres retos → podio, guarda una captura de cada pantalla en
 * design/ y revisa lo que no se ve en una foto:
 *
 *   · que el líder de un reto no vuelva a dirigir el siguiente,
 *   · que solo el líder tenga los botones activos,
 *   · que dos grupos no reciban la misma pregunta,
 *   · que no haya errores de consola ni imágenes rotas.
 *
 * Requiere el build servido:  npm run build && npm run preview
 * Uso: npm run shots
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const URL = process.env.SHOTS_URL || 'http://localhost:4173/';
const OUT = 'design';
const EXEC = process.env.CHROMIUM_PATH || undefined;

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch(EXEC ? { executablePath: EXEC } : {});
// un solo contexto: la sala de prueba vive en localStorage y así la comparten
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

const problemas = [];
const mal = (m) => { problemas.push(m); console.log(`   ✗ ${m}`); };
const shot = async (pg, n) => { await pg.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); console.log(`  · ${n}`); };
const vigilar = (pg, quien) => {
  pg.on('pageerror', (e) => mal(`${quien}: ${e.message}`));
  pg.on('console', (m) => {
    const t = m.text();
    if (m.type() === 'error' && !t.includes('ERR_CONNECTION') && !t.includes('fonts')) mal(`${quien} en consola: ${t}`);
  });
};

console.log(`\n  Ensayando ${URL} en modo demo, a 390 px…\n`);

/* ── el facilitador abre la sala ── */
const host = await ctx.newPage();
vigilar(host, 'facilitador');
await host.goto(`${URL}?demo=1&p=Carlos`, { waitUntil: 'domcontentloaded' });
await host.evaluate(() => localStorage.clear());
await host.reload({ waitUntil: 'domcontentloaded' });
await host.waitForTimeout(700);
await shot(host, '01-entrada');
await host.fill('input[placeholder="Tu nombre"]', 'Carlos');
await host.getByRole('button', { name: /Soy el facilitador/ }).click();
await host.waitForTimeout(400);
await host.locator('.chip', { hasText: /^3$/ }).first().click();
await host.getByRole('button', { name: /Abrir la sala/ }).click();
await host.waitForTimeout(1600);
const code = (await host.locator('.room-code').innerText()).trim();
console.log(`\n  Sala ${code}\n`);
await shot(host, '02-sala-qr');

/* ── tres colaboradores entran y eligen grupo ── */
const equipoDe = { Ana: 0, Beto: 0, Cyn: 1 };
const jugadores = [];
for (const nombre of Object.keys(equipoDe)) {
  const pg = await ctx.newPage();
  vigilar(pg, nombre);
  await pg.goto(`${URL}?demo=1&p=${nombre}&sala=${code}`, { waitUntil: 'domcontentloaded' });
  await pg.waitForTimeout(700);
  await pg.fill('input[placeholder="Tu nombre"]', nombre);
  await pg.getByRole('button', { name: 'Entrar', exact: true }).click();
  await pg.waitForTimeout(1200);
  if (nombre === 'Ana') await shot(pg, '03-elegir-equipo');
  await pg.locator('.team-card').nth(equipoDe[nombre]).click();
  await pg.waitForTimeout(800);
  jugadores.push({ nombre, pg });
}
const [ana, beto, cyn] = jugadores;

/* ── el grupo se pone nombre y escudo ── */
await ana.pg.fill('input[aria-label="Nombre del equipo"]', 'Los Colmillos');
await ana.pg.waitForTimeout(400);
await ana.pg.getByRole('button', { name: 'editar' }).click();
await ana.pg.waitForTimeout(400);
await ana.pg.locator('.emb-swatch').nth(3).click();
await ana.pg.waitForTimeout(250);
await ana.pg.locator('.emb-opt').nth(2).click();
await ana.pg.waitForTimeout(600);
await shot(ana.pg, '04-escudo');
await host.waitForTimeout(700);
await shot(host, '05-sala-llena');

const votarTodos = async (fase) => {
  for (const j of jugadores) {
    if (!(await j.pg.locator('.opt').count())) { mal(`${fase}: ${j.nombre} no ve candidatos a líder`); continue; }
    await j.pg.locator('.opt').first().click();
    await j.pg.waitForTimeout(450);
  }
};
const candidatos = async (pg) =>
  (await pg.locator('.opt').allInnerTexts()).map((t) => t.split('\n').map((s) => s.trim()).filter(Boolean)[0]);

/* ── RETO 1 · relacionar ── */
await host.getByRole('button', { name: /Empezar el Reto 1/ }).click();
await host.waitForTimeout(1400);
await shot(ana.pg, '06-votacion-lider');
await votarTodos('votación 1');
await host.waitForTimeout(700);
await host.getByRole('button', { name: /Empezar (Reto 1|igual)/ }).click();
await host.waitForTimeout(1800);

const lider1 = (await ana.pg.locator('.tile:not([disabled])').count()) ? ana : beto;
const mira1 = lider1 === ana ? beto : ana;
console.log(`  líder del Reto 1: ${lider1.nombre}`);
await shot(lider1.pg, '07-r1-lider');
await shot(mira1.pg, '08-r1-espectador');
if (!(await mira1.pg.locator('.tile[disabled]').count())) mal('en el Reto 1 un integrante que no es líder puede marcar');

const resolverDuplas = async (pg) => {
  const izq = () => pg.locator('.match-grid > div:nth-child(3) .tile:not([disabled])');
  const der = () => pg.locator('.match-grid > div:nth-child(4) .tile:not([disabled])');
  for (let ronda = 0; ronda < 8; ronda++) {
    const n = await izq().count();
    if (!n) break;
    let hecho = false;
    for (let d = 0; d < (await der().count()) && !hecho; d++) {
      await izq().first().click({ timeout: 4000 }).catch(() => {});
      await pg.waitForTimeout(120);
      await der().nth(d).click({ timeout: 4000 }).catch(() => {});
      await pg.waitForTimeout(800);
      if ((await izq().count()) < n) hecho = true;
    }
    if (!hecho) break;
  }
};
await resolverDuplas(lider1.pg);
await resolverDuplas(cyn.pg);   // Cyn está sola: es su propia líder
await host.waitForTimeout(1600);
await shot(lider1.pg, '09-r1-resultado');
await shot(host, '10-r1-facilitador');

/* ── RETO 2 · pirámide ── */
await host.getByRole('button', { name: /al Reto 2/ }).click();
await host.waitForTimeout(1500);
const cands2 = await candidatos(ana.pg);
console.log(`  candidatos al Reto 2: ${cands2.join(' | ')}`);
if (cands2.some((c) => c?.includes(lider1.nombre))) mal(`${lider1.nombre} dirigió el Reto 1 y vuelve a salir de candidato en el Reto 2`);
await votarTodos('votación 2');
await host.waitForTimeout(700);
await host.getByRole('button', { name: /Empezar (Reto 2|igual)/ }).click();
await host.waitForTimeout(1800);

const lider2 = (await ana.pg.locator('.logo-plate.pick').count()) ? ana : beto;
const mira2 = lider2 === ana ? beto : ana;
console.log(`  líder del Reto 2: ${lider2.nombre}`);
if (lider1.nombre === lider2.nombre) mal('el mismo integrante dirigió el Reto 1 y el Reto 2');
if (await mira2.pg.locator('.logo-plate.pick').count()) mal('en el Reto 2 un integrante que no es líder puede marcar');
await shot(lider2.pg, '11-r2-piramide');
await shot(mira2.pg, '12-r2-espectador');

const armarPiramide = async (pg) => {
  for (let ronda = 0; ronda < 12; ronda++) {
    const n = await pg.locator('.logo-plate.pick').count();
    if (!n) break;
    let hecho = false;
    for (let nivel = 0; nivel < 5 && !hecho; nivel++) {
      // tras un fallo la placa sigue marcada: volver a tocarla la desmarcaría
      if (!(await pg.locator('.logo-plate.sel').count())) {
        await pg.locator('.logo-plate.pick').first().click({ timeout: 4000 }).catch(() => {});
        await pg.waitForTimeout(150);
      }
      await pg.locator('.pyr-step').nth(nivel).click({ timeout: 4000 }).catch(() => {});
      await pg.waitForTimeout(700);
      if ((await pg.locator('.logo-plate.pick').count()) < n) hecho = true;
    }
    if (!hecho) break;
  }
};
await armarPiramide(lider2.pg);
await armarPiramide(cyn.pg);
await host.waitForTimeout(1500);
await shot(lider2.pg, '13-r2-resultado');
await shot(host, '14-r2-facilitador');

/* ── RETO 3 · preguntas rápidas, por turnos ── */
await host.getByRole('button', { name: /al Reto 3/ }).click();
await host.waitForTimeout(1600);
await votarTodos('votación 3');
await host.waitForTimeout(700);
await host.getByRole('button', { name: /Empezar (Reto 3|igual)/ }).click();
await host.waitForTimeout(2000);
await shot(host, '15-r3-proyectado');

const porTurno = [];
for (let turno = 0; turno < 6; turno++) {
  let marca = null;
  for (const j of jugadores) {
    if (await j.pg.locator('.opt:not([disabled])').count()) { marca = j; break; }
  }
  if (!marca) {
    const seguir = host.locator('button', { hasText: /Turno del siguiente|Ver el podio/ });
    if (await seguir.count()) { await seguir.first().click(); await host.waitForTimeout(1800); continue; }
    break;
  }
  const mira = jugadores.find((j) => j !== marca);
  if (turno === 0) {
    console.log(`  líder del Reto 3: ${marca.nombre}`);
    await shot(marca.pg, '16-r3-lider');
    await shot(mira.pg, '17-r3-espectador');
    if (!(await mira.pg.locator('.opt[disabled]').count())) mal('en el Reto 3 alguien que no es líder puede marcar');
  }

  const set = [];
  for (let k = 0; k < 20; k++) {
    const opts = marca.pg.locator('.opt:not([disabled])');
    if (!(await opts.count())) break;
    const prompt = await marca.pg.locator('h3').first().innerText().catch(() => '');
    const alts = (await marca.pg.locator('.opt').allInnerTexts()).map((t) => t.trim()).sort().join('|');
    if (prompt) set.push(`${prompt.trim()} ⇢ ${alts}`);
    await opts.first().click();
    await marca.pg.waitForTimeout(2100);
  }
  porTurno.push(set);
  await marca.pg.waitForTimeout(1200);
  if (turno === 0) await shot(marca.pg, '18-r3-turno-terminado');
  await host.waitForTimeout(800);
  const seguir = host.locator('button', { hasText: /Turno del siguiente|Ver el podio/ });
  if (await seguir.count()) { await seguir.first().click(); await host.waitForTimeout(1800); }
}

const todas = porTurno.flat();
const repetidas = [...new Set(todas.filter((q, i) => todas.indexOf(q) !== i))];
console.log(`  preguntas por turno: ${porTurno.map((s) => s.length).join(' / ')}`);
if (repetidas.length) mal(`dos grupos recibieron la misma pregunta: ${repetidas[0]}`);

await shot(host, '19-podio');
await shot(ana.pg, '20-podio-celular');

/* ── imágenes rotas en cualquiera de las pantallas ── */
for (const pg of [host, ...jugadores.map((j) => j.pg)]) {
  const rotas = await pg.evaluate(() =>
    [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
  rotas.forEach((r) => mal(`imagen rota: ${r}`));
}

await browser.close();

console.log(`\n  Capturas en ${OUT}/`);
if (problemas.length) { console.log(`\n  ${problemas.length} problema(s).\n`); process.exit(1); }
console.log('  Ensayo completo sin problemas.\n');
