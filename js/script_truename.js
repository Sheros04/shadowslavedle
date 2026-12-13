const isES = window.location.pathname.includes('/es/');

// === REFERENCIAS AL HTML ===
const searchInput = document.getElementById('searchInput');
const suggestionsBox = document.getElementById('suggestions');
const guessButton = document.getElementById('guessButton');
const resultsContainer = document.getElementById('results');
const trueNameDisplay = document.getElementById('daily-true-name');
const errorMsg = document.getElementById('error-msg');

const hintContainer = document.getElementById('hint-container');
const hintButton = document.getElementById('hintButton');
const hintText = document.getElementById('hint-text');

let flames = []; 
let maxLives = 0;
let currentLives = 0;

let validCharacters = [];
let dailyCharacter = null;
const guessedNames = new Set();
let gameFinished = false;
let hintRevealed = false; 

// ==========================================
async function initGame() {
    try {
        flames = document.querySelectorAll('.flame'); 
        maxLives = flames.length; 
        currentLives = maxLives;
        
        searchInput.disabled = true;
        guessButton.disabled = true;
        searchInput.placeholder = isES ? "Conectando al Hechizo..." : "Connecting to the Nightmare Spell...";

        const response = await fetch('/api.php?action=truename/init');
        const data = await response.json();

        if (data.error) {
            errorMsg.textContent = "Error: " + data.error;
            return;
        }

        validCharacters = data.valid_characters;
        dailyCharacter = data.daily_character;
        trueNameDisplay.textContent = `"${dailyCharacter.true_name}"`;
        
        let affiliationVisible = dailyCharacter.affiliation || (isES ? "Desconocido" : "Unknown");
        if (isES) {
            const af = affiliationVisible;
            if (af === "None") affiliationVisible = "Ninguna";
            else if (af === "Fire Keepers") affiliationVisible = "Guardianes del Fuego";
            else if (af === "House of Night") affiliationVisible = "Casa de la Noche";
            else if (af === "Government") affiliationVisible = "Gobierno";
        }
        hintText.querySelector('span').textContent = affiliationVisible;

        loadGameState();

        if (!gameFinished) {
            searchInput.disabled = false;
            guessButton.disabled = false;
            searchInput.placeholder = isES ? "Nombra al personaje..." : "Name the character...";
            searchInput.focus();
        }
    } catch (error) {
        console.error("Error loading DB data:", error);
        errorMsg.textContent = isES ? "El Hechizo no está disponible actualmente." : "The Spell is currently unavailable.";
    }
}
initGame();

// ==========================================
function saveGameState() {
    const today = new Date().toDateString();
    const state = {
        date: today,
        guesses: Array.from(guessedNames),
        won: gameFinished && currentLives > 0,
        lost: gameFinished && currentLives <= 0,
        lives: currentLives,
        hintUsed: hintRevealed
    };
    localStorage.setItem('shadowslavedle_truename', JSON.stringify(state));
}

function loadGameState() {
    const savedData = localStorage.getItem('shadowslavedle_truename');
    const today = new Date().toDateString();

    if (savedData) {
        const state = JSON.parse(savedData);
        if (state.date === today) {
            hintRevealed = state.hintUsed || false;
            currentLives = state.lives !== undefined ? state.lives : maxLives;
            
            state.guesses.forEach(guess => {
                guessedNames.add(guess);
                const guessedChar = validCharacters.find(c => c.name.toLowerCase() === guess);
                const isCorrect = (guess === dailyCharacter.name.toLowerCase());
                renderRow(guessedChar, isCorrect);
            });
            
            updateFlames();
            checkHintStatus();
            
            if (state.won) {
                gameFinished = true;
                lockGame(true);
            } else if (state.lost || currentLives <= 0) {
                gameFinished = true;
                lockGame(false);
            }
        } else {
            localStorage.removeItem('shadowslavedle_truename');
        }
    }
}

// ==========================================
hintButton.addEventListener('click', () => {
    hintRevealed = true;
    checkHintStatus();
    saveGameState();
});

function checkHintStatus() {
    if (guessedNames.size >= 3) {
        hintContainer.style.display = 'flex';
        if (hintRevealed) {
            hintButton.style.display = 'none';
            hintText.classList.remove('hidden');
        }
    }
}

function updateFlames() {
    flames.forEach((flame, index) => {
        if (index >= currentLives) {
            flame.classList.add('extinguished');
        }
    });
}

