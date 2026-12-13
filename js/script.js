// ==========================================
// DICCIONARIO BILINGÜE AUTOMÁTICO
// ==========================================
const isES = window.location.pathname.includes('/es/');

const traduccionesES = {
    // Géneros
    "Male": "Hombre",
    "Female": "Mujer",
    "Unknown": "Desconocido",
    "N/A": "N/A",
    
    // Razas
    "Human": "Humano",
    "God": "Dios",
    "Daemon": "Demonio",
    "Shadow": "Sombra",
    "Lost": "Perdido",
    
    // Afiliaciones
    "None": "Ninguna",
    "Fire Keepers": "Guardianes del Fuego",
    "House of Night": "Casa de la Noche",
    "Government": "Gobierno",
    "Cohort": "Cohorte",
    "Clan Valor": "Clan Valor",
    "Clan Song": "Clan Song",
    "Clan Asterion": "Clan Asterion"
};

// Función para traducir automáticamente si estamos en la versión española
function traducir(texto) {
    if (!isES || !texto) return texto;
    
    // Si hay múltiples afiliaciones (ej. "Fire Keepers, Government")
    if (typeof texto === 'string' && texto.includes(',')) {
        return texto.split(',').map(item => traduccionesES[item.trim()] || item.trim()).join(', ');
    }
    
    return traduccionesES[texto] || texto;
}

// === REFERENCIAS AL HTML ===
let currentGuesses = [];

const inputSearch = document.getElementById('searchInput');
const suggestionsDiv = document.getElementById('suggestions');
const guessBtn = document.getElementById('guessButton');
const resultsContainer = document.getElementById('results');
const volumeSelector = document.getElementById('volume');
const errorMsg = document.getElementById('error-msg'); 

const todayStr = new Date().toLocaleDateString();

let globalSave = JSON.parse(localStorage.getItem('shadowdle_save')) || null;

// ==========================================
// INICIALIZACIÓN Y GUARDADO
// ==========================================
if (!globalSave || globalSave.date !== todayStr) {
    let initialVol = "11";

    globalSave = {
        date: todayStr,
        activeVolume: initialVol,
        games: {}
    };
    for (let i = 1; i <= 11; i++) globalSave.games[i] = { results: [], won: false };
    saveProgress();
}

function saveProgress() { localStorage.setItem('shadowdle_save', JSON.stringify(globalSave)); }

function lockGame() {
    celebration();
    updateGlobalStats('shadowslavedle_stats_classic', true);
    inputSearch.disabled = true;
    inputSearch.placeholder = isES ? "¡Resuelto! Cambia de volumen para un nuevo reto." : "Solved! Change volume for a new challenge.";
    guessBtn.disabled = true;
}

// ==========================================
// COMPARTIR RESULTADOS (SHARING)
// ==========================================
function generateShareText() {
    const vol = volumeSelector.value;
    const currentGame = globalSave.games[vol];
    let attempts = currentGame.results.length;

    let shareTitle = isES ? `Shadowslavedle - Clásico (Vol ${vol})` : `Shadowslavedle - Classic (Vol ${vol})`;
    let shareAttempts = isES ? `Intentos:` : `Attempts:`;
    let playText = isES ? `Juega ahora:` : `Play now:`;
    let url = isES ? `shadowslavedle.com/es/classic` : `shadowslavedle.com/classic`;

    let resultText = `${shareTitle} 🌑\n${shareAttempts} ${attempts}\n\n`;

    currentGame.results.forEach(guess => {
        let rowEmojis = "";
        rowEmojis += getEmoji(guess.gender_status) + " ";
        rowEmojis += getEmoji(guess.race_status) + " ";
        rowEmojis += getEmoji(guess.affiliation_status) + " ";
        rowEmojis += getEmoji(guess.debut_status);

        resultText += rowEmojis + "\n";
    });

    resultText += `\n${playText} ${url}`;
    return resultText;
}

function getEmoji(status) {
    switch (status) {
        case 'correct': return '🟩';
        case 'incorrect': return '🟥'; 
        case 'partial': return '🟧';
        case 'higher':
        case 'lower': return '🟨';
        default: return '⬛';
    }
}

