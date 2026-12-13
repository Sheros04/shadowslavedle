const isES = window.location.pathname.includes('/es/');

// === REFERENCIAS AL HTML ===
const rankSelect = document.getElementById('rankSelect');
const classSelect = document.getElementById('classSelect');
const guessButton = document.getElementById('guessButton');
const resultsContainer = document.getElementById('results');
const beastDesc = document.getElementById('beast-desc');
const errorMsg = document.getElementById('error-msg');

const hintLocation = document.getElementById('hint-location');

let dailyCreature = null;
let livesLeft = 7;
let gameFinished = false;
let wonGame = false;
let guesses = [];

let originalCleanDescription = ""; 

const RANK_NAMES = isES 
    ? { 1: "Dormido", 2: "Despierto", 3: "Caído", 4: "Corrupto", 5: "Grande", 6: "Maldito", 7: "Impío" }
    : { 1: "Dormant", 2: "Awakened", 3: "Fallen", 4: "Corrupted", 5: "Great", 6: "Cursed", 7: "Unholy" };

const CLASS_NAMES = isES
    ? { 1: "Bestia", 2: "Monstruo", 3: "Demonio", 4: "Diablo", 5: "Tirano", 6: "Terror", 7: "Titán" }
    : { 1: "Beast", 2: "Monster", 3: "Demon", 4: "Devil", 5: "Tyrant", 6: "Terror", 7: "Titan" };

