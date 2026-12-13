// js/script_versus.js — "¿Quién gana?" / "Who Wins?"
// Requiere js/versus-data.js cargado antes.
(function () {
    'use strict';

    if (!window.VERSUS_DATA) return;

    const isES = window.location.pathname.includes('/es/');
    const L = isES ? 'es' : 'en';
    const D = window.VERSUS_DATA;
    const FIGHTERS = D.FIGHTERS;
    const t = D.UI[L];

    const VOTER_KEY = 'shadowslavedle_versus_voter';
    const DAILY_VOTE_KEY = 'shadowslavedle_versus_daily_vote';
    const API = '/api.php';
    const PORTRAIT_DIR = isES ? '../img/vs/' : 'img/vs/';
    const PORTRAIT_EXTS = ['webp', 'jpg', 'png'];

    let dailyVote = loadDailyVote();
    let community = {};
    let ratings = {};
    let daily = null;

    // ---------- Utilidades ----------
    function loadDailyVote() {
        try {
            const raw = localStorage.getItem(DAILY_VOTE_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && typeof parsed === 'object' && typeof parsed.day === 'string') return parsed;
        } catch (e) { /* modo privado */ }
        return null;
    }

    function saveDailyVote() {
        try {
            if (dailyVote) {
                localStorage.setItem(DAILY_VOTE_KEY, JSON.stringify(dailyVote));
            } else {
                localStorage.removeItem(DAILY_VOTE_KEY);
            }
        } catch (e) { /* modo privado */ }
    }

    // El voto vale para el duelo de hoy: si el cruce vuelve otro día, se
    // puede votar de nuevo.
    function voteSide(id) {
        if (daily && daily.id === id && dailyVote &&
            dailyVote.day === daily.day && dailyVote.id === id &&
            (dailyVote.side === 'a' || dailyVote.side === 'b')) {
            return dailyVote.side;
        }
        return null;
    }

    function getVoterToken() {
        try {
            let token = localStorage.getItem(VOTER_KEY);
            if (!token) {
                token = (window.crypto && window.crypto.randomUUID)
                    ? window.crypto.randomUUID()
                    : 'vs-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
                localStorage.setItem(VOTER_KEY, token);
            }
            return token;
        } catch (e) {
            return 'vs-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
        }
    }

    function pairId(a, b) {
        return a < b ? a + '-vs-' + b : b + '-vs-' + a;
    }

    function getMatchup(id) {
        if (daily && daily.id === id) return daily;
        return null;
    }

    function pairing(m) {
        return { a: FIGHTERS[m.a], b: FIGHTERS[m.b] };
    }

    function fmt(n) {
        try {
            return Number(n).toLocaleString(isES ? 'es-ES' : 'en-US');
        } catch (e) {
            return String(n);
        }
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function track(event, params) {
        try {
            if (typeof window.gtag === 'function') window.gtag('event', event, params);
        } catch (e) { /* analytics bloqueado */ }
    }

    function toast(message) {
        const old = document.querySelector('.vs-toast');
        if (old) old.remove();
        const box = el('div', 'vs-toast', message);
        document.body.appendChild(box);
        window.setTimeout(function () {
            if (box.parentNode) box.parentNode.removeChild(box);
        }, 2600);
    }

    // ---------- Retratos ----------
    // Convención: img/vs/<id>.webp (o .jpg / .png). Si no existe, queda el emoji.
    // Se prueba una sola vez por luchador y solo cuando el retrato entra en pantalla.
    const portraitState = {};
    const portraitWaiters = {};
    let portraitObserver = null;

    function applyPortrait(wrap, src) {
        if (!wrap || !wrap.isConnected) return;
        if (wrap.querySelector('.vs-portrait-img')) return;

        const img = document.createElement('img');
        img.className = 'vs-portrait-img';
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = src;
        wrap.classList.add('has-img');
        wrap.appendChild(img);
    }

    function requestPortrait(wrap) {
        const id = wrap.getAttribute('data-portrait');
        if (!id) return;

        const state = portraitState[id];
        if (state) {
            if (state.status === 'ok') applyPortrait(wrap, state.src);
            else if (state.status === 'loading' && portraitWaiters[id]) portraitWaiters[id].push(wrap);
            return;
        }

        portraitState[id] = { status: 'loading' };
        portraitWaiters[id] = [wrap];

        let index = 0;
        const probe = new Image();
        probe.onload = function () {
            portraitState[id] = { status: 'ok', src: probe.src };
            const waiters = portraitWaiters[id] || [];
            delete portraitWaiters[id];
            waiters.forEach(function (node) { applyPortrait(node, probe.src); });
        };
        probe.onerror = function () {
            index += 1;
            if (index < PORTRAIT_EXTS.length) {
                probe.src = PORTRAIT_DIR + id + '.' + PORTRAIT_EXTS[index];
            } else {
                portraitState[id] = { status: 'missing' };
                delete portraitWaiters[id];
            }
        };
        probe.src = PORTRAIT_DIR + id + '.' + PORTRAIT_EXTS[0];
    }

    function observePortraits(root) {
        const scope = root || document;
        const nodes = scope.querySelectorAll('[data-portrait]');
        nodes.forEach(function (wrap) {
            if (wrap.getAttribute('data-portrait-ready') === '1') return;
            wrap.setAttribute('data-portrait-ready', '1');
            if (portraitObserver) {
                portraitObserver.observe(wrap);
            } else {
                requestPortrait(wrap);
            }
        });
    }

    function initPortraits() {
        if ('IntersectionObserver' in window) {
            portraitObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    portraitObserver.unobserve(entry.target);
                    requestPortrait(entry.target);
                });
            }, { rootMargin: '200px 0px' });
        }
        observePortraits(document);
    }

    function portrait(id, icon) {
        const wrap = el('span', 'vs-portrait');
        wrap.setAttribute('data-portrait', id);
        wrap.setAttribute('aria-hidden', 'true');
        wrap.appendChild(el('span', 'vs-portrait-fallback', icon));
        return wrap;
    }

    function buildTally(id, p) {
        const tally = el('div', 'vs-tally');
        tally.setAttribute('data-tally', '');
        tally.hidden = !voteSide(id);
        tally.innerHTML =
            '<div class="vs-tally-head">' +
            '<span>' + t.community + '</span>' +
            '<span data-tally-total></span>' +
            '</div>' +
            '<div class="vs-bar"><span class="vs-bar-a" data-bar-a></span><span class="vs-bar-b" data-bar-b></span></div>' +
            '<div class="vs-tally-legend">' +
            '<span><i class="vs-dot vs-dot-a"></i><b>' + p.a.name + '</b> <span data-pct-a>0%</span></span>' +
            '<span><i class="vs-dot vs-dot-b"></i><b>' + p.b.name + '</b> <span data-pct-b>0%</span></span>' +
            '</div>' +
            '<p class="vs-my-vote" data-my-vote hidden></p>';
        return tally;
    }

    // ---------- Duelo del día ----------
    function todayIso() {
        const now = new Date();
        return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString().slice(0, 10);
    }

    function fallbackDaily() {
        const ids = Object.keys(FIGHTERS).slice().sort();

        const pairs = [];
        for (let i = 0; i < ids.length; i++) {
            for (let j = i + 1; j < ids.length; j++) {
                pairs.push({ id: pairId(ids[i], ids[j]), a: ids[i], b: ids[j] });
            }
        }
        if (!pairs.length) return null;

        const now = new Date();
        const dayNumber = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000);
        return pairs[dayNumber % pairs.length];
    }

    function renderDailyItem(item) {
        const mount = document.getElementById('dailyDuel');
        if (!mount || !item) return;
        if (!FIGHTERS[item.a] || !FIGHTERS[item.b]) return;

        daily = { id: item.matchup_id, a: item.a, b: item.b, day: item.day || todayIso(), auto: true };
        ratings[item.a] = Number(item.rating_a);
        ratings[item.b] = Number(item.rating_b);

        const m = daily;
        const p = pairing(m);
        const mine = voteSide(m.id);
        const voted = !!mine;

        mount.innerHTML = '';
        mount.hidden = false;
        mount.setAttribute('data-duel', m.id);

        const head = el('div', 'vs-daily-head');
        head.appendChild(el('span', 'vs-daily-badge', '⚔️ ' + t.today));
        if (!voted) head.appendChild(el('span', 'vs-daily-hint', t.todayHint));
        mount.appendChild(head);

        const arena = el('div', 'vs-arena');

        function fighterCard(side) {
            const f = p[side];
            const btn = el('button', 'vs-fighter-card vs-side-' + side);
            btn.type = 'button';
            btn.setAttribute('data-vote', m.id);
            btn.setAttribute('data-side', side);
            btn.setAttribute('aria-label', (isES ? 'Votar por ' : 'Vote for ') + f.name);

            btn.appendChild(portrait(m[side], f.icon));
            btn.appendChild(el('span', 'vs-fighter-name', f.name));
            btn.appendChild(el('span', 'vs-fighter-epithet', f.epithet[L]));
            btn.appendChild(el('span', 'vs-fighter-tag', f.tag[L]));
            btn.appendChild(el('span', 'vs-pick-flag', '✓'));

            if (voted) {
                btn.disabled = true;
                btn.classList.add(side === mine ? 'picked' : 'not-picked');
            }
            return btn;
        }

        arena.appendChild(fighterCard('a'));
        arena.appendChild(el('div', 'vs-badge', 'VS'));
        arena.appendChild(fighterCard('b'));
        mount.appendChild(arena);

        mount.appendChild(el('p', 'vs-daily-question', t.question));

        const total = el('p', 'vs-total', '');
        total.setAttribute('data-total', m.id);
        mount.appendChild(total);

        mount.appendChild(buildTally(m.id, p));

        const share = el('button', 'vs-share-btn', '🔗 ' + t.share);
        share.type = 'button';
        share.setAttribute('data-share', m.id);
        mount.appendChild(share);

        mount.appendChild(el('p', 'vs-daily-note', t.dailyNote));

        observePortraits(mount);
        if (voted) markVoted(m.id);
        updateTotal(m.id);
    }

    function renderFallbackDaily() {
        const item = fallbackDaily();
        if (!item) return;
        renderDailyItem({
            matchup_id: item.id,
            a: item.a,
            b: item.b,
            day: todayIso(),
            rating_a: ratings[item.a] || 100,
            rating_b: ratings[item.b] || 100
        });
    }

    function loadDaily() {
        const mount = document.getElementById('dailyDuel');
        if (!mount) return Promise.resolve();

        return fetch(API + '?action=versus/daily', { headers: { 'Accept': 'application/json' } })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
                if (data && data.duel && FIGHTERS[data.duel.a] && FIGHTERS[data.duel.b]) {
                    renderDailyItem(Object.assign({}, data.duel, { day: data.day }));
                } else {
                    renderFallbackDaily();
                }
            })
            .catch(renderFallbackDaily);
    }

    // ---------- Ranking de popularidad ----------
    // Solo se muestran los 10 primeros: los demás siguen en el pool y pueden
    // entrar en cualquier momento si la comunidad los sube.
    const RANKING_SIZE = 10;

    function renderRanking(rows) {
        const mount = document.getElementById('rankingList');
        if (!mount) return;

        const sorted = rows.slice().sort(function (a, b) {
            return Number(b.rating) - Number(a.rating);
        }).slice(0, RANKING_SIZE);

        mount.innerHTML = '';
        sorted.forEach(function (row, index) {
            const f = FIGHTERS[row.id];
            if (!f) return;

            const item = el('div', 'vs-ranking-row');
            item.appendChild(el('span', 'vs-rank', '#' + (index + 1)));

            const who = el('span', 'vs-rank-who');
            who.appendChild(portrait(row.id, f.icon));
            who.appendChild(el('span', 'vs-rank-name', f.name));
            who.appendChild(el('span', 'vs-rank-epithet', f.epithet[L]));
            item.appendChild(who);

            mount.appendChild(item);
        });

        observePortraits(mount);
    }

    // Si la API no responde, el ranking se pinta igualmente con las ratings
    // conocidas (100 por defecto): la página no se queda a medias.
    function fallbackRanking() {
        return Object.keys(FIGHTERS).map(function (id) {
            return { id: id, rating: ratings[id] || 100, matches: 0 };
        });
    }

    function loadRanking() {
        const mount = document.getElementById('rankingList');
        const section = document.getElementById('rankingSection');
        if (!mount || !section) return;

        fetch(API + '?action=versus/ranking', { headers: { 'Accept': 'application/json' } })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
                section.hidden = false;
                if (data && Array.isArray(data.ranking) && data.ranking.length) {
                    renderRanking(data.ranking);
                } else {
                    renderRanking(fallbackRanking());
                }
            })
            .catch(function () {
                section.hidden = false;
                renderRanking(fallbackRanking());
            });
    }

    // ---------- Estado y render del voto ----------
    function markVoted(id) {
        const mine = voteSide(id);
        if (!mine) return;

        document.querySelectorAll('[data-duel="' + id + '"]').forEach(function (root) {
            root.querySelectorAll('[data-vote="' + id + '"]').forEach(function (btn) {
                btn.disabled = true;
                btn.classList.remove('picked', 'not-picked');
                btn.classList.add(btn.getAttribute('data-side') === mine ? 'picked' : 'not-picked');
            });
            const tally = root.querySelector('[data-tally]');
            if (tally) tally.hidden = false;
            const hint = root.querySelector('.vs-daily-hint');
            if (hint) hint.remove();
        });

        renderTally(id);
    }

    function renderTally(id) {
        const m = getMatchup(id);
        const mine = voteSide(id);
        if (!m || !mine) return;

        const p = pairing(m);
        const res = community[id];
        const total = res ? (Number(res.a) + Number(res.b)) : 0;

        document.querySelectorAll('[data-duel="' + id + '"]').forEach(function (root) {
            const myVote = root.querySelector('[data-my-vote]');
            if (myVote) {
                myVote.textContent = t.yourVote + ': ' + p[mine].name;
                myVote.hidden = false;
            }

            const barA = root.querySelector('[data-bar-a]');
            const barB = root.querySelector('[data-bar-b]');
            const bar = root.querySelector('.vs-bar');
            const pctA = root.querySelector('[data-pct-a]');
            const pctB = root.querySelector('[data-pct-b]');
            const totalLabel = root.querySelector('[data-tally-total]');

            if (bar) bar.classList.toggle('no-data', total === 0);

            if (total > 0) {
                const a = Math.round((Number(res.a) / total) * 100);
                const b = 100 - a;
                if (barA) barA.style.width = a + '%';
                if (barB) barB.style.width = b + '%';
                if (pctA) pctA.textContent = a + '%';
                if (pctB) pctB.textContent = b + '%';
                if (totalLabel) {
                    totalLabel.textContent = fmt(total) + ' ' + (total === 1 ? t.voteOne : t.votes);
                }
            } else {
                if (barA) barA.style.width = '50%';
                if (barB) barB.style.width = '50%';
                if (pctA) pctA.textContent = '—';
                if (pctB) pctB.textContent = '—';
                if (totalLabel) totalLabel.textContent = '';
            }
        });

        updateTotal(id);
    }

    function updateTotal(id) {
        const res = community[id];
        const total = res ? (Number(res.a) + Number(res.b)) : 0;
        document.querySelectorAll('[data-total="' + id + '"]').forEach(function (node) {
            if (total > 0 && !voteSide(id)) {
                node.textContent = '🔥 ' + fmt(total) + ' ' + (total === 1 ? t.voteOne : t.votes);
            } else {
                node.textContent = '';
            }
        });
    }

    // ---------- Votar ----------
    function castVote(id, side) {
        if (voteSide(id)) {
            toast(t.alreadyVoted);
            return;
        }
        const m = getMatchup(id);
        if (!m || (side !== 'a' && side !== 'b')) return;

        if (daily && daily.id === id) {
            dailyVote = { day: daily.day, id: id, side: side };
            saveDailyVote();
        }

        markVoted(id);
        updateTotal(id);

        fetch(API + '?action=versus/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ id: id, side: side, voter_token: getVoterToken() })
        }).then(function (r) {
            return r.ok ? r.json() : null;
        }).then(function (data) {
            if (data && data.duplicate && (data.side === 'a' || data.side === 'b')) {
                // El servidor ya tenía un voto de este navegador: manda el registrado.
                if (daily && daily.id === id) {
                    dailyVote = { day: daily.day, id: id, side: data.side };
                    saveDailyVote();
                }
                markVoted(id);
            }
            if (data && data.results) {
                community[id] = data.results;
                if (data.ratings) {
                    ratings[data.ratings.a.id] = data.ratings.a.rating;
                    ratings[data.ratings.b.id] = data.ratings.b.rating;
                }
                renderTally(id);
                updateTotal(id);
                loadRanking();
            }
        }).catch(function () { /* sin conexión: el voto local se mantiene */ });

        track('versus_vote', { matchup: id, side: side, language: L, auto: true });
    }

    // ---------- Compartir ----------
    function shareDuel(id) {
        const m = getMatchup(id);
        if (!m) return;

        const p = pairing(m);
        const mine = voteSide(id);
        const res = community[id];
        const total = res ? (Number(res.a) + Number(res.b)) : 0;

        let line;
        if (mine) {
            const pct = total > 0 ? Math.round((Number(res[mine]) / total) * 100) : null;
            line = (isES ? 'Mi voto: ' : 'My vote: ') + p[mine].name;
            if (pct !== null && total >= 5) {
                line += isES ? ' (' + pct + '% de los fans coincide)' : ' (' + pct + '% of fans agree)';
            }
        } else {
            line = isES ? 'Vota y decide quién gana.' : 'Vote and decide who wins.';
        }

        const text = '⚔️ ' + (isES ? '¿Quién gana?' : 'Who wins?') + ' — ' + p.a.name + ' vs ' + p.b.name + '\n' +
            line + '\n' +
            (isES ? '¿Tú a quién das? 👇' : 'Who do you pick? 👇');

        const canonical = document.querySelector('link[rel="canonical"]');
        const base = canonical ? canonical.href : (window.location.origin + window.location.pathname);
        const url = base + '?utm_source=share&utm_medium=social&utm_campaign=vs-' + id;

        track('versus_share', { matchup: id, language: L, had_vote: !!mine, auto: true });

        if (navigator.share) {
            navigator.share({
                title: 'Shadowslavedle — ' + (isES ? '¿Quién gana?' : 'Who Wins?'),
                text: text,
                url: url
            }).catch(function () { /* cancelado */ });
            return;
        }

        copyText(text + '\n' + url).then(function (ok) {
            toast(ok
                ? (isES ? '¡Enlace copiado! Pégalo donde quieras.' : 'Link copied! Paste it anywhere.')
                : (isES ? 'No se pudo copiar el enlace.' : 'Could not copy the link.'));
        });
    }

    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return false; });
        }
        return new Promise(function (resolve) {
            try {
                const area = document.createElement('textarea');
                area.value = text;
                area.setAttribute('readonly', '');
                area.style.position = 'fixed';
                area.style.opacity = '0';
                document.body.appendChild(area);
                area.select();
                const ok = document.execCommand('copy');
                document.body.removeChild(area);
                resolve(ok);
            } catch (e) {
                resolve(false);
            }
        });
    }

    // ---------- Carga de resultados de la comunidad ----------
    function loadResults() {
        if (!daily) return;

        fetch(API + '?action=versus/results&ids=' + encodeURIComponent(daily.id), {
            headers: { 'Accept': 'application/json' }
        }).then(function (r) {
            return r.ok ? r.json() : null;
        }).then(function (data) {
            if (data && data.results) {
                community = Object.assign(community, data.results);
                if (voteSide(daily.id)) renderTally(daily.id);
                updateTotal(daily.id);
            }
        }).catch(function () { /* la página funciona sin porcentajes */ });
    }

    // ---------- Eventos ----------
    document.addEventListener('click', function (event) {
        const voteBtn = event.target.closest('[data-vote]');
        if (voteBtn) {
            castVote(voteBtn.getAttribute('data-vote'), voteBtn.getAttribute('data-side'));
            return;
        }
        const shareBtn = event.target.closest('[data-share]');
        if (shareBtn) {
            shareDuel(shareBtn.getAttribute('data-share'));
        }
    });

    // ---------- Arranque ----------
    initPortraits();

    loadDaily().then(loadResults).catch(loadResults);
    loadRanking();
})();
