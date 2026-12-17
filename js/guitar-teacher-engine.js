/**
 * GuitarPulse - Professor de Guitarra Virtual (Engine Híbrido)
 * Integração Web MIDI API + escuta por microfone (StringListener, js/string-listener.js)
 */

class GuitarTeacherEngine {
    constructor() {
        this.selectedInput = null;
        this.activeMidiNotes = new Set();
        this.isListeningMidi = false;
        
        // Estado do Microfone (Fallback)
        this.audioCtx = null;
        this.analyser = null;
        this.micStream = null;
        this.isListeningMic = false;
        this.micRafId = null;
        
        // Treino Interativo
        this.activeRiffIndex = 0;
        this.currentNoteIndex = 0;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.hits = 0;      // notas certas e erradas da execução atual (precisão ao concluir)
        this.mistakes = 0;
        this.lastNoteTime = 0;
        
        // Riffs do treino nota a nota: data/teacher-riffs.js (notas) + data/songs.js (título, artista, tom, nível)
        this.practiceRiffs = GuitarTeacherEngine.loadRiffs();

        // Mapeamento de notas MIDI para nomes
        this.noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    }

    static loadRiffs() {
        const D = window.GP_DATA || {};
        const base = D.songs || [];
        return (D.teacherRiffs || []).map(t => {
            const r = base.find(x => x.id === t.riff) || {};
            const difficulty = r.level === 'normal' ? 'medium' : r.level;
            return { id: t.id, song: r.id, title: r.title, artist: r.artist, key: r.key, difficulty, bpm: t.bpm, notes: t.notes };
        });
    }

    /**
     * Inicializa o MIDI pelo acesso único do site (js/audio-core.js).
     * As notas chegam pelo evento `gp:midi` (também usado pelo Laboratório e pela Jornada).
     */
    async initWebMIDI() {
        const statusEl = document.getElementById('midi-status-badge');
        const M = window.GPCore && window.GPCore.midi;

        if (!M || !M.supported()) {
            if (statusEl) {
                statusEl.innerHTML = '<span class="status-dot red"></span> Web MIDI não suportado neste navegador (use Chrome/Edge/Opera)';
                statusEl.className = 'status-badge error';
            }
            this.showFeedback('Web MIDI não suportado no seu navegador. Ativando modo Microfone como alternativa!', 'warning');
            return false;
        }

        if (statusEl) {
            statusEl.innerHTML = '<span class="status-dot yellow"></span> Solicitando permissão MIDI...';
            statusEl.className = 'status-badge pending';
        }

        if (!(await M.connect())) {
            if (statusEl) {
                statusEl.innerHTML = '<span class="status-dot red"></span> Permissão MIDI Recusada';
                statusEl.className = 'status-badge error';
            }
            this.showFeedback('Acesso ao MIDI foi negado ou não encontrado. Você pode usar a detecção por Microfone!', 'warning');
            return false;
        }

        this.isListeningMidi = true;
        this.bindMidi();
        this.updateMidiDevicesList();

        if (statusEl) {
            statusEl.innerHTML = '<span class="status-dot green"></span> MIDI Conectado & Pronto';
            statusEl.className = 'status-badge connected';
        }
        this.showFeedback('🎸 Sistema MIDI ativado! Toque qualquer nota na sua guitarra ou teclado.', 'success');
        return true;
    }

    /**
     * Assina (uma vez) as notas MIDI e as mudanças de dispositivos do acesso único.
     */
    bindMidi() {
        if (this._midiBound) return;
        this._midiBound = true;
        window.GPCore.midi.onStateChange(() => this.updateMidiDevicesList());
        window.addEventListener('gp:midi', e => {
            if (!this.isListeningMidi) return;
            const { note, on, velocity } = e.detail;
            if (on) {
                this.activeMidiNotes.add(note);
                const noteInfo = this.midiToNoteInfo(note);
                noteInfo.velocity = velocity;
                this.onNoteTriggered(noteInfo, 'midi');
            } else {
                this.activeMidiNotes.delete(note);
                this.onNoteReleased(note);
            }
        });
    }

    /**
     * Atualiza a lista de dispositivos MIDI disponíveis
     */
    updateMidiDevicesList() {
        const selectEl = document.getElementById('midi-device-select');
        const M = window.GPCore && window.GPCore.midi;
        if (!selectEl || !M || !M.isConnected()) return;

        selectEl.innerHTML = '<option value="">-- Selecione sua Guitarra / Interface MIDI --</option>';
        const inputs = M.inputs();

        if (inputs.length === 0) {
            selectEl.innerHTML = '<option value="">Nenhum dispositivo MIDI detectado (conecte via USB)</option>';
            return;
        }

        inputs.forEach((input, index) => {
            const opt = document.createElement('option');
            opt.value = input.id;
            opt.textContent = `${input.name || 'Dispositivo MIDI ' + (index + 1)} (${input.manufacturer || 'Genérico'})`;
            selectEl.appendChild(opt);
        });

        // Seleciona automaticamente o primeiro dispositivo se nenhum estiver selecionado
        if (!this.selectedInput && inputs.length > 0) {
            this.selectMidiInput(inputs[0].id);
            selectEl.value = inputs[0].id;
        }
    }

