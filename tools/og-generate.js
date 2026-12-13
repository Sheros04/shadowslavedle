// Generador de tarjetas sociales OG 1200x630 para Shadowslavedle
// Uso: node tools/og-generate.js
// Requiere Microsoft Edge (Chromium) instalado. Las imagenes salen en img/og/.

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'img', 'og');

const EDGE_CANDIDATES = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];
const edge = EDGE_CANDIDATES.find((p) => fs.existsSync(p));
if (!edge) {
  console.error('No encontre msedge.exe. Instala Edge o ajusta EDGE_CANDIDATES.');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

// PRNG con semilla para que el campo de estrellas sea reproducible
let seed = 1337;
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}

function starField(count) {
  let html = '';
  for (let i = 0; i < count; i++) {
    const x = rnd() * 1200;
    const y = rnd() * 630;
    const r = rnd() * 1.6 + 0.6;
    const o = rnd() * 0.5 + 0.12;
    html += `<span class="star" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${r.toFixed(1)}px;height:${r.toFixed(1)}px;opacity:${o.toFixed(2)}"></span>`;
  }
  return html;
}

const CHIPS = {
  en: ['Classic', 'True Name', 'Bestiary', 'Shadow Grid', 'Who Wins?'],
  es: ['Clásico', 'Nombre Verdadero', 'Bestiario', 'Shadow Grid', '¿Quién gana?']
};

const VARIANTS = [
  { file: 'hub-en', lang: 'en', mode: null, subtitle: 'Four daily puzzles. One nightmare.' },
  { file: 'hub-es', lang: 'es', mode: null, subtitle: 'Cuatro puzzles diarios. Una pesadilla.' },
  { file: 'classic-en', lang: 'en', mode: 0, subtitle: "Classic — Guess today's character" },
  { file: 'classic-es', lang: 'es', mode: 0, subtitle: 'Clásico — Adivina el personaje del día' },
  { file: 'truename-en', lang: 'en', mode: 1, subtitle: 'True Name — Who bears it?' },
  { file: 'truename-es', lang: 'es', mode: 1, subtitle: 'Nombre Verdadero — ¿Quién lo porta?' },
  { file: 'bestiary-en', lang: 'en', mode: 2, subtitle: 'Bestiary — Survive the Nightmare Creature' },
  { file: 'bestiary-es', lang: 'es', mode: 2, subtitle: 'Bestiario — Sobrevive a la Criatura' },
  { file: 'grid-en', lang: 'en', mode: 3, subtitle: 'Shadow Grid — Fill the 3×3' },
  { file: 'grid-es', lang: 'es', mode: 3, subtitle: 'Shadow Grid — Completa el 3×3' },
  { file: 'versus-en', lang: 'en', mode: 4, subtitle: 'Who Wins? — Vote the daily duel' },
  { file: 'versus-es', lang: 'es', mode: 4, subtitle: '¿Quién gana? — Vota el duelo diario' }
];

const OVERLINE = {
  en: 'A daily game for Shadow Slave fans',
  es: 'Un juego diario para fans de Shadow Slave'
};

