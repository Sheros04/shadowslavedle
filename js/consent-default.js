// js/consent-default.js — Google Consent Mode v2 (GDPR / EEA)
// DEBE cargarse ANTES de gtag.js en el <head> de cada página.
// Estado inicial: todo denegado hasta que el visitante acepta en el banner.
(function () {
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = window.gtag || gtag;

    gtag('consent', 'default', {
        'ad_storage': 'denied',
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'analytics_storage': 'denied',
        'wait_for_update': 500
    });

    function grantAll() {
        gtag('consent', 'update', {
            'ad_storage': 'granted',
            'ad_user_data': 'granted',
            'ad_personalization': 'granted',
            'analytics_storage': 'granted'
        });
    }

    function denyAll() {
        gtag('consent', 'update', {
            'ad_storage': 'denied',
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'analytics_storage': 'denied'
        });
    }

    // Restaurar la decisión previa del visitante (no volver a mostrar el banner):
    // formato antiguo 'true', nuevo 'granted', o cookie como fallback.
    var accepted = false;
    try {
        var v = localStorage.getItem('ss_cookie_consent');
        accepted = (v === 'true' || v === 'granted');
    } catch (e) { /* localStorage bloqueado */ }
    if (!accepted && document.cookie.indexOf('ss_cookie_consent=') !== -1) {
        var m = document.cookie.match(/(?:^|;\s*)ss_cookie_consent=([^;]+)/);
        if (m && (m[1] === 'true' || m[1] === 'granted')) accepted = true;
    }

    if (accepted) { grantAll(); }

    // Exponer para global-footer.js (botones del banner)
    window.ssGrantConsent = grantAll;
    window.ssDenyConsent = denyAll;
})();