function shareResults() {
    try {
        const vol = volumeSelector.value;
        const currentGame = globalSave.games[vol];
        const attempts = currentGame.results.length;
        const rows = currentGame.results.map(guess => [
            guess.gender_status,
            guess.race_status,
            guess.affiliation_status,
            guess.debut_status
        ]);

        const streakDays = window.ShareCard.streak('shadowslavedle_stats_classic');
        const meta = streakDays > 0
            ? `${isES ? 'RACHA' : 'STREAK'} · ${streakDays} ${isES ? 'DÍAS' : 'DAYS'}`
            : '';

        let shareText = '';
        try { shareText = generateShareText(); } catch (e) { }

        window.ShareCard.share({
            lang: isES ? 'es' : 'en',
            heading: isES ? `Clásico · Vol ${vol}` : `Classic · Vol ${vol}`,
            sub: currentGame.won
                ? (isES ? `Resuelto en ${attempts} intentos` : `Solved in ${attempts} guesses`)
                : (isES ? `Sin resolver · ${attempts} intentos` : `Not solved · ${attempts} guesses`),
            rows: rows,
            meta: meta,
            url: isES ? 'shadowslavedle.com/es/classic' : 'shadowslavedle.com/classic',
            filename: `shadowslavedle-classic-vol${vol}.jpg`,
            text: shareText,
            button: document.getElementById('shareResultBtn')
        });
    } catch (err) {
        console.error(err);
    }
}

// ==========================================
// CARGA Y CAMBIO DE VOLUMEN
// ==========================================
function loadBoard(vol) {
    resultsContainer.innerHTML = '';
    currentGuesses = [];
    inputSearch.disabled = false;
    guessBtn.disabled = false;
    inputSearch.placeholder = isES ? "Adivina el personaje..." : "Guess the character...";
    inputSearch.value = "";
    suggestionsDiv.style.display = 'none';
    if (errorMsg) errorMsg.textContent = "";

    let game = globalSave.games[vol];
    game.results.forEach(res => {
        currentGuesses.push(res.name);
        drawRow(res);
    });

    if (game.won) {
        inputSearch.disabled = true;
        inputSearch.placeholder = isES ? "¡Resuelto! Cambia de volumen para un nuevo reto." : "Solved! Change volume for a new challenge.";
        guessBtn.disabled = true;
        document.getElementById('post-game-area').classList.remove('hidden');
    } else {
        document.getElementById('post-game-area').classList.add('hidden');
    }
}

volumeSelector.value = globalSave.activeVolume;
loadBoard(globalSave.activeVolume);

volumeSelector.addEventListener('change', (e) => {
    globalSave.activeVolume = e.target.value;
    saveProgress();
    loadBoard(e.target.value);
});

// ==========================================
// BUSCADOR (AUTOCOMPLETAR)
// ==========================================
inputSearch.addEventListener('input', async (e) => {
    const text = e.target.value.trim();
    suggestionsDiv.innerHTML = '';
    if (text.length === 0) { suggestionsDiv.style.display = 'none'; return; }

    const vol = volumeSelector.value;
    try {
        const response = await fetch(`/api.php?action=search&q=${text}&volume=${vol}&guessed=${currentGuesses.join(',')}`);
        const list = await response.json();
        if (list.length > 0) suggestionsDiv.style.display = 'block';
        else suggestionsDiv.style.display = 'none';

        list.forEach(rawName => {
            const name = decodeURIComponent(rawName);
            const div = document.createElement('div');
            div.textContent = name;
            div.classList.add('suggestion-item');
            div.addEventListener('click', () => {
                inputSearch.value = rawName;
                suggestionsDiv.style.display = 'none';
                inputSearch.focus();
            });
            suggestionsDiv.appendChild(div);
        });
    } catch (e) { console.error(e); }
});

// ==========================================
// LÓGICA DE JUEGO (ADIVINAR)
// ==========================================
async function makeGuess() {
    const vol = volumeSelector.value;
    let currentGame = globalSave.games[vol];
    if (currentGame.won) return;

    const guessName = inputSearch.value.trim();
    if (!guessName) return;

    try {
        const response = await fetch('/api.php?action=guess', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ guess: guessName, volume: parseInt(vol), guessed: currentGuesses })
        });

        const data = await response.json();
        if (response.ok) {
            currentGuesses.push(data.name);
            inputSearch.value = '';
            suggestionsDiv.style.display = 'none';
            if (errorMsg) errorMsg.textContent = "";

            drawRow(data);
            currentGame.results.push(data);

            if (data.gender_status === 'correct' && data.race_status === 'correct' &&
                data.affiliation_status === 'correct' && data.debut_status === 'correct') {

                currentGame.won = true;
                lockGame();

                if (errorMsg) {
                    errorMsg.textContent = isES ? `¡VICTORIA! El personaje de hoy era ${data.name}.` : `VICTORY! Today's character was ${data.name}.`;
                    errorMsg.style.color = "var(--correct)";
                }
            }
            saveProgress();
        } else {
            if (errorMsg) {
                errorMsg.textContent = data.error;
                errorMsg.style.color = "var(--incorrect)";
            }
        }
    } catch (e) { console.error(e); }
}