// ==========================================
async function initGame() {
    try {
        guessButton.disabled = true;
        const response = await fetch(isES ? '/api.php?action=bestiary/init&lang=es' : '/api.php?action=bestiary/init');
        const data = await response.json();

        if (data.error) {
            errorMsg.textContent = "Error: " + data.error;
            return;
        }

        dailyCreature = data.daily_creature;
        
        originalCleanDescription = dailyCreature.description;
        
        beastDesc.textContent = `"${dailyCreature.censored_description || dailyCreature.description}"`;

        hintLocation.querySelector('span').textContent = dailyCreature.location_hint || (isES ? "Desconocido" : "Unknown");
        
        loadGameState();

        if (!gameFinished) {
            guessButton.disabled = false;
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
        lives: livesLeft,
        won: wonGame,
        finished: gameFinished,
        guessHistory: guesses
    };
    localStorage.setItem('shadowslavedle_bestiary', JSON.stringify(state));
}

function loadGameState() {
    const savedData = localStorage.getItem('shadowslavedle_bestiary');
    const today = new Date().toDateString();

    if (savedData) {
        const state = JSON.parse(savedData);
        if (state.date === today) {
            livesLeft = state.lives;
            wonGame = state.won;
            gameFinished = state.finished;
            guesses = state.guessHistory;

            updateLivesUI();
            checkHints();

            guesses.forEach(g => {
                renderRow(g.rankVal, g.classVal, g.rankStatus, g.classStatus);
            });

            if (gameFinished) {
                lockGame(wonGame);
            }
        } else {
            localStorage.removeItem('shadowslavedle_bestiary');
        }
    }
}

// ==========================================
guessButton.addEventListener('click', () => {
    if (gameFinished) return;

    const rankVal = parseInt(rankSelect.value);
    const classVal = parseInt(classSelect.value);

    const targetRank = dailyCreature.rank_level;
    const targetClass = dailyCreature.class_level;

    let rankStatus = "correct";
    if (rankVal < targetRank) rankStatus = "higher";
    if (rankVal > targetRank) rankStatus = "lower";

    let classStatus = "correct";
    if (classVal < targetClass) classStatus = "higher";
    if (classVal > targetClass) classStatus = "lower";

    const isWin = (rankStatus === "correct" && classStatus === "correct");

    guesses.push({ rankVal, classVal, rankStatus, classStatus });

    if (!isWin) {
        livesLeft--;
        updateLivesUI();
    } else {
        wonGame = true;
    }

    renderRow(rankVal, classVal, rankStatus, classStatus);
    checkHints();

    if (isWin || livesLeft === 0) {
        gameFinished = true;
        saveGameState();
        lockGame(isWin);
    } else {
        saveGameState();
    }
});

// ==========================================
function updateLivesUI() {
    for (let i = 7; i > livesLeft; i--) {
        const flame = document.getElementById(`life-${i}`);
        if (flame) flame.classList.add('extinguished');
    }
}

function checkHints() {
    if (livesLeft <= 3) hintLocation.classList.remove('hidden');
}

function renderRow(rVal, cVal, rStatus, cStatus) {
    const row = document.createElement('div');
    row.className = 'row';

    const rCell = document.createElement('div');
    rCell.className = `cell ${rStatus}`;
    const rArrow = rStatus === "higher" ? " ⬆️" : (rStatus === "lower" ? " ⬇️" : "");
    rCell.textContent = RANK_NAMES[rVal] + rArrow;

    const cCell = document.createElement('div');
    cCell.className = `cell ${cStatus}`;
    const cArrow = cStatus === "higher" ? " ⬆️" : (cStatus === "lower" ? " ⬇️" : "");
    cCell.textContent = CLASS_NAMES[cVal] + cArrow;

    row.appendChild(rCell);
    row.appendChild(cCell);
    resultsContainer.prepend(row);
}

function lockGame(win) {
    guessButton.disabled = true;
    rankSelect.disabled = true;
    classSelect.disabled = true;

    if (win) {
        errorMsg.textContent = isES ? `¡Sobreviviste! La criatura era: ${dailyCreature.name}` : `You survived! The creature was: ${dailyCreature.name}`;
        errorMsg.style.color = "var(--correct)";
        
        beastDesc.textContent = `"${originalCleanDescription}"`;
        beastDesc.style.transition = "color 0.5s ease";
        beastDesc.style.color = "var(--correct)"; 
        setTimeout(() => {
            beastDesc.style.color = ""; 
        }, 1500);

        celebration();
        updateGlobalStats('shadowslavedle_stats_bestiary', true);
    } else {
        beastDesc.textContent = `"${originalCleanDescription}"`;
        beastDesc.style.transition = "color 0.5s ease";
        beastDesc.style.color = "var(--incorrect)"; 

        const rankStr = RANK_NAMES[dailyCreature.rank_level] || dailyCreature.rank_name;
        const classStr = CLASS_NAMES[dailyCreature.class_level] || dailyCreature.class_name;

        errorMsg.textContent = isES 
            ? `Te convertiste en una sombra... La criatura era: ${dailyCreature.name} [${rankStr} ${classStr}]` 
            : `You became a shadow... The creature was: ${dailyCreature.name} [${dailyCreature.rank_name} ${dailyCreature.class_name}]`;
        errorMsg.style.color = "var(--incorrect)";

        const postArea = document.getElementById('post-game-area');
        if (postArea) postArea.classList.remove('hidden');
        updateGlobalStats('shadowslavedle_stats_bestiary', false);
    }
}

// ==========================================
// COMPARTIR RESULTADOS (SHARING)
// ==========================================
function getBestiaryEmoji(status) {
    return status === 'correct' ? '🟩' : '🟨';
}

function generateBestiaryShareText() {
    const playText = isES ? 'Juega ahora:' : 'Play now:';
    const attemptsText = isES ? 'Intentos:' : 'Attempts:';
    const url = isES ? 'shadowslavedle.com/es/bestiary' : 'shadowslavedle.com/bestiary';
    const title = isES ? 'Shadowslavedle - Bestiario' : 'Shadowslavedle - Bestiary';

    let grid = '';
    guesses.forEach(g => {
        grid += getBestiaryEmoji(g.rankStatus) + getBestiaryEmoji(g.classStatus) + '\n';
    });

    return `${title} 🌑\n${grid}${attemptsText} ${guesses.length}\n\n${playText} ${url}`;
}

function shareBestiaryResult() {
    try {
        const rows = guesses.map(g => [g.rankStatus, g.classStatus]);
        const streakDays = window.ShareCard.streak('shadowslavedle_stats_bestiary');
        const meta = streakDays > 0
            ? `${isES ? 'RACHA' : 'STREAK'} · ${streakDays} ${isES ? 'DÍAS' : 'DAYS'}`
            : '';

        let shareText = '';
        try { shareText = generateBestiaryShareText(); } catch (e) { }

        window.ShareCard.share({
            lang: isES ? 'es' : 'en',
            heading: isES ? 'Bestiario' : 'Bestiary',
            sub: isES
                ? `Rango y clase en ${guesses.length} intentos`
                : `Rank and class in ${guesses.length} guesses`,
            rows: rows,
            meta: meta,
            url: isES ? 'shadowslavedle.com/es/bestiary' : 'shadowslavedle.com/bestiary',
            filename: 'shadowslavedle-bestiary.jpg',
            text: shareText,
            button: document.getElementById('shareBestiaryBtn')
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
    if (postArea) {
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

    var interval = setInterval(function () {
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