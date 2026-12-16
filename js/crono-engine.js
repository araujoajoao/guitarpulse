/**
 * GuitarPulse - CronoEngine (Sistema Interativo de Progresso e Gamificação)
 * Gerenciamento de Checklist, Desafio de 1 Minuto (JustinGuitar), Modos Express/Completo
 * e Deep Linking para Treinador, Guitar Teacher e Metrônomo.
 */

(function () {
    // Ações chamadas pelos botões (data-action, js/actions.js) — registradas no fim do módulo
    const ACTIONS = {};

    const STORAGE_KEY_PROGRESS = 'guitarpulse_crono_progress_v1';
    const STORAGE_KEY_MODE = 'guitarpulse_crono_mode_v1';
    const STORAGE_KEY_RECORDS = 'guitarpulse_crono_records_v1';
    const STORAGE_KEY_EX = 'guitarpulse_ex_progress_v1';
    const TOTAL_EXERCICIOS = 7;
    let exProgress = {};
    const STORAGE_KEY_RIFFS = 'guitarpulse_riffs_mastery_v1';
    const TOTAL_RIFFS = 42;
    let riffsMastery = {};

    // Definição de etapas por dia (5 etapas por dia)
    const DAY_STEPS = {
        '1': ['d1_along', 'd1_teoria', 'd1_acorde', 'd1_ex1', 'd1_rep'],
        '2': ['d2_along', 'd2_teoria', 'd2_acorde', 'd2_ex2', 'd2_rep'],
        '3': ['d3_along', 'd3_teoria', 'd3_acorde', 'd3_ex3', 'd3_rep'],
        '4': ['d4_along', 'd4_teoria', 'd4_acorde', 'd4_ex4', 'd4_rep'],
        '5': ['d5_along', 'd5_teoria', 'd5_acorde', 'd5_ex5', 'd5_rep']
    };

    // Estado da Aplicação
    let progress = {};
    let currentMode = 'full'; // 'full' (40-50 min) ou 'express' (15-20 min)
    let records = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };

    // Estado do Desafio de 1 Minuto
    const challengeState = {
        activeDay: null,
        timer: 60,
        count: 0,
        intervalId: null,
        isRunning: false
    };

    // Inicialização ao carregar o DOM (seguro contra readyState)
    function initAll() {
        loadState();
        renderAllProgress();
        applyMode(currentMode);
        initChallengeKeyListeners();

        // Inicializa Exercicios e Riffs
        loadExState();
        for (let i = 1; i <= TOTAL_EXERCICIOS; i++) {
            updateExVisual('ex-' + i, !!exProgress['ex-' + i]);
        }
        updateExHUD();

        loadRiffsState();
        for (let i = 1; i <= TOTAL_RIFFS; i++) {
            updateRiffVisual('riff-' + i, !!riffsMastery['riff-' + i]);
        }
        updateRiffsHUD();
    }

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }

    // Carrega dados do LocalStorage
    function loadState() {
        try {
            const savedProg = localStorage.getItem(STORAGE_KEY_PROGRESS);
            if (savedProg) progress = JSON.parse(savedProg);

            const savedMode = localStorage.getItem(STORAGE_KEY_MODE);
            if (savedMode === 'express' || savedMode === 'full') currentMode = savedMode;

            const savedRecs = localStorage.getItem(STORAGE_KEY_RECORDS);
            if (savedRecs) records = Object.assign(records, JSON.parse(savedRecs));
        } catch (e) {
            console.warn('Erro ao carregar progresso do cronograma do localStorage:', e);
        }
    }

    // Salva progresso no LocalStorage
    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progress));
            localStorage.setItem(STORAGE_KEY_MODE, currentMode);
            localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
        } catch (e) {
            console.warn('Erro ao salvar progresso no localStorage:', e);
        }
    }

    // Alterna o status de uma etapa do cronograma
    ACTIONS.toggleCronoStep = function (stepId, dayNum) {
        const isCurrentlyDone = !!progress[stepId];
        progress[stepId] = !isCurrentlyDone;
        saveState();

        updateStepVisual(stepId, progress[stepId]);
        updateDayProgress(dayNum);
        updateGlobalProgress();

        if (progress[stepId]) {
            showCronoToast('Etapa concluída! Progresso salvo.', 'success');
        }
    };

    // Atualiza o visual do card da etapa
    function updateStepVisual(stepId, isDone) {
        const card = document.getElementById('card-' + stepId);
        const btn = document.getElementById('btn-check-' + stepId);

        if (card) {
            if (isDone) {
                card.classList.add('is-completed');
            } else {
                card.classList.remove('is-completed');
            }
        }

        if (btn) {
            if (isDone) {
                btn.classList.add('checked');
                btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Concluído!';
            } else {
                btn.classList.remove('checked');
                btn.innerHTML = '<i class="fa-regular fa-circle-check"></i> Concluir Etapa';
            }
        }
    }

    // Atualiza a barra e estatística de um dia específico
    function updateDayProgress(dayNum) {
        const steps = DAY_STEPS[dayNum] || [];
        const total = steps.length;
        if (total === 0) return;

        let completed = 0;
        steps.forEach(s => {
            if (progress[s]) completed++;
        });

        const percent = Math.round((completed / total) * 100);

        // Barra local do dia
        const fill = document.getElementById(`day-${dayNum}-prog-fill`);
        const text = document.getElementById(`day-${dayNum}-prog-text`);
        if (fill) fill.style.width = `${percent}%`;
        if (text) text.innerHTML = `<strong>${completed}</strong> de ${total} etapas (${percent}%)`;

        // Badge no botão de navegação do dia
        const navBtn = document.getElementById(`btn-crono-${dayNum}`);
        const badge = document.getElementById(`badge-crono-${dayNum}`);
        if (badge) {
            badge.textContent = `${completed}/${total}`;
        }
        if (navBtn) {
            if (completed === total) {
                navBtn.classList.add('day-completed');
                if (badge) badge.innerHTML = '<i class="fa-solid fa-check"></i>';
            } else {
                navBtn.classList.remove('day-completed');
            }
        }

        // Banner de celebração
        const banner = document.getElementById(`banner-completed-day-${dayNum}`);
        if (banner) {
            if (completed === total) {
                banner.classList.add('show');
            } else {
                banner.classList.remove('show');
            }
        }
    }

    // Atualiza o HUD de progresso global do curso
    function updateGlobalProgress() {
        let totalSteps = 0;
        let totalDone = 0;
        let daysCompleted = 0;

        Object.keys(DAY_STEPS).forEach(d => {
            const steps = DAY_STEPS[d];
            totalSteps += steps.length;
            let dDone = 0;
            steps.forEach(s => {
                if (progress[s]) {
                    totalDone++;
                    dDone++;
                }
            });
            if (dDone === steps.length) daysCompleted++;
        });

        const percent = totalSteps > 0 ? Math.round((totalDone / totalSteps) * 100) : 0;

        const globalFill = document.getElementById('crono-global-bar');
        const globalText = document.getElementById('crono-global-text');
        const globalDays = document.getElementById('crono-global-days');

        if (globalFill) globalFill.style.width = `${percent}%`;
        if (globalText) globalText.innerHTML = `<strong>${percent}%</strong> concluído (${totalDone}/${totalSteps} etapas)`;
        if (globalDays) globalDays.innerHTML = `<strong>${daysCompleted}</strong> de 5 dias concluídos`;
    }

    // Renderiza todo o progresso na inicialização
    function renderAllProgress() {
        Object.keys(DAY_STEPS).forEach(dayNum => {
            DAY_STEPS[dayNum].forEach(stepId => {
                updateStepVisual(stepId, !!progress[stepId]);
            });
            updateDayProgress(dayNum);

            // Renderiza recorde salvo do desafio de 1 minuto
            const recEl = document.getElementById(`record-day-${dayNum}`);
            if (recEl && records[dayNum]) {
                recEl.textContent = `${records[dayNum]} trocas/min`;
            }
        });

        updateGlobalProgress();
    }

    // Alternador de Modo de Prática (Express vs Completo)
    ACTIONS.setCronoMode = function (mode) {
        if (mode !== 'express' && mode !== 'full') return;
        currentMode = mode;
        saveState();
        applyMode(mode);
        showCronoToast(`Modo alterado para: ${mode === 'express' ? '⚡ Rotina Express (15-20 min)' : '🎯 Rotina Completa (40-50 min)'}`, 'info');
    };

    function applyMode(mode) {
        document.querySelectorAll('.crono-mode-btn').forEach(btn => {
            if (btn.getAttribute('data-mode') === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Atualiza badges de duração nos cards
        document.querySelectorAll('.crono-duration-badge').forEach(badge => {
            const expressDur = badge.getAttribute('data-express');
            const fullDur = badge.getAttribute('data-full');
            if (mode === 'express' && expressDur) {
                badge.innerHTML = `<i class="fa-solid fa-bolt" style="color: #eab308;"></i> <strong>${expressDur}</strong> (Express)`;
            } else if (fullDur) {
                badge.innerHTML = `<i class="fa-solid fa-clock"></i> <strong>${fullDur}</strong> (Completo)`;
            }
        });
    }

    // ==========================================================================
    // Widget: Desafio de 1 Minuto (One-Minute Chord Changes - JustinGuitar Method)
    // ==========================================================================

    ACTIONS.startOneMinChallenge = function (dayNum) {
        if (challengeState.isRunning) return;

        challengeState.activeDay = dayNum;
        challengeState.timer = 60;
        challengeState.count = 0;
        challengeState.isRunning = true;

        updateChallengeUI(dayNum);

        const tapBtn = document.getElementById(`btn-tap-day-${dayNum}`);
        const startBtn = document.getElementById(`btn-start-challenge-${dayNum}`);
        if (tapBtn) tapBtn.disabled = false;
        if (startBtn) {
            startBtn.disabled = true;
            startBtn.innerHTML = '<i class="fa-solid fa-hourglass-half"></i> Em Andamento...';
        }

        challengeState.intervalId = setInterval(() => {
            challengeState.timer--;
            updateChallengeUI(dayNum);

            if (challengeState.timer <= 0) {
                finishChallenge(dayNum);
            }
        }, 1000);
    };

    ACTIONS.countOneMinChange = function (dayNum) {
        if (!challengeState.isRunning || challengeState.activeDay !== dayNum) return;

        challengeState.count++;
        const countEl = document.getElementById(`count-day-${dayNum}`);
        if (countEl) {
            countEl.textContent = challengeState.count;
            countEl.style.transform = 'scale(1.25)';
            countEl.style.color = '#10b981';
            setTimeout(() => {
                countEl.style.transform = 'scale(1)';
                countEl.style.color = '#38bdf8';
            }, 120);
        }
    };

    ACTIONS.resetOneMinChallenge = function (dayNum) {
        if (challengeState.intervalId) {
            clearInterval(challengeState.intervalId);
            challengeState.intervalId = null;
        }
        challengeState.isRunning = false;
        challengeState.timer = 60;
        challengeState.count = 0;
        challengeState.activeDay = null;

        updateChallengeUI(dayNum);

        const tapBtn = document.getElementById(`btn-tap-day-${dayNum}`);
        const startBtn = document.getElementById(`btn-start-challenge-${dayNum}`);
        if (tapBtn) tapBtn.disabled = true;
        if (startBtn) {
            startBtn.disabled = false;
            startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Iniciar 60s';
        }
    };

    function finishChallenge(dayNum) {
        if (challengeState.intervalId) {
            clearInterval(challengeState.intervalId);
            challengeState.intervalId = null;
        }
        challengeState.isRunning = false;

        const finalScore = challengeState.count;
        const currentRec = records[dayNum] || 0;
        let isNewRecord = false;

        if (finalScore > currentRec) {
            records[dayNum] = finalScore;
            isNewRecord = true;
            saveState();

            const recEl = document.getElementById(`record-day-${dayNum}`);
            if (recEl) recEl.textContent = `${finalScore} trocas/min (NOVO RECORDE!)`;
        }

        const tapBtn = document.getElementById(`btn-tap-day-${dayNum}`);
        const startBtn = document.getElementById(`btn-start-challenge-${dayNum}`);
        if (tapBtn) tapBtn.disabled = true;
        if (startBtn) {
            startBtn.disabled = false;
            startBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Tentar Novamente';
        }

        // Feedback sonoro/visual
        if (isNewRecord) {
            showCronoToast(`🏆 Novo Recorde Pessoal! ${finalScore} trocas limpas em 60 segundos!`, 'gold');
        } else {
            showCronoToast(`Tempo esgotado! Você fez ${finalScore} trocas de acordes. Meta sugerida: 25+ trocas.`, 'info');
        }
    }

    function updateChallengeUI(dayNum) {
        const timerEl = document.getElementById(`timer-day-${dayNum}`);
        const countEl = document.getElementById(`count-day-${dayNum}`);

        if (timerEl) {
            const sec = challengeState.timer;
            timerEl.textContent = sec < 10 ? `0${sec}s` : `${sec}s`;
            if (sec <= 10 && sec > 0) {
                timerEl.classList.add('warning');
            } else {
                timerEl.classList.remove('warning');
            }
        }

        if (countEl) {
            countEl.textContent = challengeState.count;
        }
    }

    // Atalho de Teclado: Barra de Espaço conta troca de acorde durante o desafio
    function initChallengeKeyListeners() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && challengeState.isRunning && challengeState.activeDay) {
                // Previne scroll da página
                e.preventDefault();
                ACTIONS.countOneMinChange(challengeState.activeDay);
            }
        });
    }

    // ==========================================================================
    // Deep Linking: Conexão Direta com Treinador, Guitar Teacher e Metrônomo
    // ==========================================================================

    ACTIONS.openChordInTrainer = function (chordName) {
        if (typeof showTab === 'function') {
            showTab('treinador');
        }

        setTimeout(() => {
            if (typeof CHORDS !== 'undefined' && typeof selectChord === 'function') {
                const target = chordName.toLowerCase().trim();
                const found = CHORDS.find(c =>
                    c.name.toLowerCase() === target ||
                    c.id.toLowerCase() === target ||
                    c.name.toLowerCase().startsWith(target)
                );
                if (found) {
                    if (typeof filterCategory === 'function') {
                        filterCategory('all');
                    }
                    selectChord(found.id);
                    if (typeof renderChordList === 'function') renderChordList();
                    showCronoToast(`Acorde ${found.name} carregado no Treinador!`, 'success');
                }
            }
        }, 120);
    };

    ACTIONS.openRiffInTeacher = function (riffIndex) {
        if (typeof showTab === 'function') {
            showTab('guitar-teacher');
        }

        setTimeout(() => {
            const pills = document.querySelectorAll('.riff-pill');
            if (pills && pills[riffIndex]) {
                if (typeof selectRiffTab === 'function') {
                    selectRiffTab(riffIndex, pills[riffIndex]);
                }
            }
            showCronoToast('Riff carregado no Professor Virtual!', 'success');
        }, 120);
    };

    ACTIONS.startMetronomeAt = function (bpm) {
        const M = window.GPMetronome;
        if (M) {
            M.setBpm(bpm);
            const slider = document.getElementById('metro-slider');
            const display = document.getElementById('metro-bpm-val');
            if (slider) slider.value = bpm;
            if (display) display.textContent = bpm;
        }

        if (M && !M.isPlaying()) M.start();

        showCronoToast(`⏱️ Metrônomo ativado em ${bpm} BPM!`, 'info');
    };

    // Reset geral do progresso com confirmação
    ACTIONS.resetAllCronoProgress = function () {
        if (confirm('Tem certeza que deseja resetar todo o progresso do cronograma?')) {
            progress = {};
            saveState();
            renderAllProgress();
            showCronoToast('Progresso do cronograma resetado com sucesso.', 'info');
        }
    };

    // Toast de notificação interno do Cronograma
    function showCronoToast(msg, type = 'info') {
        let toast = document.getElementById('crono-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'crono-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 24px;
                right: 24px;
                padding: 12px 20px;
                border-radius: 10px;
                background: rgba(15, 23, 42, 0.95);
                backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.15);
                color: #fff;
                font-size: 13px;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.5);
                z-index: 10000;
                transition: opacity 0.3s ease, transform 0.3s ease;
                opacity: 0;
                transform: translateY(12px);
                pointer-events: none;
            `;
            document.body.appendChild(toast);
        }

        let icon = '<i class="fa-solid fa-circle-info" style="color: #38bdf8;"></i>';
        if (type === 'success') {
            icon = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i>';
            toast.style.borderColor = 'rgba(16, 185, 129, 0.5)';
        } else if (type === 'gold') {
            icon = '<i class="fa-solid fa-trophy" style="color: #fbbf24;"></i>';
            toast.style.borderColor = 'rgba(251, 191, 36, 0.5)';
        } else {
            toast.style.borderColor = 'rgba(56, 189, 248, 0.4)';
        }

        toast.innerHTML = `${icon} <span>${msg}</span>`;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';

        if (window.cronoToastTimeout) clearTimeout(window.cronoToastTimeout);
        window.cronoToastTimeout = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(12px)';
        }, 3200);
    }

    // ==========================================================================
    // Módulo: Treino Técnico Diário (Exercícios)
    // ==========================================================================


    function loadExState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_EX);
            if (saved) exProgress = JSON.parse(saved);
        } catch (e) {
            console.warn("Erro ao carregar exProgress:", e);
        }
    }

    function saveExState() {
        try {
            localStorage.setItem(STORAGE_KEY_EX, JSON.stringify(exProgress));
        } catch (e) {
            console.warn("Erro ao salvar exProgress:", e);
        }
    }

    ACTIONS.toggleExCheck = function (exId) {
        exProgress[exId] = !exProgress[exId];
        saveExState();
        updateExVisual(exId, exProgress[exId]);
        updateExHUD();

        if (exProgress[exId]) {
            showCronoToast("Exercício marcado como praticado hoje!", "success");
        }
    };

    function updateExVisual(exId, isDone) {
        const card = document.getElementById("card-" + exId);
        const btn = document.getElementById("btn-check-" + exId);
        if (card) {
            if (isDone) card.classList.add("is-completed");
            else card.classList.remove("is-completed");
        }
        if (btn) {
            if (isDone) {
                btn.classList.add("checked");
                btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Praticado Hoje!';
            } else {
                btn.classList.remove("checked");
                btn.innerHTML = '<i class="fa-regular fa-circle-check"></i> Praticar Hoje';
            }
        }
    }

    function updateExHUD() {
        let completed = 0;
        for (let i = 1; i <= TOTAL_EXERCICIOS; i++) {
            if (exProgress["ex-" + i]) completed++;
        }
        const pct = Math.round((completed / TOTAL_EXERCICIOS) * 100);
        const countEl = document.getElementById("ex-progress-count");
        const pctEl = document.getElementById("ex-progress-pct");
        const barEl = document.getElementById("ex-progress-bar");
        if (countEl) countEl.textContent = `${completed} de ${TOTAL_EXERCICIOS} concluídos`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
    }

    ACTIONS.resetExProgress = function () {
        if (confirm("Deseja resetar as marcações de exercícios praticados hoje?")) {
            exProgress = {};
            saveExState();
            for (let i = 1; i <= TOTAL_EXERCICIOS; i++) {
                updateExVisual("ex-" + i, false);
            }
            updateExHUD();
            showCronoToast("Marcações diárias de exercícios resetadas.", "info");
        }
    };

    // ==========================================================================
    // Módulo: Maestria de Riffs Icônicos
    // ==========================================================================


    function loadRiffsState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_RIFFS);
            if (saved) riffsMastery = JSON.parse(saved);
        } catch (e) {
            console.warn("Erro ao carregar riffsMastery:", e);
        }
    }

    function saveRiffsState() {
        try {
            localStorage.setItem(STORAGE_KEY_RIFFS, JSON.stringify(riffsMastery));
        } catch (e) {
            console.warn("Erro ao salvar riffsMastery:", e);
        }
    }

    ACTIONS.toggleRiffMastery = function (riffId) {
        riffsMastery[riffId] = !riffsMastery[riffId];
        saveRiffsState();
        updateRiffVisual(riffId, riffsMastery[riffId]);
        updateRiffsHUD();

        if (riffsMastery[riffId]) {
            showCronoToast("★ Riff dominado! Parabéns pela dedicação!", "gold");
        }
    };

    function updateRiffVisual(riffId, isDone) {
        const card = document.getElementById("card-" + riffId);
        const btn = document.getElementById("btn-master-" + riffId);
        if (card) {
            if (isDone) card.classList.add("is-mastered");
            else card.classList.remove("is-mastered");
        }
        if (btn) {
            if (isDone) {
                btn.classList.add("mastered");
                btn.innerHTML = '<i class="fa-solid fa-trophy"></i> <span>Dominado!</span>';
            } else {
                btn.classList.remove("mastered");
                btn.innerHTML = '<i class="fa-regular fa-circle-check"></i> <span>Marcar Dominado</span>';
            }
        }
    }

    function updateRiffsHUD() {
        let count = 0;
        for (let i = 1; i <= TOTAL_RIFFS; i++) {
            if (riffsMastery["riff-" + i]) count++;
        }
        const pct = Math.round((count / TOTAL_RIFFS) * 100);
        const countEl = document.getElementById("riffs-mastery-count");
        const pctEl = document.getElementById("riffs-mastery-pct");
        const barEl = document.getElementById("riffs-mastery-bar");
        if (countEl) countEl.textContent = `${count} de ${TOTAL_RIFFS} dominados`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
    }

    ACTIONS.resetRiffsMastery = function () {
        if (confirm("Tem certeza que deseja resetar todas as marcações de maestria de riffs?")) {
            riffsMastery = {};
            saveRiffsState();
            for (let i = 1; i <= TOTAL_RIFFS; i++) {
                updateRiffVisual("riff-" + i, false);
            }
            updateRiffsHUD();
            showCronoToast("Marcações de riffs resetadas.", "info");
        }
    };

    window.GPActions.register(ACTIONS);

})();