function buildHtml(v) {
  const chips = CHIPS[v.lang]
    .map((label, i) => `<span class="chip${v.mode === i ? ' active' : ''}">${label}</span>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${v.lang}">
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: #050505; }
  body { font-family: 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif; }
  .card {
    position: relative; width: 1200px; height: 630px; overflow: hidden;
    background:
      radial-gradient(900px 600px at 82% 38%, rgba(56,189,248,.16), transparent 62%),
      radial-gradient(700px 520px at 12% 92%, rgba(56,189,248,.07), transparent 60%),
      linear-gradient(160deg, #07080d 0%, #050505 55%, #04060a 100%);
  }
  .star { position: absolute; background: #fff; border-radius: 50%; }
  .vignette {
    position: absolute; inset: 0;
    background: radial-gradient(1300px 780px at 32% 32%, transparent 52%, rgba(0,0,0,.52) 100%);
  }
  .moon {
    position: absolute; right: 118px; top: 178px; width: 252px; height: 252px; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ffffff 0%, #e9edf5 36%, #ccd2df 72%, #a7afc2 100%);
    box-shadow: 0 0 110px 38px rgba(56,189,248,.24), 0 0 300px 150px rgba(56,189,248,.10);
  }
  .crater { position: absolute; border-radius: 50%; background: rgba(120,130,152,.32); box-shadow: inset 0 2px 6px rgba(0,0,0,.12); }
  .content { position: absolute; left: 80px; top: 88px; max-width: 780px; }
  .overline {
    font-size: 15px; font-weight: 700; letter-spacing: 3.5px; text-transform: uppercase;
    color: #38bdf8;
  }
  .title {
    margin-top: 16px; font-size: 72px; font-weight: 900; letter-spacing: 1px;
    line-height: 1.02; color: #f8fafc;
  }
  .sub { margin-top: 24px; font-size: 26px; font-weight: 500; color: #cbd5e1; }
  .chips { display: flex; gap: 12px; margin-top: 40px; }
  .chip {
    font-size: 16px; font-weight: 600; padding: 9px 18px; border-radius: 999px;
    border: 1px solid rgba(255,255,255,.16); color: #94a3b8; background: rgba(255,255,255,.03);
  }
  .chip.active { border-color: #38bdf8; color: #38bdf8; background: rgba(56,189,248,.12); }
  .footer {
    position: absolute; left: 80px; bottom: 46px; display: flex; align-items: center; gap: 11px;
    color: #94a3b8; font-size: 18px; font-weight: 600; letter-spacing: .5px;
  }
  .footer .dot { width: 10px; height: 10px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 14px 3px rgba(56,189,248,.55); }
</style>
</head>
<body>
  <div class="card">
    ${starField(70)}
    <div class="vignette"></div>
    <div class="moon">
      <span class="crater" style="left:58px;top:66px;width:38px;height:38px;"></span>
      <span class="crater" style="left:150px;top:48px;width:24px;height:24px;"></span>
      <span class="crater" style="left:96px;top:150px;width:30px;height:30px;"></span>
      <span class="crater" style="left:176px;top:142px;width:17px;height:17px;"></span>
      <span class="crater" style="left:36px;top:176px;width:16px;height:16px;"></span>
    </div>
    <div class="content">
      <div class="overline">${OVERLINE[v.lang]}</div>
      <div class="title">SHADOWSLAVEDLE</div>
      <div class="sub">${v.subtitle}</div>
      <div class="chips">${chips}</div>
    </div>
    <div class="footer"><span class="dot"></span>shadowslavedle.com</div>
  </div>
</body>
</html>`;
}

const tmpDir = path.join(os.tmpdir(), 'ss-og-' + Date.now());
fs.mkdirSync(tmpDir, { recursive: true });

function shoot(htmlFile, outFile) {
  const profile = path.join(tmpDir, 'profile');
  const baseArgs = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--no-first-run',
    '--no-default-browser-check',
    '--user-data-dir=' + profile,
    '--window-size=1200,630',
    '--screenshot=' + outFile,
    'file:///' + htmlFile.replace(/\\/g, '/')
  ];
  try {
    execFileSync(edge, baseArgs, { stdio: 'ignore', timeout: 60000 });
  } catch (e) {
    // Fallback a headless clasico
    const legacy = baseArgs.slice();
    legacy[0] = '--headless';
    execFileSync(edge, legacy, { stdio: 'ignore', timeout: 60000 });
  }
  if (!fs.existsSync(outFile) || fs.statSync(outFile).size === 0) {
    throw new Error('No se genero ' + outFile);
  }
}

for (const v of VARIANTS) {
  // Filtro opcional: node tools/og-generate.js versus-en
  const only = process.argv[2];
  if (only && v.file !== only) continue;
  const htmlFile = path.join(tmpDir, v.file + '.html');
  fs.writeFileSync(htmlFile, buildHtml(v), 'utf8');
  const outFile = path.join(OUT_DIR, v.file + '.png');
  shoot(htmlFile, outFile);
  const kb = (fs.statSync(outFile).size / 1024).toFixed(0);
  console.log(`${v.file}.png -> ${kb} KB`);
}

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log('Listo: ' + VARIANTS.length + ' tarjetas en img/og/');
