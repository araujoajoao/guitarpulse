/* GuitarPulse — navegação entre abas, filtros/busca dos Exercícios e metrônomo.
   Módulo isolado: só showTab, selectRiffTab e GPMetronome ficam em window; as ações dos botões
   são registradas em GPActions (js/actions.js). */
(function () {

// abas antigas que viraram uma só (links e favoritos antigos continuam funcionando)
const TAB_ALIAS = { repertorio: 'musicas', 'iconic-riffs': 'musicas' };

function showTab(tabId) {
    tabId = TAB_ALIAS[tabId] || tabId;
    const cards = document.querySelectorAll('.card');
    const targetCard = document.getElementById(tabId);
    if (!targetCard) return;

    // Desativa abas anteriores
    cards.forEach(card => {
        card.classList.remove('active');
        card.style.opacity = '';
    });

    // Atualiza links de navegação ativos
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelectorAll('.nav-link[data-action="showTab"]').forEach(el => {
        if (window.GPActions && GPActions.firstArg(el) === tabId) el.classList.add('active');
    });

    // Ativa aba alvo com animação CSS suave
    targetCard.classList.add('active');

    // Scroll suave para o topo caso a página esteja rolada
    if (window.scrollY > 80) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Inicialização do Treinador Nativo se for a aba dele
    if (tabId === 'treinador') {
        if (typeof initTrainer === 'function') {
            initTrainer();
        } else if (typeof renderChordList === 'function') {
            renderChordList();
            if (typeof currentChord !== 'undefined' && currentChord) {
                if (typeof renderChordSVG === 'function') renderChordSVG(currentChord);
                if (typeof renderStringsTable === 'function') renderStringsTable(currentChord);
            }
            if (typeof drawRestingVisualizer === 'function') {
                drawRestingVisualizer();
            }
        }
    }

    // Inicialização do Professor Virtual quando a aba for selecionada
    if (tabId === 'guitar-teacher' && window.guitarTeacher) {
        window.guitarTeacher.renderRiffSteps();
        if (window.guitarTeacher.onShow) window.guitarTeacher.onShow();
    }
    if (tabId === 'jornada' && typeof window.journeyOnShow === 'function') {
        window.journeyOnShow();
    }
    // Laboratório de Acordes reassume a escuta se o microfone estiver ligado
    if (tabId === 'treinador' && typeof window.labActivateListener === 'function') {
        window.labActivateListener();
    }

    // Atualiza hash da URL sem causar reload
    if (window.history && window.history.replaceState) {
        window.history.replaceState(null, null, '#' + tabId);
    }
}

function selectRiffTab(index, btn) {
    document.querySelectorAll('.riff-pill').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');
    if (window.guitarTeacher) {
        window.guitarTeacher.selectPracticeRiff(index);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const raw = window.location.hash.replace('#', '');
    const hash = TAB_ALIAS[raw] || raw;
    if (hash && document.getElementById(hash)) {
        showTab(hash);
    }
    if (window.guitarTeacher) {
        window.guitarTeacher.renderRiffSteps();
    }
});

function showCrono(dia) {
    document.querySelectorAll('.crono-view').forEach(view => view.style.display = 'none');
    document.querySelectorAll('.crono-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.style.background = '';
        btn.style.color = '';
    });
    document.getElementById('crono-' + dia).style.display = 'block';
    document.getElementById('btn-crono-' + dia).classList.add('active');
}

// ========================================================
// Exercícios Técnicos: Filtros por Categoria e Busca
// ========================================================
let currentExFilter = 'all';

function filterExercicios(cat, btn) {
    currentExFilter = cat;
    document.querySelectorAll('#exercicios .riff-filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    applyExFilters();
}

function searchExercicios() {
    applyExFilters();
}

function applyExFilters() {
    const searchInput = document.getElementById('ex-search-input');
    const searchVal = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const cards = document.querySelectorAll('#exercicios .ex-card');

    cards.forEach(card => {
        const category = card.getAttribute('data-category') || '';
        const title = (card.querySelector('.tab-title') ? card.querySelector('.tab-title').innerText : '').toLowerCase();
        const content = card.innerText.toLowerCase();

        const matchesCat = (currentExFilter === 'all') || (category === currentExFilter);
        const matchesSearch = !searchVal || title.includes(searchVal) || content.includes(searchVal);

        if (matchesCat && matchesSearch) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Metrônomo com Web Audio API
let metroAudioCtx = null;
let metroBpm = 100;
let isMetroPlaying = false;
let metroInterval = null;
let metroBeatCount = 0;
let tapTimes = [];

// Contexto de áudio único do site (js/audio-core.js)
function initAudioContext() {
    metroAudioCtx = window.GPCore ? window.GPCore.context() : metroAudioCtx;
    return metroAudioCtx;
}

function playClick(accent = false) {
    const ctx = initAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1200 : 800, ctx.currentTime);

    gain.gain.setValueAtTime(1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.05);
    // avisa a escuta: uma corda tocada junto com o clique continua valendo
    if (window.GPCore) window.GPCore.noteClick(ctx.currentTime);

    // Efeito visual no indicador de pulso
    const pulseDot = document.getElementById('metro-pulse');
    if (pulseDot) {
        pulseDot.classList.remove('active-beat', 'accent-beat');
        void pulseDot.offsetWidth;
        pulseDot.classList.add(accent ? 'accent-beat' : 'active-beat');
        setTimeout(() => {
            pulseDot.classList.remove('active-beat', 'accent-beat');
        }, 100);
    }
}

function toggleMetronome() {
    if (isMetroPlaying) {
        stopMetronome();
    } else {
        startMetronome();
    }
}

function startMetronome() {
    initAudioContext();
    isMetroPlaying = true;
    metroBeatCount = 0;

    const toggleBtn = document.getElementById('metro-btn-toggle');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fa-solid fa-stop"></i> Parar';
        toggleBtn.classList.add('playing');
    }

    const intervalMs = (60 / metroBpm) * 1000;
    playClick(true);
    metroBeatCount = 1;

    metroInterval = setInterval(() => {
        const isAccent = (metroBeatCount % 4 === 0);
        playClick(isAccent);
        metroBeatCount++;
    }, intervalMs);
}

function stopMetronome() {
    isMetroPlaying = false;
    if (metroInterval) {
        clearInterval(metroInterval);
        metroInterval = null;
    }
    const toggleBtn = document.getElementById('metro-btn-toggle');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fa-solid fa-play"></i> Iniciar';
        toggleBtn.classList.remove('playing');
    }
}

function updateMetroBpm(newBpm) {
    metroBpm = Math.max(40, Math.min(240, parseInt(newBpm) || 100));
    const valDisplay = document.getElementById('metro-bpm-val');
    const slider = document.getElementById('metro-slider');
    if (valDisplay) valDisplay.textContent = metroBpm;
    if (slider) slider.value = metroBpm;

    if (isMetroPlaying) {
        clearInterval(metroInterval);
        const intervalMs = (60 / metroBpm) * 1000;
        metroInterval = setInterval(() => {
            const isAccent = (metroBeatCount % 4 === 0);
            playClick(isAccent);
            metroBeatCount++;
        }, intervalMs);
    }
}

function tapTempo() {
    const now = Date.now();
    tapTimes.push(now);

    if (tapTimes.length > 4) {
        tapTimes.shift();
    }

    if (tapTimes.length >= 2) {
        const intervals = [];
        for (let i = 1; i < tapTimes.length; i++) {
            intervals.push(tapTimes[i] - tapTimes[i - 1]);
        }
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const calculatedBpm = Math.round(60000 / avgInterval);
        if (calculatedBpm >= 40 && calculatedBpm <= 240) {
            updateMetroBpm(calculatedBpm);
        }
    }
}



// ==========================================================================
// Exportações Globais Seguras para Handlers Inline do HTML
// ==========================================================================
// API usada por outros módulos (Cronograma, Professor, Jornada, Laboratório)
window.showTab = showTab;
window.selectRiffTab = selectRiffTab;
window.GPMetronome = {
    isPlaying: () => isMetroPlaying,
    start: startMetronome,
    stop: stopMetronome,
    setBpm: updateMetroBpm,
    context: () => metroAudioCtx
};
// Ações chamadas pelos botões (data-action, js/actions.js)
window.GPActions.register({ showCrono, filterExercicios, searchExercicios, updateMetroBpm, toggleMetronome, tapTempo, selectRiffTab });

})();
