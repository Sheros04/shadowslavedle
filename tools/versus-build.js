// Genera versus.html y es/versus.html a partir de js/versus-data.js
// Uso: node tools/versus-build.js
// También genera js/versus-roster.json (roster) para que api.php sepa qué
// luchadores existen y pueda sembrar la tabla versus_fighters.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = require(path.join(ROOT, 'js', 'versus-data.js'));
const { FIGHTERS, UI } = DATA;

const SITE = 'https://shadowslavedle.com';

const COPY = {
  en: {
    title: 'Shadow Slave: Who Wins? — Daily VS Battle & Popularity Ranking | Shadowslavedle',
    description: 'Vote in today\'s Shadow Slave who-would-win duel and climb the community popularity ranking. One new matchup every day at 00:00 UTC, chosen from the closest ratings.',
    keywords: 'Shadow Slave who wins, Shadow Slave popularity ranking, Shadow Slave VS, Shadow Slave debate, Shadow Slave characters, who would win, Shadow Slave daily poll, Shadow Slave tier list, strongest Sovereign Shadow Slave',
    h1: 'Shadow Slave: Who Wins?',
    tagline: 'One new duel every day, picked by the popularity ranking: close matchups only, so every vote matters. Vote, see how the community splits, and watch the table move.',
    rankingTitle: 'Community popularity ranking',
    rankingIntro: 'The top 10 by community vote. Every duel shakes the table — the other seven are one good duel away.',
    fightersTitle: 'The fighters',
    fightersIntro: 'The 17 Sovereigns in the pool. The ranking is built by your votes, not by us.',
    guideTitle: 'How the daily duel works',
    guideIntro: 'Every day at 00:00 UTC a new 1v1 appears, built from the 17 Sovereigns. The system pairs the two closest ratings, never repeats a matchup within 10 days, and never repeats a fighter on consecutive days. You get one vote per browser, and the percentages unlock after you vote so nobody is swayed first.',
    criteria: [
      '<strong>Close matchups only.</strong> The duel comes from the ratings, so there is always a real debate.',
      '<strong>Your vote moves the table.</strong> Every vote updates the top 10. No editorial verdict: the community decides.',
      '<strong>The duel resets at 00:00 UTC.</strong> Yesterday\'s matchup is gone, but its votes stay in the ratings.'
    ],
    faqTitle: 'Frequently Asked Questions',
    faq: [
      { q: 'Are these fights canon?', a: 'No. Shadow Slave has never staged most of these duels. This is a community vote based on the characters as shown in the novels, not word of god. That is exactly why the debates are fun.' },
      { q: 'Can I vote?', a: 'Yes — one vote per duel in your browser. Community percentages appear after you vote, so nobody is swayed before choosing.' },
      { q: 'How often does the daily duel change?', a: 'Every day at 00:00 UTC. The ranking picks the closest matchup available, so the duel is always debatable.' },
      { q: 'What happens to yesterday\'s duel?', a: 'It is replaced by the new one. Only today\'s duel can be voted on, but the votes already cast stay in the ratings and keep shaping the table.' },
      { q: 'How does the popularity ranking work?', a: 'Every vote counts as a result and the fighters with the most backing climb. The table shows the top 10 and updates after every vote; it is the community\'s opinion, not canon.' },
      { q: 'Who is the strongest Sovereign in Shadow Slave?', a: 'There is no official answer — that is exactly why this page exists. The community votes every day and the ranking reflects thousands of opinions, not a single verdict.' },
      { q: 'Is this a Shadow Slave tier list?', a: 'It works like one, but it is built entirely by community votes, not by one person\'s opinion. Every duel updates the ranking, so the tier list changes every day.' }
    ],
    loreLink: 'Want the lore behind the fighters? Their aspects and abilities are explained in the <a href="lore#aspects" title="Shadow Slave aspects and abilities explained">Shadow Slave lore database</a>.',
    noscript: '<strong>Enable JavaScript to vote in today\'s duel.</strong>',
    rankingNoscript: '<strong>Enable JavaScript to see the live community ranking.</strong>',
    langSwitch: '🇪🇸 ES',
    navAria: 'Game modes',
    breadcrumb: 'Who Wins?',
    ogAlt: 'Shadowslavedle — Shadow Slave who-wins battles and community popularity ranking',
    locale: 'en_US',
    localeAlt: 'es_ES',
    ogLocale: 'en_US'
  },
  es: {
    title: 'Shadow Slave: ¿Quién gana? — Duelo VS diario y ranking de popularidad | Shadowslavedle',
    description: 'Vota en el duelo diario de Shadow Slave y sube en el ranking de popularidad de la comunidad. Un cruce nuevo cada día a las 00:00 UTC, elegido entre los ratings más cercanos.',
    keywords: 'Shadow Slave quién gana, ranking de popularidad Shadow Slave, Shadow Slave VS, debate Shadow Slave, personajes Shadow Slave, quién ganaría, encuesta diaria Shadow Slave, tier list Shadow Slave, Soberano más fuerte Shadow Slave',
    h1: 'Shadow Slave: ¿Quién gana?',
    tagline: 'Un duelo nuevo cada día, elegido por el ranking de popularidad: solo cruces igualados, para que cada voto cuente. Vota, mira cómo se reparte la comunidad y observa cómo se mueve la tabla.',
    rankingTitle: 'Ranking de popularidad de la comunidad',
    rankingIntro: 'El top 10 por voto de la comunidad. Cada duelo mueve la tabla: los otros siete están a un buen duelo de entrar.',
    fightersTitle: 'Los luchadores',
    fightersIntro: 'Los 17 Soberanos del pool. El ranking lo construyen tus votos, no nosotros.',
    guideTitle: 'Cómo funciona el duelo diario',
    guideIntro: 'Cada día a las 00:00 UTC aparece un 1v1 nuevo, montado con los 17 Soberanos. El sistema empareja los dos ratings más cercanos, no repite un cruce en 10 días y no repite luchador en días consecutivos. Tienes un voto por navegador, y los porcentajes se desbloquean después de votar para que nadie se deje influir antes.',
    criteria: [
      '<strong>Solo cruces igualados.</strong> El duelo sale de los ratings, así que siempre hay debate real.',
      '<strong>Tu voto mueve la tabla.</strong> Cada voto actualiza el top 10. Sin veredicto editorial: decide la comunidad.',
      '<strong>El duelo se renueva a las 00:00 UTC.</strong> El de ayer desaparece, pero sus votos se quedan en los ratings.'
    ],
    faqTitle: 'Preguntas frecuentes',
    faq: [
      { q: '¿Estas peleas son canon?', a: 'No. Shadow Slave nunca ha enfrentado a la mayoría de estos personajes. Es una votación de la comunidad basada en cómo son en las novelas, no palabra divina. Por eso los debates son divertidos.' },
      { q: '¿Puedo votar?', a: 'Sí: un voto por duelo en tu navegador. Los porcentajes de la comunidad aparecen después de votar, para que nadie se deje influir antes de elegir.' },
      { q: '¿Cada cuánto cambia el duelo del día?', a: 'Cada día a las 00:00 UTC. El ranking elige el cruce más igualado disponible, para que el duelo siempre se pueda debatir.' },
      { q: '¿Qué pasa con el duelo de ayer?', a: 'Lo sustituye el nuevo. Solo se puede votar el de hoy, pero los votos ya emitidos se quedan en los ratings y siguen moviendo la tabla.' },
      { q: '¿Cómo funciona el ranking de popularidad?', a: 'Cada voto cuenta como un resultado y los que más apoyo reciben suben. La tabla muestra el top 10 y se actualiza con cada voto; es la opinión de la comunidad, no canon.' },
      { q: '¿Quién es el Soberano más fuerte de Shadow Slave?', a: 'No hay respuesta oficial, y por eso existe esta página. La comunidad vota cada día y el ranking refleja miles de opiniones, no un único veredicto.' },
      { q: '¿Esto es un tier list de Shadow Slave?', a: 'Funciona como uno, pero lo construyen los votos de la comunidad, no la opinión de una persona. Cada duelo actualiza el ranking, así que el tier list cambia todos los días.' }
    ],
    loreLink: '¿Quieres el lore detrás de los luchadores? Sus aspectos y habilidades están explicados en la <a href="lore#aspects" title="Aspectos y habilidades de Shadow Slave explicados">base de datos del lore de Shadow Slave</a>.',
    noscript: '<strong>Activa JavaScript para votar en el duelo de hoy.</strong>',
    rankingNoscript: '<strong>Activa JavaScript para ver el ranking de popularidad en vivo.</strong>',
    langSwitch: '🇬🇧 EN',
    navAria: 'Modos de juego',
    breadcrumb: '¿Quién gana?',
    ogAlt: 'Shadowslavedle — duelos ¿quién gana? y ranking de popularidad de Shadow Slave',
    locale: 'es_ES',
    localeAlt: 'en_US',
    ogLocale: 'es_ES'
  }
};

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rosterCards(lang) {
  return Object.keys(FIGHTERS).map(function (id) {
    const f = FIGHTERS[id];
    return `        <article class="vs-roster-card">
          <span class="vs-portrait" data-portrait="${esc(id)}" aria-hidden="true"><span class="vs-portrait-fallback">${f.icon}</span></span>
          <h3>${esc(f.name)}</h3>
          <p class="vs-roster-epithet">${esc(f.epithet[lang])}</p>
          <p class="vs-roster-tag">${esc(f.tag[lang])}</p>
        </article>`;
  }).join('\n');
}

