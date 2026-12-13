const isES = window.location.pathname.includes('/es/');

const traduccionesGrid = {
    "Male": "Hombre",
    "Female": "Mujer",
    "Unknown": "Desconocido",
    "None": "Ninguna",
    "Fire Keepers": "Guardianes del Fuego",
    "House of Night": "Casa de la Noche",
    "Government": "Gobierno",
    "Cohort": "Cohorte"
};

function traducirGrid(texto) {
    if (!isES) return texto;
    return traduccionesGrid[texto] || texto;
}

// ==========================================
// SHADOW GRID - LOGIC WITH LIVES & CENTER MODAL
// ==========================================

let gridRows = [];
let gridCols = [];
let usedCharacters = [];
let currentRow = null;
let currentCol = null;
const MAX_LIVES = 7;

const todayStr = new Date().toDateString();
let savedGridState = JSON.parse(localStorage.getItem('shadowslavedle_grid_state'));

if (!savedGridState || savedGridState.date !== todayStr) {
    savedGridState = {
        date: todayStr,
        solved: {},
        used: [],
        lives: MAX_LIVES,
        gameOverProcessed: false
    };
    localStorage.setItem('shadowslavedle_grid_state', JSON.stringify(savedGridState));
}
usedCharacters = savedGridState.used;

document.addEventListener('DOMContentLoaded', () => {
    updateLivesUI();
    loadGrid();
    setupSearch();
});

function updateLivesUI() {
    const gameOverText = document.getElementById('gridGameOver');
    
    for (let i = 1; i <= MAX_LIVES; i++) {
        const flame = document.getElementById(`life-${i}`);
        if (flame) {
            if (i <= savedGridState.lives) {
                flame.style.filter = "none";
                flame.style.opacity = "1";
            } else {
                flame.style.filter = "grayscale(100%)";
                flame.style.opacity = "0.3";
            }
        }
    }

    if (savedGridState.lives <= 0 && !savedGridState.gameOverProcessed) {
        gameOverText.style.display = 'block';
        document.getElementById('mainGrid').style.pointerEvents = 'none';
        
        savedGridState.gameOverProcessed = true;
        localStorage.setItem('shadowslavedle_grid_state', JSON.stringify(savedGridState));
        
        revealSolution(true);
        document.getElementById('post-game-area').classList.remove('hidden');

    } else if (savedGridState.lives <= 0) {
        gameOverText.style.display = 'block';
        document.getElementById('mainGrid').style.pointerEvents = 'none';
        document.getElementById('post-game-area').classList.remove('hidden');
    }
}

// 1. CARGAMOS EL TABLERO
async function loadGrid() {
    try {
        const response = await fetch('/api.php?action=grid/generate');
        const data = await response.json();
        if (data.error) return console.error(data.error);

        gridRows = data.rows;
        gridCols = data.cols;

      const formatGridLabel = (rawString) => {
            const parts = rawString.split(':');
            const category = parts[0];
            const value = parts[1];

            if (category === "Affiliation") {
                if (isES) {
                    return (value.toUpperCase() === "N/A" || value === "None") ? "Sin Afiliación" : `Afiliación: ${traducirGrid(value)}`;
                }
                return (value.toUpperCase() === "N/A" || value === "None") ? "No Affiliation" : `Affiliation: ${value}`;
            }
            
            if (category === "True Name") {
                if (isES) return value === "Yes" ? "Con Nombre Verdadero" : "Sin Nombre Verdadero";
                return value === "Yes" ? "Has True Name" : "No True Name";
            }

            if (category === "Gender") {
                if (isES) return traducirGrid(value).toUpperCase();
                return value.toUpperCase(); 
            }

            if (category === "Volume") {
                if (isES) return `Volumen de Debut: ${value}`;
                return `Debut Volume: ${value}`;
            }

            return value;
        };

        for (let i = 0; i < 3; i++) {
            document.getElementById(`row-${i}`).textContent = formatGridLabel(gridRows[i]);
            document.getElementById(`col-${i}`).textContent = formatGridLabel(gridCols[i]);
        }

        for (const [key, charName] of Object.entries(savedGridState.solved)) {
            const [r, c] = key.split('-');
            const cell = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
            if (cell) {
                cell.textContent = charName;
                cell.classList.add('solved');
            }
        }
        
        if (Object.keys(savedGridState.solved).length === 9) {
            document.getElementById('post-game-area').classList.remove('hidden');
            document.getElementById('mainGrid').style.pointerEvents = 'none';
        }

    } catch (error) { console.error("Error:", error); }

    if (savedGridState.lives <= 0) revealSolution(false);
}

