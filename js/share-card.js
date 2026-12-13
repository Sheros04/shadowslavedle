// js/share-card.js
// Genera una tarjeta PNG 1080x1350 con el resultado del día y la comparte
// (Web Share API con fichero) o la descarga + copia el texto en escritorio.
// Sin dependencias. Todo el dibujo es síncrono para no romper el gesto de
// usuario que iOS exige para navigator.share().

(function () {
    'use strict';

    var W = 1080;
    var H = 1350;
    var PAD = 84;
    var GAP = 16;

    var COLORS = {
        correct: '#10b981',
        partial: '#f59e0b',
        incorrect: '#e11d48',
        higher: '#eab308',
        lower: '#eab308',
        empty: '#16161f'
    };

    var FONT = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';

    var TEXT = {
        en: {
            brand: 'SHADOWSLAVEDLE',
            badge: 'DAILY PUZZLE',
            streak: 'STREAK',
            days: 'DAYS',
            day: 'DAY',
            working: 'Creating image...',
            saved: 'Image saved and result copied. Paste it in your group!',
            noShare: 'Could not share. The image was saved to your downloads.'
        },
        es: {
            brand: 'SHADOWSLAVEDLE',
            badge: 'PUZZLE DIARIO',
            streak: 'RACHA',
            days: 'DÍAS',
            day: 'DÍA',
            working: 'Creando imagen...',
            saved: 'Imagen descargada y resultado copiado. ¡Pégalo en tu grupo!',
            noShare: 'No se pudo compartir. La imagen se guardó en tus descargas.'
        }
    };

    function t(lang, key) {
        return (TEXT[lang] || TEXT.en)[key] || key;
    }

    // ---------------------------------------------------------------- utils

    function rr(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function wrap(ctx, text, maxWidth) {
        var words = String(text).split(/\s+/);
        var lines = [];
        var line = '';
        for (var i = 0; i < words.length; i++) {
            var test = line ? line + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width > maxWidth && line) {
                lines.push(line);
                line = words[i];
            } else {
                line = test;
            }
        }
        if (line) lines.push(line);
        return lines;
    }

    function setFont(ctx, weight, size) {
        ctx.font = weight + ' ' + size + 'px ' + FONT;
    }

    // ---------------------------------------------------------------- render

    function render(opts) {
        var lang = opts.lang === 'es' ? 'es' : 'en';
        var rows = (opts.rows || []).filter(function (r) { return r && r.length; });
        var canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        var ctx = canvas.getContext('2d');

        // Fondo
        var bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#0b0b13');
        bg.addColorStop(1, '#050508');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Halo de acento
        var glow = ctx.createRadialGradient(W * 0.82, -120, 0, W * 0.82, -120, 980);
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.17)');
        glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.05)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Marco exterior sutil
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 2;
        rr(ctx, 24, 24, W - 48, H - 48, 34);
        ctx.stroke();

        // Marca
        ctx.fillStyle = '#38bdf8';
        rr(ctx, PAD, 84, 24, 24, 7);
        ctx.fill();

        if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
        setFont(ctx, '700', 30);
        ctx.fillStyle = '#38bdf8';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(t(lang, 'brand'), PAD + 38, 106);

        setFont(ctx, '600', 21);
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.textAlign = 'right';
        ctx.fillText(t(lang, 'badge'), W - PAD, 106);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

        // Línea
        ctx.strokeStyle = 'rgba(255,255,255,0.10)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(PAD, 166);
        ctx.lineTo(W - PAD, 166);
        ctx.stroke();

        // Título
        var heading = opts.heading || 'Shadowslavedle';
        setFont(ctx, '800', 74);
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'left';
        var headingLines = wrap(ctx, heading, W - PAD * 2).slice(0, 2);
        var hy = 272;
        for (var h = 0; h < headingLines.length; h++) {
            ctx.fillText(headingLines[h], PAD, hy + h * 84);
        }
        var subTop = hy + (headingLines.length - 1) * 84 + 54;

        // Subtítulo
        setFont(ctx, '500', 32);
        ctx.fillStyle = 'rgba(255,255,255,0.60)';
        var subLines = wrap(ctx, opts.sub || '', W - PAD * 2).slice(0, 2);
        for (var s = 0; s < subLines.length; s++) {
            ctx.fillText(subLines[s], PAD, subTop + s * 44);
        }

        // Rejilla
        var cols = 1;
        rows.forEach(function (r) { cols = Math.max(cols, r.length); });
        var gridTop = subTop + subLines.length * 44 + 48;
        var regionBottom = 1152;
        var cell = Math.min(150, Math.floor((W - PAD * 2 - GAP * (cols - 1)) / cols));
        var gridW = cols * cell + (cols - 1) * GAP;
        var gridH = rows.length * cell + Math.max(0, rows.length - 1) * GAP;
        var maxH = regionBottom - gridTop - (opts.meta ? 72 : 0);

        if (gridH > maxH && rows.length) {
            cell = Math.max(24, Math.floor((maxH - GAP * (rows.length - 1)) / rows.length));
            gridW = cols * cell + (cols - 1) * GAP;
            gridH = rows.length * cell + Math.max(0, rows.length - 1) * GAP;
        }

        var blockH = gridH + (opts.meta ? 88 : 0);
        var startY = gridTop + Math.max(0, (regionBottom - gridTop - blockH) / 2);
        var startX = (W - gridW) / 2;

        for (var row = 0; row < rows.length; row++) {
            var cells = rows[row];
            var rowW = cells.length * cell + (cells.length - 1) * GAP;
            var x0 = (W - rowW) / 2;
            for (var c = 0; c < cells.length; c++) {
                var status = cells[c] || 'empty';
                var x = x0 + c * (cell + GAP);
                var y = startY + row * (cell + GAP);
                var color = COLORS[status] || COLORS.empty;

                rr(ctx, x, y, cell, cell, Math.max(8, cell * 0.16));
                ctx.fillStyle = color;
                ctx.fill();

                // Brillo superior para dar volumen
                if (color !== COLORS.empty) {
                    var shine = ctx.createLinearGradient(0, y, 0, y + cell);
                    shine.addColorStop(0, 'rgba(255,255,255,0.22)');
                    shine.addColorStop(0.55, 'rgba(255,255,255,0.02)');
                    shine.addColorStop(1, 'rgba(0,0,0,0.16)');
                    ctx.fillStyle = shine;
                    ctx.fill();
                } else {
                    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
            }
        }

        // Meta (racha / vidas)
        var metaY = startY + gridH + 68;
        if (opts.meta) {
            setFont(ctx, '700', 28);
            ctx.fillStyle = 'rgba(255,255,255,0.72)';
            ctx.textAlign = 'center';
            ctx.fillText(opts.meta, W / 2, metaY);
        }

        // Píldora con la URL
        var url = opts.url || 'shadowslavedle.com';
        setFont(ctx, '600', 30);
        var urlW = ctx.measureText(url).width + 88;
        var pillX = (W - urlW) / 2;
        var pillY = 1180;
        var pillH = 78;
        rr(ctx, pillX, pillY, urlW, pillH, pillH / 2);
        ctx.fillStyle = 'rgba(56,189,248,0.10)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56,189,248,0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'center';
        ctx.fillText(url, W / 2, pillY + 51);

        // Pie
        setFont(ctx, '500', 20);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillText('Unofficial fan game · Shadow Slave © Guiltythree', W / 2, 1300);

        return canvas;
    }

    // ---------------------------------------------------------------- share

    function dataUrlToFile(dataUrl, name) {
        try {
            var comma = dataUrl.indexOf(',');
            var b64 = dataUrl.slice(comma + 1);
            var bin = atob(b64);
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            var mime = /^data:([^;]+)/.exec(dataUrl);
            return new File([bytes], name, { type: mime ? mime[1] : 'image/jpeg' });
        } catch (e) {
            return null;
        }
    }

    function download(dataUrl, name) {
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    var toastTimer = null;
    function toast(msg) {
        var el = document.getElementById('shareCardToast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'shareCardToast';
            el.setAttribute('role', 'status');
            el.style.cssText = [
                'position:fixed', 'left:50%', 'bottom:24px', 'transform:translate(-50%, 20px)',
                'max-width:calc(100vw - 32px)', 'padding:14px 20px', 'border-radius:12px',
                'background:rgba(9,9,14,0.97)', 'border:1px solid rgba(56,189,248,0.45)',
                'color:#f8fafc', 'font-size:0.92rem', 'line-height:1.35', 'text-align:center',
                'box-shadow:0 10px 30px rgba(0,0,0,0.6)', 'z-index:1000000',
                'opacity:0', 'transition:opacity .18s ease, transform .18s ease',
                'pointer-events:none'
            ].join(';');
            document.body.appendChild(el);
        }
        el.textContent = msg;
        requestAnimationFrame(function () {
            el.style.opacity = '1';
            el.style.transform = 'translate(-50%, 0)';
        });
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            el.style.opacity = '0';
            el.style.transform = 'translate(-50%, 20px)';
        }, 3400);
    }

    function share(opts) {
        var lang = opts.lang === 'es' ? 'es' : 'en';
        var filename = opts.filename || ('shadowslavedle-' + Date.now() + '.jpg');
        var canvas = render(opts);
        var dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        var file = dataUrlToFile(dataUrl, filename);
        var text = opts.text || '';

        // Móvil con soporte de ficheros: hoja de compartir nativa.
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({
                files: [file],
                title: opts.heading || 'Shadowslavedle',
                text: text
            }).catch(function (err) {
                if (err && err.name === 'AbortError') return;
                download(dataUrl, filename);
                toast(t(lang, 'noShare'));
            });
            return;
        }

        // Móvil sin soporte de ficheros: compartir al menos el texto.
        var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (coarse && navigator.share) {
            navigator.share({ title: opts.heading || 'Shadowslavedle', text: text }).catch(function (err) {
                if (err && err.name === 'AbortError') return;
                download(dataUrl, filename);
            });
            return;
        }

        // Escritorio: descarga la imagen y copia el texto.
        download(dataUrl, filename);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).catch(function () { });
        }
        toast(t(lang, 'saved'));
    }

    function shareWithButton(opts) {
        var btn = opts.button || null;
        var old = btn ? btn.innerHTML : null;
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = t(opts.lang === 'es' ? 'es' : 'en', 'working');
        }
        try {
            share(opts);
        } catch (err) {
            console.error('share-card:', err);
            toast(t(opts.lang === 'es' ? 'es' : 'en', 'noShare'));
        }
        if (btn) {
            setTimeout(function () {
                btn.disabled = false;
                if (old !== null) btn.innerHTML = old;
            }, 1200);
        }
    }

    function streak(storageKey) {
        try {
            var raw = localStorage.getItem(storageKey);
            if (!raw) return 0;
            var data = JSON.parse(raw);
            return parseInt(data.currentStreak, 10) || 0;
        } catch (e) {
            return 0;
        }
    }

    window.ShareCard = {
        share: shareWithButton,
        render: render,
        streak: streak
    };
})();