    /**
     * Restringe a escuta MIDI ao dispositivo escolhido
     */
    selectMidiInput(inputId) {
        const M = window.GPCore && window.GPCore.midi;
        if (!M || !M.isConnected()) return;
        const input = M.inputs().find(i => i.id === inputId);
        if (input) {
            this.selectedInput = input;
            M.select(input.id);
            this.showFeedback(`Conectado a: <strong>${input.name}</strong>`, 'success');
        }
    }

    /**
     * Converte número MIDI para informações musicais completas
     */
    midiToNoteInfo(midi) {
        const noteIndex = midi % 12;
        const octave = Math.floor(midi / 12) - 1;
        const name = this.noteNames[noteIndex];
        const fullName = `${name}${octave}`;
        const frequency = 440 * Math.pow(2, (midi - 69) / 12);

        return {
            midi,
            name,
            octave,
            fullName,
            frequency: Math.round(frequency * 10) / 10
        };
    }

    /**
     * Evento acionado quando uma nota é tocada (via MIDI ou Microfone)
     */
    onNoteTriggered(noteInfo, source = 'midi') {
        // Atualiza display do HUD
        this.updateHUDDisplay(noteInfo, source);

        this.checkRiffTargetNote(noteInfo);
    }

    /**
     * Evento de liberação de nota
     */
    onNoteReleased(midi) {
        const noteBadge = document.getElementById('hud-active-note');
        if (noteBadge && this.activeMidiNotes.size === 0) {
            noteBadge.classList.remove('active');
        }
    }

    /**
     * Atualiza o HUD visual do Professor de Guitarra
     */
    updateHUDDisplay(noteInfo, source) {
        const noteEl = document.getElementById('hud-note-name');
        const octaveEl = document.getElementById('hud-note-octave');
        const midiNumEl = document.getElementById('hud-note-midi');
        const freqEl = document.getElementById('hud-note-freq');
        const velEl = document.getElementById('hud-velocity-fill');
        const velTextEl = document.getElementById('hud-velocity-text');
        const hudBadge = document.getElementById('hud-active-note');

        if (noteEl) noteEl.textContent = noteInfo.name;
        if (octaveEl) octaveEl.textContent = noteInfo.octave;
        if (midiNumEl) midiNumEl.textContent = `MIDI: ${noteInfo.midi}`;
        if (freqEl) freqEl.textContent = `${noteInfo.frequency} Hz`;
        if (hudBadge) {
            hudBadge.classList.add('active');
            hudBadge.style.animation = 'none';
            void hudBadge.offsetWidth;
            hudBadge.style.animation = 'pulse-glow 0.4s ease';
        }

        if (velEl && noteInfo.velocity !== undefined) {
            const pct = Math.round((noteInfo.velocity / 127) * 100);
            velEl.style.width = `${pct}%`;
            if (velTextEl) velTextEl.textContent = `Dinâmica: ${noteInfo.velocity} / 127 (${pct}%)`;
        }
    }

    /**
     * Avalia a nota tocada pelo aluno em relação à nota alvo do Riff
     */
    checkRiffTargetNote(playedNote) {
        const currentRiff = this.practiceRiffs[this.activeRiffIndex];
        if (!currentRiff || !currentRiff.notes || currentRiff.notes.length === 0) return;

        const target = currentRiff.notes[this.currentNoteIndex];
        const now = performance.now();
        const feedbackBox = document.getElementById('teacher-feedback-card');

        // Nota correta (mesmo número MIDI ou mesmo pitch class em oitava compatível)
        const isPitchMatch = window.GPListener ? window.GPListener.matches(playedNote.midi, target.midi) : playedNote.midi === target.midi;

        if (isPitchMatch) {
            this.hits++;
            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            this.score += 100 + (this.combo * 10);

            const tuneTip = Math.abs(playedNote.cents || 0) > 25 ? ` <em>Corda desafinada (${playedNote.cents > 0 ? '+' : ''}${playedNote.cents}¢): ${playedNote.cents > 0 ? 'afrouxe' : 'aperte'} a tarraxa.</em>` : '';
            this.showTeacherSpeech(`🎯 <strong>Excelente!</strong> Você tocou <strong>${playedNote.fullName}</strong> (${target.text}).${tuneTip}`, 'success');
            this.highlightStepState(this.currentNoteIndex, 'success');

            // Avança para a próxima nota
            this.currentNoteIndex++;
            if (this.currentNoteIndex >= currentRiff.notes.length) {
                // Riff completado!
                this.onRiffCompleted(currentRiff);
            } else {
                this.renderRiffSteps();
            }
        } else {
            // Nota incorreta
            this.mistakes++;
            this.combo = 0;
            this.showTeacherSpeech(
                `❌ <strong>Atenção:</strong> Você tocou <strong>${playedNote.fullName}</strong>. A nota esperada é <strong>${target.note}</strong> (${target.text}). Tente novamente!`,
                'error'
            );
            this.highlightStepState(this.currentNoteIndex, 'error');
        }

        this.updateStatsUI();
    }