// 2. ABRIR Y CERRAR EL MODAL
window.openCellSearch = function(r, c) {
    if (savedGridState.solved[`${r}-${c}`] || savedGridState.lives <= 0) return;

    currentRow = r;
    currentCol = c;
    
    const rowLabel = document.getElementById(`row-${r}`).textContent;
    const colLabel = document.getElementById(`col-${c}`).textContent;
    
    document.getElementById('searchModalTitle').textContent = isES ? "SELECCIONAR ALMA" : "SELECT SOUL";
    document.getElementById('searchModalRequirements').textContent = `${rowLabel}  ✖  ${colLabel}`;
    
    document.getElementById('gridSearchInput').value = '';
    document.getElementById('gridSuggestions').style.display = 'none';
    document.getElementById('searchModal').classList.remove('hidden');
    
    setTimeout(() => document.getElementById('gridSearchInput').focus(), 100);
};

window.closeCellSearch = function() {
    document.getElementById('searchModal').classList.add('hidden');
    currentRow = null;
    currentCol = null;
};

// 3. BUSCADOR
function setupSearch() {
    const input = document.getElementById('gridSearchInput');
    const suggestionsBox = document.getElementById('gridSuggestions');

    input.addEventListener('input', async (e) => {
        const query = e.target.value.trim();
        if (query.length < 2) {
            suggestionsBox.style.display = 'none';
            return;
        }

        const response = await fetch(`/api.php?action=search&q=${query}&volume=11`);
        const names = await response.json();

        suggestionsBox.innerHTML = '';
        if (names.length > 0) {
            names.forEach(name => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.textContent = name;
                div.addEventListener('click', () => {
                    verifyCharacter(name);
                });
                suggestionsBox.appendChild(div);
            });
            suggestionsBox.style.display = 'block';
        } else {
            suggestionsBox.style.display = 'none';
        }
    });
}

// 4. VERIFICAR LA RESPUESTA
async function verifyCharacter(characterName) {
    if (usedCharacters.includes(characterName)) {
        alert(isES ? "¡Ya has usado a este personaje en la cuadrícula!" : "You have already used this character in the grid!");
        document.getElementById('gridSearchInput').focus();
        return;
    }

    const rowTrait = gridRows[currentRow];
    const colTrait = gridCols[currentCol];

    try {
        const response = await fetch('/api.php?action=grid/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ character: characterName, row_trait: rowTrait, col_trait: colTrait })
        });
        const result = await response.json();

        if (result.valid) {
            const cell = document.querySelector(`.grid-cell[data-row="${currentRow}"][data-col="${currentCol}"]`);
            cell.textContent = result.character;
            cell.classList.add('solved');
            
            savedGridState.solved[`${currentRow}-${currentCol}`] = result.character;
            savedGridState.used.push(result.character);
            localStorage.setItem('shadowslavedle_grid_state', JSON.stringify(savedGridState));
            
            closeCellSearch();
            checkWinCondition();
        } else {
            savedGridState.lives -= 1;
            localStorage.setItem('shadowslavedle_grid_state', JSON.stringify(savedGridState));
            updateLivesUI();
            
            closeCellSearch();
            
            const cell = document.querySelector(`.grid-cell[data-row="${currentRow}"][data-col="${currentCol}"]`);
            cell.classList.add('incorrect');
            setTimeout(() => cell.classList.remove('incorrect'), 500);
        }
    } catch (error) { console.error("Error:", error); }
}