// ==========================================
searchInput.addEventListener('input', function () {
    if (gameFinished) return;
    const query = this.value.toLowerCase().trim();
    suggestionsBox.innerHTML = '';
    if (!query) { suggestionsBox.style.display = 'none'; return; }

    const filtered = validCharacters.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(query);
        const notGuessedYet = !guessedNames.has(c.name.toLowerCase());
        return matchesSearch && notGuessedYet;
    });

    if (filtered.length > 0) {
        suggestionsBox.style.display = 'block';
        filtered.forEach(char => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.textContent = char.name;
            div.onclick = () => {
                searchInput.value = char.name;
                suggestionsBox.style.display = 'none';
                searchInput.focus();
            };
            suggestionsBox.appendChild(div);
        });
    } else {
        suggestionsBox.style.display = 'none';
    }
});

document.addEventListener('click', (e) => {
    if (e.target !== searchInput) suggestionsBox.style.display = 'none';
});

// ==========================================
guessButton.addEventListener('click', processGuess);

searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        if (suggestionsBox.style.display === 'block' && suggestionsBox.children.length > 0) {
            searchInput.value = suggestionsBox.children[0].textContent;
            suggestionsBox.style.display = 'none';
        }
        processGuess();
    }
});

function processGuess() {
    if (gameFinished) return;
    const guess = searchInput.value.trim().toLowerCase();
    const guessedChar = validCharacters.find(c => c.name.toLowerCase() === guess);

    if (!guess || !guessedChar) {
        errorMsg.textContent = isES ? "¡Personaje no encontrado o no tiene Nombre Verdadero!" : "Character not found or doesn't have a True Name!";
        errorMsg.style.color = "var(--incorrect)";
        return;
    }

    if (guessedNames.has(guess)) {
        errorMsg.textContent = isES ? "¡Ya probaste ese personaje!" : "You already tried that character!";
        errorMsg.style.color = "var(--partial)";
        return;
    }

    errorMsg.textContent = "";
    guessedNames.add(guess);

    const isCorrect = guessedChar.name.toLowerCase() === dailyCharacter.name.toLowerCase();

    renderRow(guessedChar, isCorrect);

    if (isCorrect) {
        gameFinished = true;
        lockGame(true);
    } else {
        currentLives--;
        updateFlames();
        
        if (currentLives <= 0) {
            gameFinished = true;
            lockGame(false);
        }
    }

    checkHintStatus();
    saveGameState();
    searchInput.value = '';
}

function renderRow(guessedChar, isCorrect) {
    const row = document.createElement('div');
    row.className = 'tn-guess-row';
    if (isCorrect) {
        row.style.backgroundColor = 'var(--correct)';
        row.style.borderColor = '#3fb950';
        row.innerHTML = `<span>${guessedChar.name}</span> <span>✅ ${isES ? '¡Correcto!' : 'Correct!'}</span>`;
    } else {
        row.style.backgroundColor = 'var(--incorrect)';
        row.style.borderColor = '#f85149';
        row.innerHTML = `<span>${guessedChar.name}</span> <span>❌ ${isES ? 'Incorrecto' : 'Incorrect'}</span>`;
    }
    resultsContainer.prepend(row);
}

function lockGame(won) {
    searchInput.disabled = true;
    guessButton.disabled = true;

    if (won) {
        celebration(); 
        updateGlobalStats('shadowslavedle_stats_truename', true); 
        searchInput.placeholder = isES ? "¡Lo adivinaste!" : "You guessed it!";
        errorMsg.textContent = isES ? "¡Has pronunciado el Nombre Verdadero!" : "You have spoken the True Name!";
        errorMsg.style.color = "var(--correct)";
    } else {
        updateGlobalStats('shadowslavedle_stats_truename', false); 
        searchInput.placeholder = isES ? "Consumido por la Pesadilla..." : "Consumed by the Nightmare...";
        errorMsg.innerHTML = isES 
            ? `Tu alma fue destrozada... El personaje era <strong>${dailyCharacter.name}</strong>` 
            : `Your soul was shattered... The character was <strong>${dailyCharacter.name}</strong>`;
        errorMsg.style.color = "var(--incorrect)";
        
        const postArea = document.getElementById('post-game-area');
        if(postArea) {
            postArea.classList.remove('hidden');
            setTimeout(() => { postArea.scrollIntoView({ behavior: 'smooth' }); }, 800);
        }
    }
}

// ==========================================
// COMPARTIR RESULTADOS (SHARING)
// ==========================================
function generateTrueNameShareText() {
    const attempts = guessedNames.size;
    const playText = isES ? 'Juega ahora:' : 'Play now:';
    const attemptsText = isES ? 'Intentos:' : 'Attempts:';
    const url = isES ? 'shadowslavedle.com/es/trueName' : 'shadowslavedle.com/trueName';
    const title = isES ? 'Shadowslavedle - Nombre Verdadero' : 'Shadowslavedle - True Name';

    let grid = '';
    guessedNames.forEach(name => {
        grid += (name === dailyCharacter.name.toLowerCase()) ? '🟩' : '🟥';
    });

    return `${title} 🌑\n${trueNameDisplay.textContent}\n${grid}\n${attemptsText} ${attempts}\n\n${playText} ${url}`;
}