    /**
     * Ação ao completar um riff com sucesso
     */
    onRiffCompleted(riff) {
        const acc = Math.round(100 * this.hits / Math.max(1, this.hits + this.mistakes));
        this.showTeacherSpeech(
            `🎉 <strong>Sensacional!</strong> Você tocou todo o trecho de <em>${riff.title}</em>! Precisão: <strong>${acc}%</strong> · combo máximo: ${this.maxCombo}. Toque de novo para melhorar ou treine na pista.`,
            'gold'
        );
        if (window.GPTeacherUI) window.GPTeacherUI.completed(riff, { acc, maxCombo: this.maxCombo });
        this.hits = 0;
        this.mistakes = 0;
        this.maxCombo = 0;
        this.currentNoteIndex = 0;
        setTimeout(() => this.renderRiffSteps(), 1200);
    }

    /**
     * Renderiza o passo a passo interativo do Riff selecionado
     */
    renderRiffSteps() {
        const container = document.getElementById('riff-steps-track');
        if (!container) return;

        const currentRiff = this.practiceRiffs[this.activeRiffIndex];
        container.innerHTML = '';

        currentRiff.notes.forEach((item, idx) => {
            const stepEl = document.createElement('div');
            stepEl.className = 'riff-step-node';
            if (idx === this.currentNoteIndex) stepEl.classList.add('current');
            if (idx < this.currentNoteIndex) stepEl.classList.add('completed');

            stepEl.innerHTML = `
                <div class="step-num">${idx + 1}</div>
                <div class="step-note">${item.note}</div>
                <div class="step-tab">C${item.string} : c${item.fret}</div>
            `;
            container.appendChild(stepEl);
        });

        this.syncExpectation();

        // Rola suavemente o container para manter a nota atual visível
        const activeNode = container.children[this.currentNoteIndex];
        if (activeNode) {
            activeNode.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }

    /**
     * Destaca o estado do nó do riff
     */
    highlightStepState(index, state) {
        const container = document.getElementById('riff-steps-track');
        if (!container || !container.children[index]) return;
        const node = container.children[index];
        node.classList.remove('success', 'error');
        node.classList.add(state);
    }

    /**
     * Atualiza contadores de pontuação e combo na tela
     */
    updateStatsUI() {
        const scoreEl = document.getElementById('teacher-score-val');
        const comboEl = document.getElementById('teacher-combo-val');
        if (scoreEl) scoreEl.textContent = this.score;
        if (comboEl) comboEl.textContent = `${this.combo}x`;
    }

    /**
     * Mostra mensagem didática falada pelo Professor Virtual
     */
    showTeacherSpeech(msgHtml, type = 'info') {
        const msgEl = document.getElementById('teacher-speech-bubble');
        const avatarEl = document.getElementById('teacher-avatar-icon');
        if (!msgEl) return;

        msgEl.innerHTML = `<p style="margin: 0; line-height: 1.65;">${msgHtml}</p>`;
        msgEl.className = `teacher-speech ${type}`;

        if (avatarEl) {
            avatarEl.style.transform = 'scale(1.15)';
            setTimeout(() => avatarEl.style.transform = 'scale(1)', 300);
        }
    }

    /**
     * Troca o Riff ativo
     */
    selectPracticeRiff(index) {
        this.activeRiffIndex = index;
        this.currentNoteIndex = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.hits = 0;
        this.mistakes = 0;
        const currentRiff = this.practiceRiffs[index];

        const titleEl = document.getElementById('active-riff-title');
        const artistEl = document.getElementById('active-riff-artist');
        const bpmEl = document.getElementById('active-riff-bpm');

        if (titleEl) titleEl.textContent = currentRiff.title;
        if (artistEl) artistEl.textContent = currentRiff.artist;
        if (bpmEl) bpmEl.textContent = `${currentRiff.bpm} BPM`;

        this.renderRiffSteps();
        this.showTeacherSpeech(`Vamos praticar <strong>${currentRiff.title}</strong> (${currentRiff.artist})! Toque a primeira nota indicada no braço.`, 'info');
    }

    // Abre o riff atual na pista da Jornada (treino de agilidade com metrônomo)
    openInJourney() {
        const riff = this.practiceRiffs[this.activeRiffIndex];
        if (riff && typeof window.journeyOpenLibrary === 'function') window.journeyOpenLibrary('teacher-' + riff.id);
    }

    reiniciarTreino() {
        this.currentNoteIndex = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.hits = 0;
        this.mistakes = 0;
        this.renderRiffSteps();
        this.showTeacherSpeech('Treino reiniciado! Mãos nas cordas e vamos lá.', 'info');
    }

    // ========================================================
    // Detecção por Microfone — mesmo motor da Jornada (js/string-listener.js):
    // só o som das cordas é avaliado; voz, palmas e ruído são ignorados.
    // ========================================================
    async toggleMicrophone() {
        if (this.isListeningMic) {
            this.stopMicrophone();
            return;
        }
        const GL = window.GPListener;
        if (!GL) {
            this.showFeedback('Módulo de escuta indisponível. Recarregue a página.', 'error');
            return;
        }
        this.bindListener();
        const ok = await GL.start('teacher');
        if (!ok) {
            this.showFeedback('Não foi possível acessar o microfone. Verifique as permissões do navegador.', 'error');
            return;
        }
        this.isListeningMic = true;
        this.updateMicUI(true);
        this.syncExpectation();
        this.showFeedback('🎙️ Microfone ativado! O Professor ouve somente as cordas: voz, palmas e ruídos são ignorados.', 'success');
    }

    stopMicrophone() {
        const GL = window.GPListener;
        if (GL) GL.stop('teacher');
        if (window.GPAudio && window.GPAudio.isListening()) window.GPAudio.stop();
        this.isListeningMic = false;
        this.updateMicUI(false);
        this.showFeedback('Microfone desativado.', 'info');
    }

    // Reassume a escuta ao voltar para a aba do Professor (outro módulo pode ter usado o microfone)
    async onShow() {
        if (!this.isListeningMic || !window.GPListener) return;
        const ok = await window.GPListener.start('teacher');
        if (!ok) { this.isListeningMic = false; this.updateMicUI(false); return; }
        this.syncExpectation();
    }

    syncExpectation() {
        const GL = window.GPListener;
        if (!GL || !this.isListeningMic || GL.getOwner() !== 'teacher') return;
        const riff = this.practiceRiffs[this.activeRiffIndex];
        const target = riff && riff.notes[this.currentNoteIndex];
        if (target) GL.expectNote(target.midi); else GL.clearExpectation();
    }

    bindListener() {
        const GL = window.GPListener;
        if (!GL || this._listenerBound) return;
        this._listenerBound = true;
        GL.on('note', d => {
            if (!this.isListeningMic || d.owner !== 'teacher') return;
            const info = this.midiToNoteInfo(d.midi);
            info.frequency = Math.round(d.freq * 10) / 10;
            info.cents = Math.round(d.cents || 0);
            this.onNoteTriggered(info, 'mic');
        });
        GL.on('level', d => {
            if (!this.isListeningMic || d.owner !== 'teacher') return;
            const pct = Math.min(100, Math.round(d.rms * 900));
            const velEl = document.getElementById('hud-velocity-fill');
            if (velEl) velEl.style.width = `${pct}%`;
        });
        GL.on('reject', d => {
            if (!this.isListeningMic || d.owner !== 'teacher') return;
            const t = document.getElementById('hud-velocity-text');
            if (t) t.textContent = `Ignorado: ${d.reason}`;
        });
    }

    updateMicUI(active) {
        const btn = document.getElementById('btn-toggle-teacher-mic');
        if (!btn) return;
        if (active) {
            btn.className = 'teacher-btn teacher-btn-danger active';
            btn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i> Desativar Microfone';
            btn.style.background = '';
        } else {
            btn.className = 'teacher-btn teacher-btn-secondary';
            btn.innerHTML = '<i class="fa-solid fa-microphone-lines"></i> Ativar Microfone (Violão/Guitarra)';
            btn.style.background = '';
        }
    }

    showFeedback(msg, type = 'info') {
        const alertBox = document.getElementById('teacher-alert-msg');
        if (!alertBox) return;
        alertBox.innerHTML = msg;
        alertBox.className = `teacher-toast ${type} show`;
        setTimeout(() => alertBox.classList.remove('show'), 4000);
    }
}

// Inicializa instância global
window.guitarTeacher = new GuitarTeacherEngine();

// Diagnóstico da escuta sempre visível no Professor (js/string-listener.js carrega depois deste arquivo)
window.addEventListener('DOMContentLoaded', () => {
    const el = document.getElementById('teacher-diag');
    if (el && window.GPListener) window.GPListener.mountDiagPanel(el, 'teacher', 5);
});