function checkWinCondition() {
    if (Object.keys(savedGridState.solved).length === 9) {
        setTimeout(() => {
            if (typeof confetti === 'function') {
                confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
            }
            
            const postGameBox = document.getElementById('post-game-area');
            postGameBox.classList.remove('hidden');
            document.getElementById('mainGrid').style.pointerEvents = 'none';
            
            alert(isES ? "¡FELICIDADES! ¡Sobreviviste al Grid de la Pesadilla!" : "CONGRATULATIONS! You survived the Spell's Grid!");
            
            postGameBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
        }, 300);
    }
}

async function revealSolution(animate = true) {
    try {
        const response = await fetch('/api.php?action=grid/solve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rows: gridRows, cols: gridCols })
        });
        const data = await response.json();
        
        const solution = data.solution;
        const candidates = data.candidates;

        let delay = 0;
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                const key = `${r}-${c}`;
                const cell = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
                
                const officialAnswer = solution[key];
                const userGuess = savedGridState.solved[key];
                const validPool = candidates[key] || [];

                const revealAction = () => {
                    if (!userGuess) {
                        cell.innerHTML = `<span style="font-weight:bold;">${officialAnswer}</span>`;
                        cell.classList.add('revealed');
                    } else {
                        const alternatives = validPool.filter(name => name !== userGuess);
                        
                        if (alternatives.length > 0) {
                            const altChoice = alternatives[0];
                            cell.innerHTML = `<span>${userGuess}</span><br><span style="font-size: 0.65em; color: rgba(255,255,255,0.8); display:block; margin-top:4px;">(Alt: ${altChoice})</span>`;
                        } else {
                            cell.innerHTML = `<span>${userGuess}</span>`;
                        }
                    }
                };

                if (animate) {
                    setTimeout(revealAction, delay);
                    delay += 300;
                } else {
                    revealAction();
                }
            }
        }
        
        setTimeout(() => {
            document.getElementById('mainGrid').style.opacity = '0.7';
            const postGameBox = document.getElementById('post-game-area');
            postGameBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, animate ? delay + 500 : 0);

    } catch (error) { console.error("Error fetching solution:", error); }
}

// ==========================================
// FUNCIÓN PARA COMPARTIR EL SHADOW GRID
// ==========================================
function shareGridResult() {
    let gridText = "Shadowslavedle - Shadow Grid 🌑\n";

    const displayLives = savedGridState.lives < 0 ? 0 : savedGridState.lives;
    gridText += isES ? `VIDAS: ${displayLives}/7 🔥\n\n` : `LIVES: ${displayLives}/7 🔥\n\n`;

    const cardRows = [];
    let solvedCount = 0;

    for (let r = 0; r < 3; r++) {
        let rowText = "";
        const cardRow = [];
        for (let c = 0; c < 3; c++) {
            const cell = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);

            if (cell && cell.classList.contains('solved')) {
                rowText += "🟩 ";
                cardRow.push('correct');
                solvedCount++;
            } else if (cell && cell.classList.contains('revealed')) {
                rowText += "🟥 ";
                cardRow.push('incorrect');
            } else {
                rowText += "⬛ ";
                cardRow.push('empty');
            }
        }
        gridText += rowText.trim() + "\n";
        cardRows.push(cardRow);
    }

    gridText += isES
        ? "\nJuega ahora: shadowslavedle.com/es/ShadowGrid"
        : "\nPlay now: shadowslavedle.com/ShadowGrid";

    window.ShareCard.share({
        lang: isES ? 'es' : 'en',
        heading: 'Shadow Grid',
        sub: isES
            ? `${solvedCount}/9 categorías resueltas`
            : `${solvedCount}/9 categories solved`,
        rows: cardRows,
        meta: `${isES ? 'VIDAS' : 'LIVES'} · ${displayLives}/7`,
        url: isES ? 'shadowslavedle.com/es/ShadowGrid' : 'shadowslavedle.com/ShadowGrid',
        filename: 'shadowslavedle-shadow-grid.jpg',
        text: gridText,
        button: document.getElementById('shareGridBtn')
    });
}