function shareTrueNameResult() {
    try {
        const names = Array.from(guessedNames);
        const correct = dailyCharacter.name.toLowerCase();
        const rows = [names.map(name => (name === correct ? 'correct' : 'incorrect'))];

        const streakDays = window.ShareCard.streak('shadowslavedle_stats_truename');
        const meta = streakDays > 0
            ? `${isES ? 'RACHA' : 'STREAK'} · ${streakDays} ${isES ? 'DÍAS' : 'DAYS'}`
            : '';

        let shareText = '';
        try { shareText = generateTrueNameShareText(); } catch (e) { }

        window.ShareCard.share({
            lang: isES ? 'es' : 'en',
            heading: isES ? 'Nombre Verdadero' : 'True Name',
            sub: isES
                ? `${names.length} ${names.length === 1 ? 'intento' : 'intentos'}`
                : `${names.length} ${names.length === 1 ? 'guess' : 'guesses'}`,
            rows: rows,
            meta: meta,
            url: isES ? 'shadowslavedle.com/es/trueName' : 'shadowslavedle.com/trueName',
            filename: 'shadowslavedle-truename.jpg',
            text: shareText,
            button: document.getElementById('shareTrueNameBtn')
        });
    } catch (err) {
        console.error(err);
    }
}

// ==========================================
// SECCIÓN COMÚN: NAVEGACIÓN, CONFETI Y STATS
// ==========================================
function goToNextGame() {
    const path = window.location.pathname;
    if (path.includes('classic')) window.location.href = 'trueName';
    else if (path.includes('trueName')) window.location.href = 'bestiary';
    else if (path.includes('bestiary')) window.location.href = 'ShadowGrid';
    else window.location.href = 'classic';
}

function celebration() {
    fireConfetti(); 
    const postArea = document.getElementById('post-game-area');
    if(postArea) {
        postArea.classList.remove('hidden');
        setTimeout(() => { postArea.scrollIntoView({ behavior: 'smooth' }); }, 800);
    }
}

function fireConfetti() {
    if (typeof confetti !== 'function') return; 
    var duration = 3 * 1000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min, max) { return Math.random() * (max - min) + min; }

    var interval = setInterval(function() {
        var timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);
        var particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

function loadGlobalStats(storageKey) {
    let stats = localStorage.getItem(storageKey);
    if (!stats) return { played: 0, wins: 0, currentStreak: 0, maxStreak: 0, lastPlayedDate: null };
    return JSON.parse(stats);
}

function updateGlobalStats(storageKey, won) {
    let stats = loadGlobalStats(storageKey);
    const today = new Date().toDateString();

    if (stats.lastPlayedDate === today) {
        setupStatsModal(stats);
        return;
    }

    stats.played += 1;
    if (won) {
        stats.wins += 1;
        stats.currentStreak += 1;
        if (stats.currentStreak > stats.maxStreak) stats.maxStreak = stats.currentStreak;
    } else {
        stats.currentStreak = 0;
    }
    
    stats.lastPlayedDate = today;
    localStorage.setItem(storageKey, JSON.stringify(stats));
    
    setTimeout(() => { setupStatsModal(stats); }, 1500);
}

function setupStatsModal(stats) {
    const modal = document.getElementById('statsModal');
    if(!modal) return;

    document.getElementById('statPlayed').textContent = stats.played;
    const winRate = stats.played === 0 ? 0 : Math.round((stats.wins / stats.played) * 100);
    document.getElementById('statWinRate').textContent = winRate + '%';
    document.getElementById('statStreak').textContent = stats.currentStreak;
    document.getElementById('statMaxStreak').textContent = stats.maxStreak;
}

document.addEventListener('DOMContentLoaded', () => {
    const openBtn = document.getElementById('openStatsBtn');
    const closeBtn = document.getElementById('closeStats');
    const modal = document.getElementById('statsModal');

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            let storageKey = 'shadowslavedle_stats_classic';
            if (window.location.pathname.includes('trueName')) storageKey = 'shadowslavedle_stats_truename';
            if (window.location.pathname.includes('bestiary')) storageKey = 'shadowslavedle_stats_bestiary';
            
            let stats = loadGlobalStats(storageKey);
            setupStatsModal(stats);
            modal.classList.remove('hidden');
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
        });
    }
});