function buildPage(lang) {
  const c = COPY[lang];
  const isES = lang === 'es';
  const prefix = isES ? '../' : '';
  const canonical = SITE + (isES ? '/es/versus' : '/versus');
  const alternate = SITE + (isES ? '/versus' : '/es/versus');

  const fighters = rosterCards(lang);

  const faqVisible = c.faq.map(function (item) {
    return `        <div class="faq-item">\n          <strong>${esc(item.q)}</strong>\n          ${esc(item.a)}\n        </div>`;
  }).join('\n');

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.map(function (item) {
      return {
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a }
      };
    })
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: c.title,
    url: canonical,
    description: c.description,
    inLanguage: lang,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Shadowslavedle',
      url: SITE + '/'
    },
    about: {
      '@type': 'Book',
      name: 'Shadow Slave',
      author: { '@type': 'Person', name: 'Guiltythree' }
    }
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Shadowslavedle', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: c.breadcrumb, item: canonical }
    ]
  };

  const navLabels = isES
    ? { classic: 'Clasico', trueName: 'Nombre Verdadero', bestiary: 'Bestiario', grid: 'Shadow Grid' }
    : { classic: 'Classic', trueName: 'True Name', bestiary: 'Bestiary', grid: 'Shadow Grid' };

  return `<!DOCTYPE html>
<!-- Generado por tools/versus-build.js. Edita los datos en js/versus-data.js y vuelve a ejecutar. -->
<html lang="${lang}">

<head>
    <script src="${prefix}js/consent-default.js?v=1"></script>
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-PLMM3H799Z"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag() { dataLayer.push(arguments); }
        gtag('js', new Date());
        gtag('config', 'G-PLMM3H799Z');
    </script>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="google-adsense-account" content="ca-pub-4857501675908972">
    <title>${esc(c.title)}</title>
    <meta name="description" content="${esc(c.description)}">
    <meta name="keywords" content="${esc(c.keywords)}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="${canonical}" />

    <!-- Open Graph -->
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Shadowslavedle">
    <meta property="og:title" content="${esc(c.title)}">
    <meta property="og:description" content="${esc(c.description)}">
    <meta property="og:image" content="${SITE}/img/og/versus-${lang}.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(c.ogAlt)}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:locale" content="${c.ogLocale}">
    <meta property="og:locale:alternate" content="${c.localeAlt}">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(c.title)}">
    <meta name="twitter:description" content="${esc(c.description)}">
    <meta name="twitter:image" content="${SITE}/img/og/versus-${lang}.jpg">
    <meta name="twitter:image:alt" content="${esc(c.ogAlt)}">

    <!-- Etiquetas SEO de Idioma -->
    <link rel="alternate" hreflang="en" href="${SITE}/versus" />
    <link rel="alternate" hreflang="es" href="${SITE}/es/versus" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/versus" />

    <link rel="preload" as="image" href="${prefix}img/fondo.webp" type="image/webp" fetchpriority="high">
    <link rel="stylesheet" href="${prefix}style.css?v=16">
    <link rel="icon" type="image/png" href="${prefix}img/icono.png?v=2">
    <!-- PWA Settings -->
    <link rel="manifest" href="/manifest.json">
    <meta name="theme-color" content="#38bdf8">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="apple-mobile-web-app-title" content="Shadowslavedle">
    <link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
    <link rel="preconnect" href="https://www.googletagmanager.com">

    <script type="application/ld+json">
${JSON.stringify(webPageSchema, null, 2)}
    </script>
    <script type="application/ld+json">
${JSON.stringify(breadcrumbSchema, null, 2)}
    </script>
    <script type="application/ld+json">
${JSON.stringify(faqSchema, null, 2)}
    </script>
</head>

<body class="vs-page">
    <div class="container">
        <nav class="mode-menu" aria-label="${esc(c.navAria)}">
            <a href="${isES ? '/es/' : '/'}" style="font-weight: 900; letter-spacing: 0.5px;">Shadowslavedle</a>
            <a href="classic">${navLabels.classic}</a>
            <a href="trueName">${navLabels.trueName}</a>
            <a href="bestiary">${navLabels.bestiary}</a>
            <a href="ShadowGrid">${navLabels.grid}</a>
            <a href="versus" class="active" aria-current="page">Versus</a>
            <a href="${isES ? '/versus' : '/es/versus'}"
                style="background: #2a2a35; border: 1px solid var(--accent); margin-left: auto;">${c.langSwitch}</a>
        </nav>

        <header>
            <h1>${esc(c.h1)}</h1>
        </header>

        <section class="vs-intro">
            <p>${esc(c.tagline)}</p>
        </section>

        <noscript>
            <div class="vs-noscript">
                <p>${c.noscript}</p>
            </div>
        </noscript>

        <section class="vs-daily" id="dailyDuel" aria-label="${esc(c.breadcrumb)}" hidden></section>

        <section class="vs-ranking-section" id="rankingSection">
            <h2>${esc(c.rankingTitle)}</h2>
            <p class="vs-section-intro">${esc(c.rankingIntro)}</p>
            <div id="rankingList" class="vs-ranking-list"></div>
            <noscript>
                <div class="vs-noscript">
                    <p>${c.rankingNoscript}</p>
                </div>
            </noscript>
        </section>

        <section class="vs-roster" id="fighters">
            <h2>${esc(c.fightersTitle)}</h2>
            <p class="vs-section-intro">${esc(c.fightersIntro)}</p>
            <div class="vs-roster-grid">
${fighters}
            </div>
        </section>

        <section class="game-guide-section vs-guide">
            <h2>${esc(c.guideTitle)}</h2>
            <p>${esc(c.guideIntro)}</p>
            <ul class="vs-criteria">
${c.criteria.map(function (item) { return '                <li>' + item + '</li>'; }).join('\n')}
            </ul>

            <h3>${esc(c.faqTitle)}</h3>
${faqVisible}

            <p class="vs-lore-link">${c.loreLink}</p>
        </section>
    </div>

    <script src="${prefix}js/versus-data.js?v=6"></script>
    <script src="${prefix}js/script_versus.js?v=11"></script>
    <script src="${prefix}js/global-footer.js?v=13"></script>
</body>

</html>
`;
}

fs.writeFileSync(path.join(ROOT, 'versus.html'), buildPage('en'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'es', 'versus.html'), buildPage('es'), 'utf8');

// Roster para api.php: quién existe y seed. Ya no hay parejas reservadas:
// cualquier cruce puede salir en el duelo diario.
const roster = Object.keys(FIGHTERS).map(function (id) {
  return { id: id, seed: 100, active: true };
});

fs.writeFileSync(
  path.join(ROOT, 'js', 'versus-roster.json'),
  JSON.stringify({ fighters: roster, curatedPairs: [], curatedIds: [] }, null, 2) + '\n',
  'utf8'
);

console.log('versus.html y es/versus.html generados (1 duelo diario + ' + roster.length + ' luchadores).');
console.log('js/versus-roster.json generado (' + roster.length + ' luchadores, sin parejas reservadas).');
