// ==========================================
// WIDGETS GLOBALES: 🔥 Racha de días + 🌑 Cuenta atrás diaria
// - Racha: días consecutivos jugando (cualquier modo), guardada en localStorage.
// - Reset diario a las 00:00 UTC (igual que el personaje del día).
// ==========================================
(function () {
    const isES = window.location.pathname.includes('/es/');
    const STREAK_KEY = 'shadowslavedle_streak';

    const utcDateStr = (offsetDays = 0) => {
        const d = new Date();
        d.setUTCDate(d.getUTCDate() + offsetDays);
        return d.toISOString().slice(0, 10);
    };

    function loadStreak() {
        try {
            const data = JSON.parse(localStorage.getItem(STREAK_KEY));
            if (data && typeof data.current === 'number') return data;
        } catch (e) { /* localStorage corrupto o bloqueado */ }
        return { last: null, current: 0, max: 0 };
    }

    function saveStreak(data) {
        try { localStorage.setItem(STREAK_KEY, JSON.stringify(data)); } catch (e) { /* modo privado */ }
    }

    function isGamePage() {
        return /\/(classic|trueName|bestiary|ShadowGrid)(\.html)?$/.test(window.location.pathname);
    }

    // 🔥 1) Marcar hoy como jugado cuando el jugador entra a cualquier modo
    if (isGamePage()) {
        const today = utcDateStr(0);
        const streak = loadStreak();
        if (streak.last !== today) {
            streak.current = (streak.last === utcDateStr(-1)) ? streak.current + 1 : 1;
            streak.last = today;
            streak.max = Math.max(streak.max || 0, streak.current);
            saveStreak(streak);
        }
    }

    // 🔥 2) Widget de racha en la home
    const streakBox = document.getElementById('streakWidget');
    if (streakBox) {
        const streak = loadStreak();
        if (streak.current > 0) {
            streakBox.innerHTML = '🔥 <span class="streak-num">' + streak.current + '</span> ' +
                (isES ? (streak.current === 1 ? 'día de racha' : 'días de racha') : 'day streak');
            if (streak.max > streak.current) {
                streakBox.title = isES ? 'Récord: ' + streak.max + ' días' : 'Best: ' + streak.max + ' days';
            }
        } else {
            streakBox.innerHTML = '🔥 ' + (isES ? 'Juega hoy y empieza tu racha' : 'Play today and start your streak');
        }
    }

    // ⏳ 3) Cuenta atrás hasta el próximo reset (00:00 UTC)
    const countdownBoxes = document.querySelectorAll('.daily-countdown');
    if (countdownBoxes.length > 0) {
        const pad = (n) => (n < 10 ? '0' : '') + n;
        const tick = () => {
            const now = new Date();
            const nextUtcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
            const left = Math.max(0, Math.floor((nextUtcMidnight - now.getTime()) / 1000));
            const text = pad(Math.floor(left / 3600)) + ':' + pad(Math.floor((left % 3600) / 60)) + ':' + pad(left % 60);
            countdownBoxes.forEach((el) => { el.textContent = text; });
        };
        tick();
        setInterval(tick, 1000);
    }
})();
