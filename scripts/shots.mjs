#!/usr/bin/env node
/**
 * Recorre la app y guarda una captura de cada pantalla en design/.
 * Requiere que el build esté servido: npm run build && npm run preview
 * Uso: npm run shots
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const URL = process.env.SHOTS_URL || 'http://localhost:4173/';
const OUT = 'design';
const EXEC = process.env.CHROMIUM_PATH || undefined;

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch(EXEC ? { executablePath: EXEC } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

const problems = [];
page.on('pageerror', (e) => problems.push(`error de JS: ${e.message}`));
page.on('console', (m) => {
  const t = m.text();
  if (m.type() === 'error' && !t.includes('ERR_CONNECTION') && !t.includes('fonts')) problems.push(`consola: ${t}`);
});

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  console.log(`  · ${name}`);
};
const back = async () => { await page.locator('.icon-btn').first().click(); await page.waitForTimeout(700); };
const home = async () => {
  for (let i = 0; i < 6; i++) {
    if (await page.locator('text=JUEGA SOLO').count()) return;
    await back();
  }
};

console.log(`\n  Capturando ${URL} a 390 px…\n`);
await page.goto(URL, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(700);
await shot('01-inicio');

await page.fill('input[placeholder="Tu nombre"]', 'Carlos');
await page.fill('input[placeholder="Ej. SP12"]', 'SP12');
await page.click('text=¡EMPEZAR EL RETO!');
await page.waitForTimeout(900);
await shot('02-menu');

await page.click('text=Relaciona la Ficha'); await page.waitForTimeout(700); await shot('03-fichas-perro');
await page.click('text=🐱 Gato'); await page.waitForTimeout(500); await shot('04-fichas-gato');
await page.locator('.brand-hero').nth(1).click(); await page.waitForTimeout(800); await shot('05-relacionar');
await home();

await page.click('text=Arma la Pirámide'); await page.waitForTimeout(800); await shot('06-piramide-intro');
await page.locator('.card').filter({ hasText: 'Portafolio Perro' }).first().click(); await page.waitForTimeout(800);
await shot('07-piramide');
await page.locator('.logo-plate.pick').first().click(); await page.waitForTimeout(400); await shot('08-piramide-elegida');
await home();

await page.click('text=Desafío de Marcas'); await page.waitForTimeout(700); await shot('09-niveles');
await page.locator('.card').filter({ has: page.locator('h3', { hasText: /^Difícil$/ }) }).first().click();
await page.waitForTimeout(900); await shot('10-quiz-dificil');
await home();

await page.click('text=Atención al Cliente'); await page.waitForTimeout(800); await shot('11-clientes');
await page.locator('.card').filter({ hasText: 'Sr. Luis' }).first().click(); await page.waitForTimeout(800);
await shot('12-conversacion');
await page.locator('.opt').first().click(); await page.waitForTimeout(1100); await shot('13-conversacion-turno');
await home();

await page.click('text=Sala en Vivo'); await page.waitForTimeout(800); await shot('14-sala');
await page.click('text=Crear sala'); await page.waitForTimeout(1400); await shot('15-sala-abierta');
await page.click('text=Sortear equipos y cartillas'); await page.waitForTimeout(1400); await shot('16-equipos-nombre');
await page.click('text=Cerrar nombres y empezar'); await page.waitForTimeout(1300); await shot('17-equipos');
await home();

await page.click('text=Estudiar'); await page.waitForTimeout(1000); await shot('18-estudiar-marcas');
for (const [tab, name] of [['Pirámide', '19-estudiar-piramide'], ['Posición', '20-estudiar-posicion'],
                           ['SDOMMA', '21-estudiar-sdomma'], ['Cruzada', '22-estudiar-cruzada']]) {
  await page.click(`text=${tab}`); await page.waitForTimeout(700); await shot(name);
}
await home();

await page.click('text=Medallas'); await page.waitForTimeout(900); await shot('23-medallas'); await home();
await page.click('text=Ranking'); await page.waitForTimeout(900); await shot('24-ranking'); await home();
await page.click('text=Modo facilitador'); await page.waitForTimeout(1500); await shot('25-facilitador');

const broken = await page.evaluate(() =>
  [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)
);
for (const b of broken) problems.push(`imagen rota: ${b}`);

await browser.close();

console.log(`\n  Capturas en ${OUT}/`);
if (problems.length) {
  console.log('\n  Problemas encontrados:');
  problems.forEach((p) => console.log(`   ✗ ${p}`));
  process.exit(1);
}
console.log('  Sin errores de consola ni imágenes rotas.\n');
