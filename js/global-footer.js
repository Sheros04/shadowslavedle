// js/global-footer.js

// La PWA puede avisar antes de que exista el botón: guardamos el evento aquí.
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'inline-flex';
});
window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
});

document.addEventListener('DOMContentLoaded', () => {
    // 1. Detectar en qué página estamos
    const path = window.location.pathname;

    // Detect language based on URL path
    const isSpanish = path.includes('/es/');
    const aboutLink = isSpanish ? '/es/about' : '/about';
    const loreLink = isSpanish ? '/es/lore' : '/lore';
    const privacyLink = isSpanish ? '/es/privacy' : '/privacy';
    const termsLink = isSpanish ? '/es/terms' : '/terms';
    const aboutLabel = isSpanish ? '📜 Sobre Nosotros' : '📜 About Us';
    const loreLabel = isSpanish ? '📚 Base de Datos' : '📚 Lore Database';
    const kofiLabel = isSpanish ? '🪙 Apoya el Hechizo (Ko-fi)' : '🪙 Support the Spell (Ko-fi)';
    const privacyLabel = isSpanish ? '🛡️ Privacidad' : '🛡️ Privacy Policy';
    const termsLabel = isSpanish ? '⚖️ Términos' : '⚖️ Terms';
    const cookieText = isSpanish
        ? 'Utilizamos cookies y almacenamiento local para guardar tus estadísticas de juego y mostrar anuncios personalizados con Google AdSense.'
        : 'We use cookies and local storage to save your game stats and deliver relevant ads via Google AdSense.';
    const cookieAccept = isSpanish ? 'Aceptar' : 'Accept';
    const cookieReject = isSpanish ? 'Rechazar' : 'Decline';
    const cookieLearn = isSpanish ? 'Leer más' : 'Learn more';

    // Enlace al hub (home) + enlaces internos con anclas y títulos descriptivos (SEO)
    const homeLink = isSpanish ? '/es/' : '/';
    const homeLabel = isSpanish ? '🏠 Inicio' : '🏠 Home';
    const aboutTitleAttr = isSpanish ? 'Quién está detrás del juego y cómo contactar con el equipo' : 'Who is behind the game and how to contact the team';
    const loreTitleAttr = isSpanish ? 'Guía completa del lore: rangos, clases, facciones, cronología y glosario' : 'Complete lore guide: ranks, classes, factions, timeline and glossary';
    const classicLink = isSpanish ? '/es/classic' : '/classic';
    const trueNameLink = isSpanish ? '/es/trueName' : '/trueName';
    const bestiaryLink = isSpanish ? '/es/bestiary' : '/bestiary';
    const gridLink = isSpanish ? '/es/ShadowGrid' : '/ShadowGrid';
    const versusLink = isSpanish ? '/es/versus' : '/versus';
    const trueNamesLink = isSpanish ? '/es/trueNames' : '/trueNames';
    const faqLink = isSpanish ? '/es/faq' : '/faq';
    const exploreLabel = isSpanish ? 'Explora el juego:' : 'Explore the game:';
    const classicAnchor = isSpanish ? 'Clásico — adivina el personaje diario' : 'Classic — daily character guessing';
    const classicTitle = isSpanish ? 'Juego diario de Shadow Slave: deduce el personaje misterioso por su género, raza, afiliación y capítulo de debut' : 'Daily Shadow Slave game: deduce the mystery character by gender, race, affiliation and debut chapter';
    const trueNameAnchor = isSpanish ? 'Nombre Verdadero — identifica por su Nombre Verdadero' : 'True Name — identify by their True Name';
    const trueNameTitle = isSpanish ? 'Identifica al personaje del día a través de su Nombre Verdadero, su Defecto y su Aspecto' : 'Identify the daily character through their True Name, Flaw and Aspect';
    const bestiaryAnchor = isSpanish ? 'Bestiario — Criaturas de Pesadilla' : 'Bestiary — Nightmare Creatures';
    const bestiaryTitle = isSpanish ? 'Adivina la Criatura de Pesadilla diaria por su Rango y su Clase' : 'Guess the daily Nightmare Creature by its Rank and Class';
    const gridAnchor = isSpanish ? 'Shadow Grid — puzzle diario 3x3' : 'Shadow Grid — daily 3x3 puzzle';
    const gridTitle = isSpanish ? 'Rellena la cuadrícula 3x3 con personajes que cumplan las categorías cruzadas' : 'Fill the 3x3 grid with characters matching the crossing categories';
    const versusAnchor = isSpanish ? '¿Quién gana? — duelos VS diarios' : 'Who Wins? — daily VS duels';
    const versusTitle = isSpanish ? 'Vota en el duelo diario de Shadow Slave y sube en el ranking de popularidad de la comunidad' : 'Vote in today\'s Shadow Slave who-wins duel and climb the community popularity ranking';
    const trueNamesAnchor = isSpanish ? 'Lista de Nombres Verdaderos' : 'All True Names list';
    const trueNamesTitle = isSpanish ? 'Todos los Nombres Verdaderos de Shadow Slave, quién los porta y en qué capítulo se revelan' : 'Every Shadow Slave True Name, who bears it and the chapter where it is revealed';
    const faqAnchor = isSpanish ? 'Preguntas frecuentes' : 'FAQ';
    const faqTitle = isSpanish ? 'Hora de reinicio, rachas, reglas de cada modo y spoilers' : 'Reset time, streaks, rules for every mode and spoilers';
    const ranksAnchor = isSpanish ? 'Guía de Rangos Humanos' : 'Human Ranks guide';
    const ranksTitle = isSpanish ? 'Los rangos de los Despiertos de Shadow Slave, de Durmiente a Soberano' : 'Shadow Slave Awakened ranks, from Sleeper to Sovereign';
    const glossaryAnchor = isSpanish ? 'Glosario del lore' : 'Lore glossary';
    const glossaryTitle = isSpanish ? 'Todos los términos clave del Hechizo de Pesadilla explicados' : 'All the key Nightmare Spell terms explained';
    const linkStyle = 'color: var(--accent); text-decoration: none;';
    const exploreHTML = `
        <div class="footer-links" style="max-width: 900px; margin: 10px auto 0; padding: 0 15px; text-align: center; font-size: 0.85rem; line-height: 2; color: rgba(255,255,255,0.55);">
            <strong style="color: rgba(255,255,255,0.75);">${exploreLabel}</strong>
            <a href="${classicLink}" title="${classicTitle}" style="${linkStyle}">${classicAnchor}</a> ·
            <a href="${trueNameLink}" title="${trueNameTitle}" style="${linkStyle}">${trueNameAnchor}</a> ·
            <a href="${bestiaryLink}" title="${bestiaryTitle}" style="${linkStyle}">${bestiaryAnchor}</a> ·
            <a href="${gridLink}" title="${gridTitle}" style="${linkStyle}">${gridAnchor}</a> ·
            <a href="${versusLink}" title="${versusTitle}" style="${linkStyle}">${versusAnchor}</a> ·
            <a href="${loreLink}#human-ranks" title="${ranksTitle}" style="${linkStyle}">${ranksAnchor}</a> ·
            <a href="${loreLink}#glossary" title="${glossaryTitle}" style="${linkStyle}">${glossaryAnchor}</a> ·
            <a href="${trueNamesLink}" title="${trueNamesTitle}" style="${linkStyle}">${trueNamesAnchor}</a> ·
            <a href="${faqLink}" title="${faqTitle}" style="${linkStyle}">${faqAnchor}</a>
        </div>
    `;

    const installLabel = isSpanish ? '📲 Instalar la app' : '📲 Install the app';
    const disclaimer = isSpanish
        ? 'Proyecto fan no oficial · <em>Shadow Slave</em> y sus personajes pertenecen a Guiltythree'
        : 'Unofficial fan project · <em>Shadow Slave</em> and its characters belong to Guiltythree';

    // 3. Crear el contenedor del footer e inyectar su HTML
    const footerHTML = `
        <footer class="site-footer">
            <a href="${homeLink}" class="footer-btn">${homeLabel}</a>
            <a href="${aboutLink}" class="footer-btn" title="${aboutTitleAttr}">${aboutLabel}</a>
            <a href="${loreLink}" class="footer-btn" title="${loreTitleAttr}">${loreLabel}</a>
            <a href="https://ko-fi.com/shadowslavedle" target="_blank" rel="noopener" class="footer-btn kofi-btn">${kofiLabel}</a>
        </footer>
        ${exploreHTML}
        <div class="legal-footer" style="text-align: center; margin: 15px 0; font-size: 0.9rem; color: rgba(255,255,255,0.6);">
            <a href="${privacyLink}" style="color: var(--accent); text-decoration: none; margin: 0 10px;">${privacyLabel}</a>
            <span>•</span>
            <a href="${termsLink}" style="color: var(--accent); text-decoration: none; margin: 0 10px;">${termsLabel}</a>
        </div>
        <div style="text-align: center; margin: 0 0 14px;">
            <button id="pwaInstallBtn" type="button" style="display: none; align-items: center; gap: 8px; background: rgba(56,189,248,0.10); border: 1px solid rgba(56,189,248,0.55); color: #7dd3fc; font-weight: 600; font-size: 0.9rem; padding: 10px 18px; border-radius: 999px; cursor: pointer; -webkit-tap-highlight-color: transparent;">${installLabel}</button>
        </div>
        <div style="font-size: 0.78rem; color: rgba(255,255,255,0.32); text-align: center; margin: 0 0 18px; padding: 0 16px; letter-spacing: 0.2px;">${disclaimer}</div>

        <div id="cookieBanner" class="cookie-banner" style="position: fixed; bottom: 0; left: 0; right: 0; background: rgba(9, 9, 14, 0.98); border-top: 2px solid var(--accent); padding: 15px 20px; padding-bottom: max(15px, env(safe-area-inset-bottom, 20px)); display: none; justify-content: center; align-items: center; gap: 15px; z-index: 999999; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); flex-wrap: wrap; box-shadow: 0 -5px 25px rgba(0,0,0,0.8);">
            <p style="margin: 0; color: #f3f4f6; font-size: 0.92rem; max-width: 800px; text-align: center; line-height: 1.4;">${cookieText} <a href="${privacyLink}" style="color: var(--accent); text-decoration: underline;">${cookieLearn}</a>.</p>
            <button id="acceptCookieBtn" onclick="dismissCookieBanner()" style="background: var(--accent); color: #000; border: none; font-weight: bold; font-size: 0.95rem; padding: 10px 24px; border-radius: 8px; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; box-shadow: 0 2px 10px rgba(56, 189, 248, 0.4);">${cookieAccept}</button>
            <button id="rejectCookieBtn" onclick="rejectCookieBanner()" style="background: transparent; color: rgba(255,255,255,0.75); border: 1px solid var(--border-color); font-size: 0.9rem; padding: 10px 20px; border-radius: 8px; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation;">${cookieReject}</button>
        </div>
    `;

    // 4. Insertar el footer al final del body de la página actual
    document.body.insertAdjacentHTML('beforeend', footerHTML);

    // 6a. Aceptar cookies: Google Consent Mode v2 (granted) + guardar la decisión
    window.dismissCookieBanner = function () {
        const banner = document.getElementById('cookieBanner');
        if (banner) {
            banner.style.setProperty('display', 'none', 'important');
            banner.remove();
        }
        try {
            localStorage.setItem('ss_cookie_consent', 'granted');
        } catch (e) {}
        try {
            document.cookie = "ss_cookie_consent=granted; path=/; max-age=31536000; SameSite=Lax";
        } catch (e) {}
        if (typeof window.ssGrantConsent === 'function') window.ssGrantConsent();
    };

    // 6b. Rechazar cookies: permanece todo denegado (Consent Mode) + guardar la decisión
    window.rejectCookieBanner = function () {
        const banner = document.getElementById('cookieBanner');
        if (banner) {
            banner.style.setProperty('display', 'none', 'important');
            banner.remove();
        }
        try {
            localStorage.setItem('ss_cookie_consent', 'rejected');
        } catch (e) {}
        try {
            document.cookie = "ss_cookie_consent=rejected; path=/; max-age=31536000; SameSite=Lax";
        } catch (e) {}
        if (typeof window.ssDenyConsent === 'function') window.ssDenyConsent();
    };

    const cookieBanner = document.getElementById('cookieBanner');
    let hasConsent = false;
    try {
        const stored = localStorage.getItem('ss_cookie_consent');
        hasConsent = (stored === 'true' || stored === 'granted')
            || document.cookie.includes('ss_cookie_consent=true')
            || document.cookie.includes('ss_cookie_consent=granted');
    } catch (e) {
        hasConsent = document.cookie.includes('ss_cookie_consent=true')
            || document.cookie.includes('ss_cookie_consent=granted');
    }

    if (cookieBanner) {
        if (hasConsent) {
            cookieBanner.style.setProperty('display', 'none', 'important');
            cookieBanner.remove();
        } else {
            cookieBanner.style.setProperty('display', 'flex', 'important');
        }
    }

    const acceptCookieBtn = document.getElementById('acceptCookieBtn');
    if (acceptCookieBtn) {
        acceptCookieBtn.addEventListener('click', window.dismissCookieBanner);
        acceptCookieBtn.addEventListener('touchend', window.dismissCookieBanner);
    }

    const rejectCookieBtn = document.getElementById('rejectCookieBtn');
    if (rejectCookieBtn) {
        rejectCookieBtn.addEventListener('click', window.rejectCookieBanner);
        rejectCookieBtn.addEventListener('touchend', window.rejectCookieBanner);
    }

    // 7.5. Botón de instalación de la PWA (móvil Android / escritorio Chrome/Edge)
    const installBtn = document.getElementById('pwaInstallBtn');
    if (installBtn) {
        const standalone = (() => {
            try {
                return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
            } catch (e) {
                return false;
            }
        })();

        if (deferredInstallPrompt && !standalone) {
            installBtn.style.display = 'inline-flex';
        }

        installBtn.addEventListener('click', () => {
            if (!deferredInstallPrompt) return;
            const promptEvent = deferredInstallPrompt;
            deferredInstallPrompt = null;
            installBtn.style.display = 'none';
            promptEvent.prompt();
            if (promptEvent.userChoice && promptEvent.userChoice.then) {
                promptEvent.userChoice.then(() => { }).catch(() => { });
            }
        });
    }

    // 8. Registro del Service Worker (PWA)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch((err) => {
                console.log('SW registration error:', err);
            });
        });
    }
});
