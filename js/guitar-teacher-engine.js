/**
 * Guitar Hub - Professor de Guitarra Virtual (Engine Híbrido)
 * Integração Web MIDI API + Flat.io Embed SDK + Detecção por Microfone (Web Audio API)
 */

class GuitarTeacherEngine {
    constructor() {
        this.midiAccess = null;
        this.selectedInput = null;
        this.activeMidiNotes = new Set();
        this.isListeningMidi = false;
        
        // Estado do Microfone (Fallback)
        this.audioCtx = null;
        this.analyser = null;
        this.micStream = null;
        this.isListeningMic = false;
        this.micRafId = null;
        
        // Estado do Flat.io Embed
        this.flatEmbed = null;
        this.isFlatReady = false;
        this.currentScoreId = '64e4a77df3497d5193910c26'; // Score de estudo de violão/guitarra acústica exemplo
        
        // Treino Interativo
        this.currentMode = 'riffs'; // 'riffs', 'chords', 'metronome'
        this.activeRiffIndex = 0;
        this.currentNoteIndex = 0;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.lastNoteTime = 0;
        
        // Catálogo de Riffs para Treino Interativo
        this.practiceRiffs = [
            {
                id: 'behind-blue-eyes',
                title: 'Behind Blue Eyes',
                artist: 'Limp Bizkit',
                bpm: 65,
                key: 'Em',
                difficulty: 'medium',
                notes: [
                    { note: 'E2', midi: 40, string: 6, fret: 0, text: 'Baixo Em (corda 6 solta)' },
                    { note: 'B2', midi: 47, string: 5, fret: 2, text: 'Dedo 1 na corda A' },
                    { note: 'E3', midi: 52, string: 4, fret: 2, text: 'Dedo 2 na corda D' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Corda G solta' },
                    { note: 'E4', midi: 64, string: 1, fret: 0, text: 'Mizinha aguda solta' },
                    { note: 'B3', midi: 59, string: 2, fret: 0, text: 'Corda B solta' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Corda G solta' },
                    { note: 'G2', midi: 43, string: 6, fret: 3, text: 'Baixo G6 (Dedo 2 na corda 6 casa 3)' },
                    { note: 'B2', midi: 47, string: 5, fret: 2, text: 'Dedo 1 na corda A casa 2' },
                    { note: 'D3', midi: 50, string: 4, fret: 0, text: 'Corda D solta' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Corda G solta' },
                    { note: 'E4', midi: 64, string: 1, fret: 0, text: 'Mizinha aguda solta' },
                    { note: 'B3', midi: 59, string: 2, fret: 0, text: 'Corda B solta' },
                    { note: 'D3', midi: 50, string: 4, fret: 0, text: 'Baixo Dsus2 (Corda D solta)' },
                    { note: 'A3', midi: 57, string: 3, fret: 2, text: 'Dedo 1 na corda G casa 2' },
                    { note: 'D4', midi: 62, string: 2, fret: 3, text: 'Dedo 3 na corda B casa 3' },
                    { note: 'E4', midi: 64, string: 1, fret: 0, text: 'Mizinha solta (o sus2)' },
                    { note: 'C3', midi: 48, string: 5, fret: 3, text: 'Baixo Cadd9 (Dedo 3 na corda A casa 3)' },
                    { note: 'E3', midi: 52, string: 4, fret: 2, text: 'Dedo 2 na corda D casa 2' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Corda G solta' },
                    { note: 'D4', midi: 62, string: 2, fret: 3, text: 'Dedo 4 na corda B casa 3' }
                ]
            },
            {
                id: 'smoke-on-water',
                title: 'Smoke On The Water',
                artist: 'Deep Purple',
                bpm: 80,
                key: 'Gm',
                difficulty: 'easy',
                notes: [
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Cordas D e G soltas' },
                    { note: 'Bb3', midi: 58, string: 3, fret: 3, text: 'Casa 3 (Dedos 1 e 2)' },
                    { note: 'C4', midi: 60, string: 3, fret: 5, text: 'Casa 5 (Dedos 3 e 4)' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Cordas D e G soltas' },
                    { note: 'Bb3', midi: 58, string: 3, fret: 3, text: 'Casa 3' },
                    { note: 'Db4', midi: 61, string: 3, fret: 6, text: 'Casa 6 (Blue Note)' },
                    { note: 'C4', midi: 60, string: 3, fret: 5, text: 'Casa 5' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Cordas D e G soltas' },
                    { note: 'Bb3', midi: 58, string: 3, fret: 3, text: 'Casa 3' },
                    { note: 'C4', midi: 60, string: 3, fret: 5, text: 'Casa 5' },
                    { note: 'Bb3', midi: 58, string: 3, fret: 3, text: 'Casa 3' },
                    { note: 'G3', midi: 55, string: 3, fret: 0, text: 'Resolve em Sol solto' }
                ]
            },
            {
                id: 'come-as-you-are',
                title: 'Come As You Are',
                artist: 'Nirvana',
                bpm: 110,
                key: 'Em / F#m',
                difficulty: 'easy',
                notes: [
                    { note: 'E2', midi: 40, string: 6, fret: 0, text: '6ª corda solta' },
                    { note: 'E2', midi: 40, string: 6, fret: 0, text: '6ª corda solta' },
                    { note: 'F2', midi: 41, string: 6, fret: 1, text: 'Casa 1 (Dedo 1)' },
                    { note: 'F#2', midi: 42, string: 6, fret: 2, text: 'Casa 2 (Dedo 2)' },
                    { note: 'A2', midi: 45, string: 5, fret: 0, text: '5ª corda solta' },
                    { note: 'F#2', midi: 42, string: 6, fret: 2, text: 'Retorna casa 2' },
                    { note: 'A2', midi: 45, string: 5, fret: 0, text: '5ª corda solta' },
                    { note: 'F#2', midi: 42, string: 6, fret: 2, text: 'Casa 2' },
                    { note: 'F2', midi: 41, string: 6, fret: 1, text: 'Casa 1' },
                    { note: 'E2', midi: 40, string: 6, fret: 0, text: 'Corda solta' },
                    { note: 'B2', midi: 47, string: 5, fret: 2, text: 'Corda A casa 2' }
                ]
            },
            {
                id: 'seven-nation-army',
                title: 'Seven Nation Army',
                artist: 'The White Stripes',
                bpm: 120,
                key: 'Em',
                difficulty: 'easy',
                notes: [
                    { note: 'E3', midi: 52, string: 4, fret: 2, text: 'Corda D casa 2 (ou A casa 7)' },
                    { note: 'E3', midi: 52, string: 4, fret: 2, text: 'Repete E3' },
                    { note: 'G3', midi: 55, string: 4, fret: 5, text: 'Corda D casa 5' },
                    { note: 'E3', midi: 52, string: 4, fret: 2, text: 'Corda D casa 2' },
                    { note: 'D3', midi: 50, string: 4, fret: 0, text: 'Corda D solta' },
                    { note: 'C3', midi: 48, string: 5, fret: 3, text: 'Corda A casa 3' },
                    { note: 'B2', midi: 47, string: 5, fret: 2, text: 'Corda A casa 2' }
                ]
            },
            {
                id: 'smells-like-teen-spirit',
                title: 'Smells Like Teen Spirit',
                artist: 'Nirvana',
                bpm: 116,
                key: 'Fm',
                difficulty: 'easy',
                notes: [
                    { note: 'F2', midi: 41, string: 6, fret: 1, text: 'Baixo F5 (corda 6 casa 1)' },
                    { note: 'C3', midi: 48, string: 5, fret: 3, text: 'Quinta C (corda 5 casa 3)' },
                    { note: 'Bb2', midi: 46, string: 5, fret: 1, text: 'Baixo Bb5 (corda 5 casa 1)' },
                    { note: 'F3', midi: 53, string: 4, fret: 3, text: 'Quinta F (corda 4 casa 3)' },
                    { note: 'G#2', midi: 44, string: 6, fret: 4, text: 'Baixo Ab5 (corda 6 casa 4)' },
                    { note: 'D#3', midi: 51, string: 5, fret: 6, text: 'Quinta Eb (corda 5 casa 6)' },
                    { note: 'C#3', midi: 49, string: 5, fret: 4, text: 'Baixo Db5 (corda 5 casa 4)' },
                    { note: 'G#3', midi: 56, string: 4, fret: 6, text: 'Quinta Ab (corda 4 casa 6)' }
                ]
            },
            {
                id: 'in-the-end',
                title: 'In The End',
                artist: 'Linkin Park',
                bpm: 105,
                key: 'Em',
                difficulty: 'easy',
                notes: [
                    { note: 'D4', midi: 62, string: 2, fret: 3, text: 'Melodia D4 (corda B casa 3)' },
                    { note: 'G4', midi: 67, string: 1, fret: 3, text: 'Salto G4 (corda e casa 3)' },
                    { note: 'F#4', midi: 66, string: 1, fret: 2, text: 'Dedo 1 F#4 (corda e casa 2)' },
                    { note: 'D4', midi: 62, string: 2, fret: 3, text: 'Retorna D4 (corda B casa 3)' },
                    { note: 'G4', midi: 67, string: 1, fret: 3, text: 'Salto G4 (corda e casa 3)' },
                    { note: 'F#4', midi: 66, string: 1, fret: 2, text: 'Dedo 1 F#4 (corda e casa 2)' },
                    { note: 'D4', midi: 62, string: 2, fret: 3, text: 'Resolve em D4' }
                ]
            }
        ];

        // Partituras Pré-configuradas no Flat.io
        this.flatScores = [
            {
                id: '64e4a77df3497d5193910c26',
                title: 'Acoustic Guitar Fingerpicking & Tab (Flat.io)',
                type: 'tab'
            },
            {
                id: '58e2689539d48b06692233b2',
                title: 'Guitar Chords & Pentatonic Exercises',
                type: 'chords'
            },
            {
                id: '5b8fc65efc94e03102432924',
                title: 'Rock Guitar Licks & Riffs Demo',
                type: 'licks'
            }
        ];

        // Mapeamento de notas MIDI para nomes
        this.noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    }

    /**
     * Inicializa a Web MIDI API
     */
    async initWebMIDI() {
        const statusEl = document.getElementById('midi-status-badge');
        const selectEl = document.getElementById('midi-device-select');

        if (!navigator.requestMIDIAccess) {
            if (statusEl) {
                statusEl.innerHTML = '<span class="status-dot red"></span> Web MIDI não suportado neste navegador (use Chrome/Edge/Opera)';
                statusEl.className = 'status-badge error';
            }
            this.showFeedback('Web MIDI não suportado no seu navegador. Ativando modo Microfone como alternativa!', 'warning');
            return false;
        }

        try {
            if (statusEl) {
                statusEl.innerHTML = '<span class="status-dot yellow"></span> Solicitando permissão MIDI...';
                statusEl.className = 'status-badge pending';
            }

            this.midiAccess = await navigator.requestMIDIAccess({ sysex: false });
            this.isListeningMidi = true;

            this.updateMidiDevicesList();
            this.midiAccess.onstatechange = () => this.updateMidiDevicesList();

            if (statusEl) {
                statusEl.innerHTML = '<span class="status-dot green"></span> MIDI Conectado & Pronto';
                statusEl.className = 'status-badge connected';
            }

            this.showFeedback('🎸 Sistema MIDI ativado! Toque qualquer nota na sua guitarra ou teclado.', 'success');
            return true;
        } catch (err) {
            console.error('Erro ao acessar Web MIDI:', err);
            if (statusEl) {
                statusEl.innerHTML = '<span class="status-dot red"></span> Permissão MIDI Recusada';
                statusEl.className = 'status-badge error';
            }
            this.showFeedback('Acesso ao MIDI foi negado ou não encontrado. Você pode usar a detecção por Microfone!', 'warning');
            return false;
        }
    }

    /**
     * Atualiza a lista de dispositivos MIDI disponíveis
     */
    updateMidiDevicesList() {
        const selectEl = document.getElementById('midi-device-select');
        if (!selectEl || !this.midiAccess) return;

        selectEl.innerHTML = '<option value="">-- Selecione sua Guitarra / Interface MIDI --</option>';
        const inputs = Array.from(this.midiAccess.inputs.values());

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
     * Conecta ao dispositivo MIDI selecionado
     */
    selectMidiInput(inputId) {
        if (!this.midiAccess) return;

        // Desconecta input anterior
        if (this.selectedInput) {
            this.selectedInput.onmidimessage = null;
        }

        const input = this.midiAccess.inputs.get(inputId);
        if (input) {
            this.selectedInput = input;
            this.selectedInput.onmidimessage = (msg) => this.handleMIDIMessage(msg);
            this.showFeedback(`Conectado a: <strong>${input.name}</strong>`, 'success');
        }
    }

    /**
     * Processa mensagens MIDI de entrada (Note On, Note Off, Velocity)
     */
    handleMIDIMessage(event) {
        const [status, noteNumber, velocity] = event.data;
        const command = status >> 4;
        const channel = status & 0xf;

        // Note On (command 9 com velocity > 0)
        if (command === 9 && velocity > 0) {
            this.activeMidiNotes.add(noteNumber);
            const noteInfo = this.midiToNoteInfo(noteNumber);
            noteInfo.velocity = velocity;
            this.onNoteTriggered(noteInfo, 'midi');
        }
        // Note Off (command 8 ou command 9 com velocity 0)
        else if (command === 8 || (command === 9 && velocity === 0)) {
            this.activeMidiNotes.delete(noteNumber);
            this.onNoteReleased(noteNumber);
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

        // Se estiver no modo de treino de Riffs
        if (this.currentMode === 'riffs') {
            this.checkRiffTargetNote(noteInfo);
        }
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
        const isPitchMatch = (playedNote.midi === target.midi) || (playedNote.name === target.note.replace(/[0-9]/g, ''));

        if (isPitchMatch) {
            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            this.score += 100 + (this.combo * 10);

            this.showTeacherSpeech(`🎯 <strong>Excelente!</strong> Você tocou <strong>${playedNote.fullName}</strong> (${target.text}).`, 'success');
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
        this.showTeacherSpeech(
            `🎉 <strong>Sensacional!</strong> Você tocou todo o trecho de <em>${riff.title}</em> com perfeição! Combo máximo: ${this.maxCombo}. Clique em Reiniciar ou escolha outro riff!`,
            'gold'
        );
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

    reiniciarTreino() {
        this.currentNoteIndex = 0;
        this.combo = 0;
        this.renderRiffSteps();
        this.showTeacherSpeech('Treino reiniciado! Mãos nas cordas e vamos lá.', 'info');
    }

    // ========================================================
    // Detecção por Microfone (Web Audio API - Pitch Detection)
    // ========================================================
    async toggleMicrophone() {
        if (this.isListeningMic) {
            this.stopMicrophone();
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            this.micStream = stream;
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioCtx = new AudioContext();
            
            const source = this.audioCtx.createMediaStreamSource(stream);
            this.analyser = this.audioCtx.createAnalyser();
            this.analyser.fftSize = 2048;
            source.connect(this.analyser);

            this.isListeningMic = true;
            this.updateMicUI(true);
            this.detectPitchLoop();
            this.showFeedback('🎙️ Microfone ativado! O Professor de Guitarra está ouvindo suas notas.', 'success');
        } catch (err) {
            console.error('Erro ao acessar microfone:', err);
            this.showFeedback('Não foi possível acessar o microfone. Verifique as permissões do navegador.', 'error');
        }
    }

    stopMicrophone() {
        if (this.micRafId) cancelAnimationFrame(this.micRafId);
        if (this.micStream) {
            this.micStream.getTracks().forEach(track => track.stop());
            this.micStream = null;
        }
        if (this.audioCtx && this.audioCtx.state !== 'closed') {
            this.audioCtx.close();
        }
        this.isListeningMic = false;
        this.updateMicUI(false);
        this.showFeedback('Microfone desativado.', 'info');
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

    detectPitchLoop() {
        if (!this.isListeningMic || !this.analyser) return;

        const buffer = new Float32Array(this.analyser.fftSize);
        this.analyser.getFloatTimeDomainData(buffer);

        // Algoritmo de Autocorrelação para encontrar frequência fundamental
        const freq = this.autoCorrelate(buffer, this.audioCtx.sampleRate);
        if (freq > 0 && freq >= 65 && freq <= 1100) { // Faixa da guitarra (E2 ~ 82Hz até C6 ~ 1046Hz)
            const midiNote = Math.round(12 * (Math.log(freq / 440) / Math.log(2))) + 69;
            if (midiNote >= 40 && midiNote <= 88) {
                const noteInfo = this.midiToNoteInfo(midiNote);
                noteInfo.frequency = Math.round(freq * 10) / 10;
                noteInfo.velocity = 95; // Fixo simulado para mic
                
                // Evita disparo excessivo de repetição
                const now = performance.now();
                if (now - this.lastNoteTime > 280) {
                    this.lastNoteTime = now;
                    this.onNoteTriggered(noteInfo, 'mic');
                }
            }
        }

        this.micRafId = requestAnimationFrame(() => this.detectPitchLoop());
    }

    autoCorrelate(buf, sampleRate) {
        const SIZE = buf.length;
        let rms = 0;
        for (let i = 0; i < SIZE; i++) {
            const val = buf[i];
            rms += val * val;
        }
        rms = Math.sqrt(rms / SIZE);
        if (rms < 0.02) return -1; // Volume muito baixo / silêncio

        let r1 = 0, r2 = SIZE - 1, thres = 0.2;
        for (let i = 0; i < SIZE / 2; i++) {
            if (Math.abs(buf[i]) < thres) { r1 = i; break; }
        }
        for (let i = 1; i < SIZE / 2; i++) {
            if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
        }

        const bufTrim = buf.slice(r1, r2);
        const c = new Array(bufTrim.length).fill(0);
        for (let i = 0; i < bufTrim.length; i++) {
            for (let j = 0; j < bufTrim.length - i; j++) {
                c[i] = c[i] + bufTrim[j] * bufTrim[j + i];
            }
        }

        let d = 0;
        while (c[d] > c[d + 1]) d++;
        let maxval = -1, maxpos = -1;
        for (let i = d; i < bufTrim.length; i++) {
            if (c[i] > maxval) {
                maxval = c[i];
                maxpos = i;
            }
        }
        let T0 = maxpos;
        return sampleRate / T0;
    }

    // ========================================================
    // Integração com Flat.io Embed SDK
    // ========================================================
    initFlatEmbed() {
        const container = document.getElementById('flat-embed-container');
        if (!container) return;

        // Se o SDK já estiver no DOM
        if (window.Flat && window.Flat.Embed) {
            this.createFlatInstance(container);
            return;
        }

        // Carrega o script CDN do Flat.io dinamicamente
        const script = document.createElement('script');
        script.src = 'https://prod.flat-cdn.com/embed-js/v2.12.1/embed.min.js';
        script.async = true;
        script.onload = () => {
            this.createFlatInstance(container);
        };
        script.onerror = () => {
            console.warn('Não foi possível carregar o Embed SDK do Flat.io via CDN.');
            container.innerHTML = `
                <div style="padding: 30px; text-align: center; color: var(--text-muted);">
                    <i class="fa-solid fa-cloud-arrow-down" style="font-size: 2rem; color: var(--primary); margin-bottom: 12px; display: block;"></i>
                    <p>O visualizador Flat.io requer conexão à internet. Você pode usar o <a href="https://flat.io" target="_blank" style="color: var(--primary);">Flat.io</a> inserindo qualquer Score ID abaixo.</p>
                </div>
            `;
        };
        document.head.appendChild(script);
    }

    createFlatInstance(container) {
        try {
            container.innerHTML = '';
            this.flatEmbed = new window.Flat.Embed(container, {
                score: this.currentScoreId,
                embedParams: {
                    mode: 'view',
                    controlsPosition: 'bottom',
                    layout: 'responsive',
                    themePrimary: '#3b82f6',
                    videoPosition: 'none'
                }
            });

            this.flatEmbed.ready().then(() => {
                this.isFlatReady = true;
                this.showFeedback('Partitura do Flat.io carregada com sucesso!', 'success');
            }).catch(e => console.warn('Erro ao inicializar embed do Flat:', e));
        } catch (e) {
            console.warn('Flat.io inicializado em modo fallback:', e);
        }
    }

    loadFlatScore(scoreId) {
        if (!scoreId) return;
        this.currentScoreId = scoreId;
        const container = document.getElementById('flat-embed-container');
        if (container) {
            if (this.flatEmbed && typeof this.flatEmbed.loadFlatScore === 'function') {
                this.flatEmbed.loadFlatScore(scoreId);
            } else {
                this.initFlatEmbed();
            }
        }
    }

    playFlat() {
        if (this.flatEmbed && typeof this.flatEmbed.play === 'function') {
            this.flatEmbed.play();
        }
    }

    pauseFlat() {
        if (this.flatEmbed && typeof this.flatEmbed.pause === 'function') {
            this.flatEmbed.pause();
        }
    }

    stopFlat() {
        if (this.flatEmbed && typeof this.flatEmbed.stop === 'function') {
            this.flatEmbed.stop();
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