guessBtn.addEventListener('click', makeGuess);
inputSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        if (suggestionsDiv.style.display === 'block' && suggestionsDiv.children.length > 0) {
            inputSearch.value = suggestionsDiv.children[0].textContent;
            suggestionsDiv.style.display = 'none';
        }
        makeGuess();
    }
});

// ==========================================
// GUESS ALEATORIO (DADO)
// ==========================================
const diceBtn = document.getElementById('diceButton');

async function randomGuess() {
    if (!diceBtn || inputSearch.disabled || diceBtn.disabled) return;

    diceBtn.disabled = true;
    diceBtn.classList.add('rolling');

    try {
        const vol = volumeSelector.value;
        const guessedParam = encodeURIComponent(currentGuesses.join(','));
        const response = await fetch(`/api.php?action=random&volume=${vol}&guessed=${guessedParam}`);
        if (!response.ok) throw new Error('Random request failed');
        const data = await response.json();
        if (!data.name) throw new Error('No name returned');

        inputSearch.value = data.name;
        suggestionsDiv.style.display = 'none';
        if (errorMsg) errorMsg.textContent = "";
        inputSearch.focus();
    } catch (e) {
        console.error(e);
        if (errorMsg) {
            errorMsg.textContent = isES ? '🎲 No quedan personajes por adivinar en este volumen.' : '🎲 No characters left to guess in this volume.';
            errorMsg.style.color = "var(--incorrect)";
        }
    } finally {
        diceBtn.disabled = false;
        diceBtn.classList.remove('rolling');
    }
}

if (diceBtn) diceBtn.addEventListener('click', randomGuess);

function drawRow(data) {
    const row = document.createElement('div');
    row.classList.add('row');
    const createCell = (val, status, extra = '') => {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        if (extra) cell.classList.add(extra);
        
        if (status === 'correct') cell.classList.add('correct');
        else if (status === 'incorrect') cell.classList.add('incorrect');
        else if (status === 'partial') cell.classList.add('partial'); 
        else if (status === 'higher') { cell.classList.add('higher'); val += ' ⬆️'; }
        else if (status === 'lower') { cell.classList.add('lower'); val += ' ⬇️'; }
        
        cell.textContent = val;
        return cell;
    };
    
    // Aplicamos la traducción aquí antes de dibujar las celdas
    let genderVisible = traducir(data.gender_val);
    let raceVisible = traducir(data.race_val);
    let affiliationVisible = traducir(data.affiliation_val);
    let debutPrefix = isES ? 'Cap. ' : 'Ch. ';

    row.appendChild(createCell(data.name, 'default', 'name'));
    row.appendChild(createCell(genderVisible, data.gender_status));
    row.appendChild(createCell(raceVisible, data.race_status));
    row.appendChild(createCell(affiliationVisible, data.affiliation_status));
    row.appendChild(createCell(`${debutPrefix}${data.debut_val}`, data.debut_status));
    resultsContainer.prepend(row);
}

// ==========================================
// SECCIÓN COMÚN: NAVEGACIÓN, CONFETI Y STATS
// ==========================================
function goToNextGame() {
    window.location.href = 'trueName';
}

function celebration() {
    fireConfetti();
    const postArea = document.getElementById('post-game-area');
    if (postArea) {
        postArea.classList.remove('hidden');
        setTimeout(() => { postArea.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 800);
    }
}

function fireConfetti() {
    if (typeof confetti !== 'function') return;
    var duration = 3 * 1000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min, max) { return Math.random() * (max - min) + min; }

    var interval = setInterval(function () {
        var timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);
        var particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

// Las estadísticas (loadGlobalStats / updateGlobalStats / setupStatsModal) viven
// en js/script_stats.js, que se carga después de este fichero. No las dupliques aquí:
// la versión de script_stats.js es la que añade el historial y el gráfico de 14 días.

// ==========================================
// EVENTOS DE INICIO (MODALES)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const spoilerModal = document.getElementById('spoilerAlertModal');
    const acceptBtn = document.getElementById('acceptSpoilerBtn');

    if (spoilerModal && acceptBtn) {
        const alertSeen = localStorage.getItem('shadowslavedle_spoiler_alert_seen');
        if (!alertSeen) {
            spoilerModal.classList.remove('hidden');
        }
        acceptBtn.addEventListener('click', () => {
            spoilerModal.classList.add('hidden');
            localStorage.setItem('shadowslavedle_spoiler_alert_seen', 'true');
        });
    }
});