// Actualiza og:image / twitter:image a las tarjetas 1200x630 + anade dimensiones y alt.
// Uso: node tools/og-update-meta.js
// Aborta si alguna pagina no tiene exactamente lo esperado (no toca nada a medias).

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://shadowslavedle.com';
const OLD_IMG = SITE + '/img/icono.png';

const ALT = {
  en: 'Shadowslavedle - daily Shadow Slave guessing games',
  es: 'Shadowslavedle - juegos diarios de Shadow Slave'
};

// Paginas con og:image existente -> variante de tarjeta
const REPLACE = {
  'index.html': 'hub-en',
  'classic.html': 'classic-en',
  'trueName.html': 'truename-en',
  'bestiary.html': 'bestiary-en',
  'ShadowGrid.html': 'grid-en',
  'lore.html': 'hub-en',
  'about.html': 'hub-en',
  'es/index.html': 'hub-es',
  'es/classic.html': 'classic-es',
  'es/trueName.html': 'truename-es',
  'es/bestiary.html': 'bestiary-es',
  'es/ShadowGrid.html': 'grid-es',
  'es/lore.html': 'hub-es',
  'es/about.html': 'hub-es'
};

// Paginas sin bloque OG -> se inserta completo tras el canonical
const INSERT = {
  'privacy.html': 'hub-en',
  'terms.html': 'hub-en',
  'es/privacy.html': 'hub-es',
  'es/terms.html': 'hub-es'
};

let changed = 0;

function esc(s) {
  return s.replace(/"/g, '&quot;');
}

for (const [file, base] of Object.entries(REPLACE)) {
  const p = path.join(ROOT, file);
  const lang = file.startsWith('es/') ? 'es' : 'en';
  const img = `${SITE}/img/og/${base}.jpg`;
  let html = fs.readFileSync(p, 'utf8');

  const oldOg = `<meta property="og:image" content="${OLD_IMG}">`;
  const oldTw = `<meta name="twitter:image" content="${OLD_IMG}">`;

  if (html.split(oldOg).length - 1 !== 1) throw new Error(`og:image inesperado en ${file}`);
  if (html.split(oldTw).length - 1 !== 1) throw new Error(`twitter:image inesperado en ${file}`);

  const newOg = [
    `<meta property="og:image" content="${img}">`,
    `    <meta property="og:image:width" content="1200">`,
    `    <meta property="og:image:height" content="630">`,
    `    <meta property="og:image:alt" content="${ALT[lang]}">`
  ].join('\n    ');

  html = html.replace(oldOg, newOg);
  html = html.replace(oldTw, `<meta name="twitter:image" content="${img}">`);

  fs.writeFileSync(p, html, 'utf8');
  changed++;
  console.log(`OK ${file} -> ${base}.jpg`);
}

for (const [file, base] of Object.entries(INSERT)) {
  const p = path.join(ROOT, file);
  const lang = file.startsWith('es/') ? 'es' : 'en';
  const img = `${SITE}/img/og/${base}.jpg`;
  let html = fs.readFileSync(p, 'utf8');

  if (html.includes('property="og:image"')) throw new Error(`ya tiene og:image: ${file}`);
  if (html.includes('name="twitter:image"')) throw new Error(`ya tiene twitter:image: ${file}`);

  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (!title || !desc || !canon) throw new Error(`faltan title/desc/canonical en ${file}`);

  const block = [
    `    <!-- Open Graph -->`,
    `    <meta property="og:type" content="website">`,
    `    <meta property="og:site_name" content="Shadowslavedle">`,
    `    <meta property="og:title" content="${esc(title)}">`,
    `    <meta property="og:description" content="${esc(desc)}">`,
    `    <meta property="og:image" content="${img}">`,
    `    <meta property="og:image:width" content="1200">`,
    `    <meta property="og:image:height" content="630">`,
    `    <meta property="og:image:alt" content="${ALT[lang]}">`,
    `    <meta property="og:url" content="${canon}">`,
    `    <meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_US'}">`,
    ``,
    `    <!-- Twitter Card -->`,
    `    <meta name="twitter:card" content="summary_large_image">`,
    `    <meta name="twitter:title" content="${esc(title)}">`,
    `    <meta name="twitter:description" content="${esc(desc)}">`,
    `    <meta name="twitter:image" content="${img}">`
  ].join('\n');

  html = html.replace(/(<link rel="canonical"[^>]*>)/, `$1\n\n${block}`);
  fs.writeFileSync(p, html, 'utf8');
  changed++;
  console.log(`OK ${file} (bloque OG insertado) -> ${base}.jpg`);
}

console.log(`\nHecho: ${changed} paginas actualizadas.`);
