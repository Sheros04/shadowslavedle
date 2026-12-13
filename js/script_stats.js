// ==========================================
// MOTOR CENTRAL DE ESTADÍSTICAS Y GRÁFICAS
// ==========================================

function getTodayKey(dateObj) {
    return dateObj.getFullYear() + '-' + String(dateObj.getMonth() + 1).padStart(2, '0') + '-' + String(dateObj.getDate()).padStart(2, '0');
}

function loadGlobalStats(storageKey) {
    let stats = localStorage.getItem(storageKey);
    if (!stats) return { played: 0, wins: 0, currentStreak: 0, maxStreak: 0, lastPlayedDate: null, history: {} };
    
    let parsed = JSON.parse(stats);
    if (!parsed.history) parsed.history = {}; 
    return parsed;
}

function updateGlobalStats(storageKey, won) {
    let stats = loadGlobalStats(storageKey);
    const today = new Date();
    const todayKey = getTodayKey(today);

    if (stats.history[todayKey] !== undefined) {
        setupStatsModal(stats);
        return;
    }

    stats.played += 1;

    if (won) {
        stats.wins += 1;
        let yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        if (stats.lastPlayedDate === yesterday.toDateString()) {
            stats.currentStreak += 1;
        } else {
            stats.currentStreak = 1;
        }

        if (stats.currentStreak > stats.maxStreak) stats.maxStreak = stats.currentStreak;
    } else {
        stats.currentStreak = 0;
    }
    
    stats.lastPlayedDate = today.toDateString();
    stats.history[todayKey] = won ? 'win' : 'loss';
    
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

    const graphContainer = document.getElementById('activity-graph');
    if (graphContainer) {
        graphContainer.innerHTML = ''; 
        const today = new Date();
        
        for (let i = 13; i >= 0; i--) {
            let pastDate = new Date();
            pastDate.setDate(today.getDate() - i);
            let key = getTodayKey(pastDate);

            let box = document.createElement('div');
            box.className = 'activity-box';
            box.title = pastDate.toLocaleDateString();
            
            if (stats.history[key] === 'win') {
                box.classList.add('win');
                box.title += ' - Won';
            } else if (stats.history[key] === 'loss') {
                box.classList.add('loss');
                box.title += ' - Lost';
            } else {
                box.title += ' - Unplayed';
            }
            
            graphContainer.appendChild(box);
        }
    }
}

// CONTROL DE LOS BOTONES DEL MODAL
document.addEventListener('DOMContentLoaded', () => {
    const openBtn = document.getElementById('openStatsBtn');
    const closeBtn = document.getElementById('closeStats');
    const modal = document.getElementById('statsModal');

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            let storageKey = 'shadowslavedle_stats_classic';
            if (window.location.pathname.includes('trueName')) storageKey = 'shadowslavedle_stats_truename';
            if (window.location.pathname.includes('bestiary')) storageKey = 'shadowslavedle_stats_bestiary';
            if (window.location.pathname.includes('ShadowGrid')) storageKey = 'shadowslavedle_stats_grid';
            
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