(function () {
'use strict';

// Acordes: fonte única em data/chords.js (carregado antes deste arquivo)
const CHORDS = (window.GP_DATA && window.GP_DATA.chords) || [];
let currentChord = CHORDS[0];
let isListening = false;
let startingListen = null; // pedido de microfone em andamento (evita abrir dois)
let audioCtx = null;
let analyser = null;
let synthAnalyser = null;
let synthAnimFrame = null;
let micStream = null;
let animFrameId = null;
let micGainNode = null;
let currentMicGainValue = 2.5;
let selectedAudioDeviceId = null;


let detectionMode = 'strum'; // 'strum' or 'single'
let strumSuccessDebounce = false;

let quizActive = false;
let quizScore = 0;
let quizTotal = 0;

let stringVerifications = [false, false, false, false, false, false];
let labRearmTimer = null;   // reabre a conferência do mesmo acorde 3 s depois do acerto
let quizNextTimer = null;   // próximo acorde do desafio
let trainerHeldMidiNotes = new Set();
let midiMatchedId = null;   // acorde já reconhecido pelo MIDI (até soltar as notas ou trocar de acorde)
const LAB_BASE = [40, 45, 50, 55, 59, 64]; // MIDI das cordas soltas (6ª → 1ª)

const NOTE_STRINGS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_NAME_TO_CLASS = {
  'C': 0, 'B#': 0,
  'C#': 1, 'Db': 1,
  'D': 2,
  'D#': 3, 'Eb': 3,
  'E': 4, 'Fb': 4,
  'F': 5, 'E#': 5,
  'F#': 6, 'Gb': 6,
  'G': 7,
  'G#': 8, 'Ab': 8,
  'A': 9,
  'A#': 10, 'Bb': 10,
  'B': 11, 'Cb': 11
};
const STRING_BASE_FREQS = [82.41, 110.00, 146.83, 196.00, 246.94, 329.63];
const STRING_NAMES = ['6ª (Mi grave)', '5ª (Lá)', '4ª (Ré)', '3ª (Sol)', '2ª (Si)', '1ª (Mi aguda)'];

function initTrainer() {
  const diagEl = document.getElementById('lab-diag');
  if (diagEl && !diagEl.dataset.mounted && window.GPListener) { diagEl.dataset.mounted = '1'; window.GPListener.mountDiagPanel(diagEl, 'lab', 5); }
  if (CHORDS && CHORDS.length > 0) {
    if (!currentChord) currentChord = CHORDS[0];
    selectChord(currentChord.id || CHORDS[0].id);
  }
  drawRestingVisualizer();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initTrainer);
} else {
  initTrainer();
}

function selectChord(id) {
  const found = CHORDS.find(c => c.id === id);
  if (!found) return;
  currentChord = found;
  resetChordVerification();

  const nameEl = document.getElementById('view-name');
  if (nameEl) nameEl.textContent = found.name;
  const catEl = document.getElementById('view-category');
  if (catEl) catEl.textContent = found.category;
  const formulaEl = document.getElementById('view-formula');
  if (formulaEl) formulaEl.textContent = `Fórmula: ${found.formula}`;

  renderChordSVG(found);
  renderStringsTable(found);
  trainerHeldMidiNotes.clear();
  midiMatchedId = null;
  if (window.GPTrainerUI) window.GPTrainerUI.chordChanged(found);

  if (isListening) {
    updateStatus('listening', `Escutando... toque o acorde ${found.name} no violão/guitarra!`);
  }
  labSyncExpectation();
}

function setDetectionMode(mode) {
  detectionMode = mode;
  const btnStrum = document.getElementById('btn-mode-strum');
  const btnSingle = document.getElementById('btn-mode-single');
  if (btnStrum) btnStrum.classList.toggle('active', mode === 'strum');
  if (btnSingle) btnSingle.classList.toggle('active', mode === 'single');
  const tip = document.getElementById('detection-tip');
  if (tip) {
    if (mode === 'strum') {
      tip.innerHTML = '<i class="fa-solid fa-circle-info" style="color: var(--primary);"></i> <strong>Modo Batida:</strong> Toque todas as cordas necessárias de uma vez só com palheta ou polegar.';
    } else {
      tip.innerHTML = '<i class="fa-solid fa-circle-info" style="color: var(--accent);"></i> <strong>Modo Corda a Corda:</strong> Toque uma corda por vez (da mais grave para a aguda) para conferir a digitação de cada dedo.';
    }
  }
  labSyncExpectation();
}

function resetChordVerification() {
  clearTimeout(labRearmTimer);
  labRearmTimer = null;
  stringVerifications = [false, false, false, false, false, false];
  strumSuccessDebounce = false;
  if (currentChord && currentChord.frets) {
    currentChord.frets.forEach((fret, i) => {
      const badge = document.getElementById(`verify-badge-${i}`);
      if (badge) {
        if (fret === -1) {
          badge.className = 'verified-badge';
          badge.innerHTML = 'Não toca';
        } else {
          badge.className = 'verified-badge';
          badge.innerHTML = '○ Aguardando som';
        }
      }
    });
  }
  if (isListening && currentChord) {
    updateStatus('listening', `Escutando... toque o acorde ${currentChord.name} no instrumento!`);
  }
  labSyncExpectation();
}

function renderChordSVG(chord) {
  const container = document.getElementById('svg-container');
  if (!container || !chord || !chord.frets) return;
  container.innerHTML = chordSVGMarkup(chord);
}

function chordSVGMarkup(chord) {
  if (!chord || !chord.frets) return '';
  const width = 160;
  const height = 195;
  const padLeft = 32;
  const padTop = 32;
  const gridW = 100;
  const gridH = 125;
  const numStrings = 6;
  const numFrets = 5;
  const dx = gridW / (numStrings - 1);
  const dy = gridH / numFrets;

  // frets são casas reais; acima da 5ª casa o desenho começa na casa inicial (rótulo "Nª")
  const pos = chord.frets.filter(f => f > 0);
  const top = pos.length ? Math.max(...pos) : 0;
  const shift = top > numFrets ? Math.max(0, (chord.startFret || Math.min(...pos)) - 1) : 0;
  const label = shift ? `${shift + 1}ª` : chord.fretLabel;
  const rel = f => f - shift;

  let svg = [];
  svg.push(`<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`);

  if (label) {
    svg.push(`<text x="${padLeft - 6}" y="${padTop + dy * 0.75}" font-family="sans-serif" font-size="12" font-weight="bold" fill="#00c6ff" text-anchor="end">${label}</text>`);
  }

  const nutStroke = (!shift && !label) ? '4' : '1.5';
  svg.push(`<line x1="${padLeft}" y1="${padTop}" x2="${padLeft + gridW}" y2="${padTop}" stroke="#ffffff" stroke-width="${nutStroke}" stroke-linecap="round"/>`);

  for (let f = 1; f <= numFrets; f++) {
    const y = padTop + f * dy;
    svg.push(`<line x1="${padLeft}" y1="${y}" x2="${padLeft + gridW}" y2="${y}" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>`);
  }

  for (let s = 0; s < numStrings; s++) {
    const x = padLeft + s * dx;
    svg.push(`<line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + gridH}" stroke="#8e8e99" stroke-width="1.2"/>`);
  }

  if (chord.barre) {
    const f = rel(chord.barre.fret);
    const x1 = padLeft + chord.barre.start * dx - 4;
    const x2 = padLeft + chord.barre.end * dx + 4;
    const y = padTop + (f - 0.5) * dy;
    svg.push(`<rect x="${Math.min(x1, x2)}" y="${y - 4.5}" width="${Math.abs(x2 - x1)}" height="9" rx="4.5" fill="#007aff" stroke="#00c6ff" stroke-width="1" opacity="0.95"/>`);
  }

  chord.frets.forEach((fret, sIdx) => {
    const x = padLeft + sIdx * dx;
    if (fret === -1) {
      svg.push(`<text x="${x}" y="${padTop - 8}" font-family="sans-serif" font-size="13" font-weight="bold" fill="#8e8e99" text-anchor="middle">×</text>`);
    } else if (fret === 0) {
      svg.push(`<circle cx="${x}" cy="${padTop - 10}" r="3.8" fill="none" stroke="#8e8e99" stroke-width="1.3"/>`);
    } else {
      const y = padTop + (rel(fret) - 0.5) * dy;
      const finger = chord.fingers ? chord.fingers[sIdx] : 0;
      svg.push(`<circle cx="${x}" cy="${y}" r="7.5" fill="#007aff" stroke="#00c6ff" stroke-width="1.5"/>`);
      if (finger > 0) {
        svg.push(`<text x="${x}" y="${y + 4}" font-family="sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">${finger}</text>`);
      }
    }
  });

  svg.push(`</svg>`);
  return svg.join('');
}

function renderStringsTable(chord) {
  const tbody = document.getElementById('strings-tbody');
  if (!tbody || !chord || !chord.frets) return;
  tbody.innerHTML = '';

  for (let i = 0; i < 6; i++) {
    const fret = chord.frets[i];
    const finger = (chord.fingers && chord.fingers[i]) || 0;
    const note = (chord.notes && chord.notes[i]) || '-';
    const isVerified = stringVerifications[i];

    let fretDesc = '';
    if (fret === -1) {
      fretDesc = '<span style="color: #999;">Abafada (Não tocar)</span>';
    } else if (fret === 0) {
      fretDesc = 'Corda Solta (0)';
    } else {
      fretDesc = `Casa ${fret} (Dedo ${finger || '1'})`;
    }

    const tr = document.createElement('tr');
    tr.id = `string-row-${i}`;
    tr.innerHTML = `
      <td><span class="string-pill">${STRING_NAMES[i]}</span></td>
      <td>${fretDesc}</td>
      <td><span class="note-pill">${note !== '-' ? note : '—'}</span></td>
      <td>
        <span class="verified-badge ${isVerified ? 'active' : ''}" id="verify-badge-${i}">
          ${fret === -1 ? 'Não toca' : (isVerified ? '✓ Identificada' : '○ Aguardando som')}
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

// Contexto de áudio único do site (js/audio-core.js)
function getAudioContext() {
  const ctx = window.GPCore ? window.GPCore.context() : null;
  if (ctx && ctx !== audioCtx) {
    audioCtx = ctx;
    synthAnalyser = audioCtx.createAnalyser();
    synthAnalyser.fftSize = 2048;
  }
  return audioCtx;
}

function getNoteFrequency(stringIndex, fret) {
  if (fret < 0) return 0;
  const baseFreq = STRING_BASE_FREQS[stringIndex];
  return baseFreq * Math.pow(2, fret / 12);
}

function playGuitarString(freq, time, duration = 1.8) {
  if (freq <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5, time);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.2, time + 0.3);

  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(0.28, time + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  if (synthAnalyser) {
    gain.connect(synthAnalyser);
  }

  osc.start(time);
  osc.stop(time + duration);
}

function playChordStrum() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const play = () => {
    const now = ctx.currentTime;
    const strumSpeed = 0.035;

    if (currentChord && currentChord.frets) {
      currentChord.frets.forEach((fret, i) => {
        if (fret >= 0) {
          const freq = getNoteFrequency(i, fret);
          playGuitarString(freq, now + i * strumSpeed, 2.0);
        }
      });
      markSelf(6 * strumSpeed + 2.15);
    }
    startSynthVisualizerLoop(2.2);
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(play).catch(play);
  } else {
    play();
  }
}

function playChordArpeggio() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const play = () => {
    const now = ctx.currentTime;
    const arpeggioInterval = 0.28;

    let activeIdx = 0;
    if (currentChord && currentChord.frets) {
      currentChord.frets.forEach((fret, i) => {
        if (fret >= 0) {
          const freq = getNoteFrequency(i, fret);
          const playTime = now + activeIdx * arpeggioInterval;
          playGuitarString(freq, playTime, 2.2);

          setTimeout(() => {
            const row = document.getElementById(`string-row-${i}`);
            if (row) {
              row.style.background = 'rgba(0, 198, 255, 0.22)';
              setTimeout(() => row.style.background = '', 300);
            }
          }, activeIdx * arpeggioInterval * 1000);

          activeIdx++;
        }
      });
      markSelf(activeIdx * arpeggioInterval + 2.35);
    }
    startSynthVisualizerLoop(activeIdx * arpeggioInterval + 1.8);
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(play).catch(play);
  } else {
    play();
  }
}

function startSynthVisualizerLoop(durationSec = 2.5) {
  if (isListening) return;
  const canvas = document.getElementById('visualizer');
  if (!canvas || !synthAnalyser) return;
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) return;
  canvas.width = canvas.clientWidth || 600;
  canvas.height = canvas.clientHeight || 60;
  const buf = new Float32Array(synthAnalyser.fftSize);

  if (synthAnimFrame && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(synthAnimFrame);
  }
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const endTime = now + durationSec * 1000;

  function synthLoop() {
    if (isListening) return;
    synthAnalyser.getFloatTimeDomainData(buf);

    canvasCtx.fillStyle = '#09090b';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2.5;
    canvasCtx.strokeStyle = '#00c6ff';
    canvasCtx.shadowColor = 'rgba(0, 198, 255, 0.8)';
    canvasCtx.shadowBlur = 8;
    canvasCtx.beginPath();
    const sliceWidth = canvas.width / buf.length;
    let x = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = buf[i] * 40;
      const y = canvas.height / 2 + v;
      if (i === 0) canvasCtx.moveTo(x, y);
      else canvasCtx.lineTo(x, y);
      x += sliceWidth;
    }
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;

    const currentNow = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (currentNow < endTime) {
      if (typeof requestAnimationFrame === 'function') {
        synthAnimFrame = requestAnimationFrame(synthLoop);
      }
    } else {
      drawRestingVisualizer();
    }
  }
  synthLoop();
}

function drawRestingVisualizer() {
  const canvas = document.getElementById('visualizer');
  if (!canvas) return;
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) return;
  canvas.width = canvas.clientWidth || 600;
  canvas.height = canvas.clientHeight || 60;
  canvasCtx.fillStyle = '#09090b';
  canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
  canvasCtx.lineWidth = 1.5;
  canvasCtx.strokeStyle = 'rgba(0, 198, 255, 0.35)';
  canvasCtx.beginPath();
  canvasCtx.moveTo(0, canvas.height / 2);
  canvasCtx.lineTo(canvas.width, canvas.height / 2);
  canvasCtx.stroke();
}

function setMicGain(val) {
  currentMicGainValue = parseFloat(val);
  const label = document.getElementById('gain-val');
  if (label) label.textContent = `${currentMicGainValue.toFixed(1)}x`;
  if (micGainNode && audioCtx) {
    micGainNode.gain.setTargetAtTime(currentMicGainValue, audioCtx.currentTime, 0.05);
  }
}

function applyGainPreset(val, btn) {
  setMicGain(val);
  const slider = document.getElementById('mic-gain-slider');
  if (slider) slider.value = val;
  document.querySelectorAll('#treinador .preset-btn').forEach(b => b.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    const found = Array.from(document.querySelectorAll('#treinador .preset-btn')).find(b => window.GPActions && Number(GPActions.firstArg(b)) === Number(val));
    if (found) found.classList.add('active');
  }
}

async function updateAudioDeviceList() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioInputs = devices.filter(d => d.kind === 'audioinput');
    const select = document.getElementById('audio-device-select');
    const container = document.getElementById('device-select-container');
    if (!select) return;
    select.innerHTML = '';
    audioInputs.forEach((device, index) => {
      const opt = document.createElement('option');
      opt.value = device.deviceId;
      opt.textContent = device.label || `Microfone ${index + 1}`;
      if (device.deviceId === selectedAudioDeviceId) opt.selected = true;
      select.appendChild(opt);
    });
    if (audioInputs.length > 1 && container) {
      container.style.display = 'flex';
    }
  } catch (e) {
    console.warn('Dispositivos de áudio:', e);
  }
}

async function onAudioDeviceChange(deviceId) {
  selectedAudioDeviceId = deviceId;
  if (isListening) {
    stopListening();
    await startListening();
  }
}

async function toggleListening() {
  if (startingListen) return startingListen;
  if (isListening) {
    stopListening();
  } else {
    await startListening();
  }
}

function startListening() {
  if (isListening) return Promise.resolve();
  if (!startingListen) startingListen = openMic().finally(() => { startingListen = null; });
  return startingListen;
}

async function openMic() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Seu navegador não suporta captura de microfone ou a conexão não está em HTTPS seguro.');
    return;
  }
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const constraints = {
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        voiceIsolation: false
      }
    };
    if (selectedAudioDeviceId) {
      constraints.audio.deviceId = { exact: selectedAudioDeviceId };
    }

    micStream = await navigator.mediaDevices.getUserMedia(constraints);

    const source = ctx.createMediaStreamSource(micStream);
    micGainNode = ctx.createGain();
    micGainNode.gain.value = currentMicGainValue;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(micGainNode);
    micGainNode.connect(analyser);

    isListening = true;
    const btnToggle = document.getElementById('btn-listen-toggle');
    if (btnToggle) btnToggle.classList.add('active');
    const micLabel = document.getElementById('mic-label');
    if (micLabel) micLabel.textContent = 'Desativar Microfone';
    updateStatus('listening', 'Microfone ativo! Toque o acorde no seu instrumento...');

    updateAudioDeviceList();
    startAudioLoop();
    bindLabListener();
    labActivateListener();
  } catch (err) {
    alert('Não foi possível acessar o microfone. Verifique as permissões do navegador: ' + err.message);
    stopListening();
  }
}

function stopListening() {
  isListening = false;
  labHeardOk();
  if (animFrameId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(animFrameId);
  }
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  const btnToggle = document.getElementById('btn-listen-toggle');
  if (btnToggle) btnToggle.classList.remove('active');
  const micLabel = document.getElementById('mic-label');
  if (micLabel) micLabel.textContent = 'Ativar Microfone';
  updateStatus('standby', 'Microfone inativo. Clique em "Ativar Microfone" para avaliar seu acorde.');
  resetDetectionDisplays();


  const vuBar = document.getElementById('vu-bar-fill');
  if (vuBar) vuBar.style.width = '0%';
  const vuPct = document.getElementById('vu-meter-pct');
  if (vuPct) vuPct.textContent = '0%';
}

function resetDetectionDisplays() {
  const freq = document.getElementById('det-freq');
  if (freq) freq.textContent = '-- Hz';
  const note = document.getElementById('det-note');
  if (note) note.textContent = '--';
  const cents = document.getElementById('det-cents');
  if (cents) cents.textContent = '--';
  const match = document.getElementById('det-chord-match');
  if (match) match.textContent = '--';
}

function updateStatus(type, message) {
  const banner = document.getElementById('status-banner');
  if (!banner) return;
  banner.className = `status-banner status-${type}`;
  let icon = '&#9898;';
  if (type === 'listening') icon = '&#128066;';
  if (type === 'correct') icon = '&#9989;';
  if (type === 'error') icon = '&#9888;';
  if (type === 'quiet') icon = '&#128264;';
  banner.innerHTML = `<span>${icon}</span> ${message}`;
}

function noteFromMidi(midi) {
  return { pitchClass: midi % 12, fullName: `${NOTE_STRINGS[midi % 12]}${Math.floor(midi / 12) - 1}` };
}

// Laço visual do Laboratório: osciloscópio + VU. A ESCUTA das cordas é feita pelo
// StringListener (js/string-listener.js), o mesmo motor da Jornada.
function startAudioLoop() {
  const canvas = document.getElementById('visualizer');
  if (!canvas || !analyser) return;
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) return;
  canvas.width = canvas.clientWidth || 600;
  canvas.height = canvas.clientHeight || 60;
  const buf = new Float32Array(analyser.fftSize);

  function loop() {
    if (!isListening) return;
    analyser.getFloatTimeDomainData(buf);
    canvasCtx.fillStyle = '#09090b';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2.5;
    canvasCtx.strokeStyle = '#00c6ff';
    canvasCtx.shadowColor = 'rgba(0, 198, 255, 0.8)';
    canvasCtx.shadowBlur = 8;
    canvasCtx.beginPath();
    const sliceWidth = canvas.width / buf.length;
    let x = 0, rms = 0;
    for (let i = 0; i < buf.length; i++) {
      const y = canvas.height / 2 + buf[i] * 65;
      if (i === 0) canvasCtx.moveTo(x, y); else canvasCtx.lineTo(x, y);
      x += sliceWidth;
      rms += buf[i] * buf[i];
    }
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;
    rms = Math.sqrt(rms / buf.length);
    const vuPct = Math.min(100, Math.round(rms * 900));
    const vuBar = document.getElementById('vu-bar-fill');
    if (vuBar) {
      vuBar.style.width = `${vuPct}%`;
      vuBar.style.background = vuPct > 70 ? 'linear-gradient(90deg, #30d158 0%, #ffd60a 70%, #ff453a 100%)'
        : vuPct > 20 ? 'linear-gradient(90deg, #00c6ff 0%, #30d158 100%)' : '#00c6ff';
    }
    const vuPctLabel = document.getElementById('vu-meter-pct');
    if (vuPctLabel) vuPctLabel.textContent = `${vuPct}%`;
    if (typeof requestAnimationFrame === 'function') animFrameId = requestAnimationFrame(loop);
  }
  loop();
}

// ---------- Escuta do Laboratório via StringListener ----------
function labIsActive() {
  const sec = document.getElementById('treinador');
  const lab = document.getElementById('trainer-lab');
  return !!(sec && sec.classList.contains('active') && lab && lab.classList.contains('active'));
}

// Como na Jornada, a escuta sabe o que esperar (verificação dirigida):
// batida → o acorde; corda a corda → a próxima corda ainda não conferida, da grave para a aguda
// (a ordem que a dica do modo pede). Notas fora de ordem continuam sendo ouvidas e conferidas.
function labNextString() {
  if (!currentChord || !currentChord.frets) return -1;
  return currentChord.frets.findIndex((f, i) => f >= 0 && !stringVerifications[i]);
}
function labSyncExpectation() {
  const GL = window.GPListener;
  if (!GL || GL.getOwner() !== 'lab') return;
  if (detectionMode === 'strum' && currentChord) { GL.expectChord(currentChord); return; }
  const i = labNextString();
  if (i >= 0) GL.expectNote(LAB_BASE[i] + currentChord.frets[i]);
  else GL.clearExpectation();
}

async function labActivateListener() {
  const GL = window.GPListener;
  if (!GL || !isListening || !labIsActive()) return;
  labHeardOk(); // o aviso de som baixo conta a partir de agora
  await GL.start('lab');
  labSyncExpectation();
}

let labHooksBound = false;
function bindLabListener() {
  const GL = window.GPListener;
  if (!GL || labHooksBound) return;
  labHooksBound = true;
  GL.on('note', d => { if (d.owner === 'lab' && isListening) labOnNote(d); });
  GL.on('chord', d => { if (d.owner === 'lab' && isListening) labOnChord(d); });
  GL.on('level', d => { if (d.owner === 'lab' && isListening && labIsActive()) labOnLevel(d); });
  GL.on('reject', d => {
    if (d.owner !== 'lab' || !isListening) return;
    const matchEl = document.getElementById('det-chord-match');
    if (matchEl) matchEl.textContent = `Ignorado: ${d.reason}`;
  });
}

// Som muito baixo: a escuta só separa a batida do ruído da sala com volume suficiente. A batida mais fraca
// aceita nos testes tem pico ≈0,05; pelo microfone real do notebook, batidas com pico ≈0,01–0,02 quase nunca
// eram reconhecidas (viravam "acorde diferente" ou nem viravam ataque), e ficam no mesmo nível e com o mesmo
// espectro de ruídos da sala: não dá para separar uma da outra. Por isso o aviso diz só o que se sabe:
// há 6 s nenhum som chega forte e nada foi reconhecido, mas houve pelo menos 3 sons distintos acima do
// ruído da sala (uma sala quieta, sem ninguém tocando, não mostra o aviso).
const LAB_QUIET_PEAK = 0.025, LAB_QUIET_MS = 6000;
let labQuiet = { loudAt: 0, bursts: [], inBurst: false, belowAt: 0, shown: false };
function labQuietReset() {
  labQuiet.loudAt = Date.now(); labQuiet.bursts = []; labQuiet.inBurst = false;
  if (labQuiet.shown && isListening && currentChord) updateStatus('listening', `Agora o som chega bem. Toque o acorde ${currentChord.name} no instrumento!`);
  labQuiet.shown = false;
}
// acerto (acorde ou corda reconhecidos): o som está chegando
function labHeardOk() { labQuiet.loudAt = Date.now(); labQuiet.bursts = []; labQuiet.shown = false; }
function labOnLevel(d) {
  const now = Date.now();
  if (d.rms >= LAB_QUIET_PEAK) { labQuietReset(); return; }
  const thr = Math.max((d.noise || 0) * 4, 0.006);
  if (d.rms > thr) {
    // um som novo só começa depois de 150 ms abaixo do limiar (uma batida soando é um som só)
    if (!labQuiet.inBurst && now - labQuiet.belowAt >= 150) labQuiet.bursts.push(now);
    labQuiet.inBurst = true;
  } else {
    if (labQuiet.inBurst) labQuiet.belowAt = now;
    labQuiet.inBurst = false;
  }
  labQuiet.bursts = labQuiet.bursts.filter(t => now - t <= LAB_QUIET_MS);
  if (labQuiet.shown || strumSuccessDebounce || now - labQuiet.loudAt < LAB_QUIET_MS || labQuiet.bursts.length < 3) return;
  const gain = currentMicGainValue < 4.5 ? ' ou aumente a sensibilidade em "Ajustes do microfone" (Desplugada 4.5x)' : '';
  labQuiet.shown = true;
  updateStatus('quiet', `Som muito baixo: estou ouvindo só sons fracos. Se você está tocando, aproxime o instrumento do microfone, toque um pouco mais forte${gain}.`);
}

function markStringVerified(index) {
  if (!stringVerifications[index]) {
    stringVerifications[index] = true;
    const badge = document.getElementById(`verify-badge-${index}`);
    if (badge) {
      badge.className = 'verified-badge active';
      badge.innerHTML = '&#10003; Identificada!';
    }
  }
}

function labOnNote(d) {
  const info = noteFromMidi(d.midi);
  const freqEl = document.getElementById('det-freq');
  if (freqEl) freqEl.textContent = `${d.freq.toFixed(1)} Hz`;
  const noteEl = document.getElementById('det-note');
  if (noteEl) noteEl.textContent = info.fullName;
  const centsEl = document.getElementById('det-cents');
  if (centsEl) { const c = Math.round(d.cents); centsEl.textContent = `${c > 0 ? '+' : ''}${c} cents`; }
  if (!currentChord || !currentChord.frets) return;

  // qual corda do acorde produz exatamente esta nota? (tolerância de oitava para microfones sem graves)
  const BASE = [40, 45, 50, 55, 59, 64];
  const exact = [], octave = [];
  currentChord.frets.forEach((fret, i) => {
    if (fret < 0) return;
    const m = BASE[i] + fret;
    // nota da corda mesmo desafinada (até 70¢): conta, e o aluno é avisado para afinar
    if (m === d.midi || (d.mf != null && Math.abs(d.mf - m) <= 0.7)) exact.push(i);
    else if (m < 52 && d.midi === m + 12) octave.push(i); // corda grave ouvida uma oitava acima (microfone pequeno)
  });
  const cands = exact.length ? exact : octave;
  const matchEl = document.getElementById('det-chord-match');
  if (!cands.length) {
    if (matchEl) matchEl.textContent = `${info.fullName} (fora do acorde)`;
    if (detectionMode === 'single') updateStatus('error', `A nota ${info.fullName} não pertence ao acorde ${currentChord.name}. Confira a casa e o dedo.`);
    return;
  }
  const dev = d.mf != null ? Math.round((d.mf - Math.round(d.mf)) * 100) : 0;
  if (matchEl) matchEl.textContent = `${info.fullName} (nota do acorde!)${Math.abs(dev) > 25 ? ` · corda desafinada ${dev > 0 ? '+' : ''}${dev}¢` : ''}`;
  labHeardOk();
  const idx = cands.find(i => !stringVerifications[i]);
  markStringVerified(idx !== undefined ? idx : cands[0]);
  labSyncExpectation(); // próxima corda
  checkAllStringsCompletion();
}

function labOnChord(d) {
  const matchEl = document.getElementById('det-chord-match');
  if (d.match) {
    labHeardOk();
    currentChord.frets.forEach((fret, i) => { if (fret >= 0) markStringVerified(i); });
    if (matchEl) matchEl.textContent = `${currentChord.name} (batida identificada!)`;
    checkAllStringsCompletion();
  } else {
    if (matchEl) matchEl.textContent = d.heard ? `Soou como ${d.heard}` : 'Acorde diferente';
    updateStatus('error', `Ouvi um acorde diferente de ${currentChord.name}${d.heard ? ` (parece ${d.heard})` : ''}. Confira cada dedo no diagrama e toque de novo.`);
  }
}

function checkAllStringsCompletion() {
  if (!currentChord || !currentChord.frets) return;
  const totalActive = currentChord.frets.filter(f => f >= 0).length;
  const verifiedCount = stringVerifications.filter((v, i) => currentChord.frets[i] >= 0 && v).length;
  if (verifiedCount === totalActive) labSucceed(detectionMode === 'single' ? 'single' : 'strum');
  else if (verifiedCount > 0 && !strumSuccessDebounce) {
    updateStatus('listening', `Boa! ${verifiedCount} de ${totalActive} notas do acorde ${currentChord.name} identificadas...`);
  }
}

// acorde completo (microfone ou MIDI): uma conclusão por vez
function labSucceed(mode) {
  if (strumSuccessDebounce || !currentChord) return;
  strumSuccessDebounce = true;
  updateStatus('correct', mode === 'midi'
    ? `Perfeito! Acorde ${currentChord.name} reconhecido via MIDI!`
    : `&#127881; Acorde ${currentChord.name} tocado com perfeição! Todas as notas corretas!`);
  playSuccessSound();
  if (window.GPTrainerUI) window.GPTrainerUI.completed(currentChord, mode);
  if (quizActive) { handleQuizSuccess(); return; }
  // depois de 3 s o mesmo acorde pode ser conferido de novo; se o aluno já trocou de acorde,
  // o temporizador é cancelado (senão apagaria as cordas já conferidas do acorde novo)
  const doneId = currentChord.id;
  clearTimeout(labRearmTimer);
  labRearmTimer = setTimeout(() => {
    labRearmTimer = null;
    if (!currentChord || currentChord.id !== doneId || quizActive) return;
    if (isListening) resetChordVerification();
    else strumSuccessDebounce = false;
  }, 3000);
}

function toggleQuizMode(force) {
  const want = typeof force === 'boolean' ? force : !quizActive;
  if (want === quizActive) return;
  quizActive = want;
  clearTimeout(quizNextTimer);
  const panel = document.getElementById('quiz-panel');
  if (panel) panel.classList.toggle('active', quizActive);
  const btn = document.getElementById('btn-quiz');
  if (btn) btn.classList.toggle('active', quizActive);

  if (quizActive) {
    quizScore = 0;
    quizTotal = 0;
    updateQuizScore();
    nextQuizChord();
  } else {
    resetChordVerification();
  }
  if (window.GPTrainerUI) window.GPTrainerUI.quizChanged(quizActive);
}

function nextQuizChord() {
  clearTimeout(quizNextTimer);
  if (!quizActive || !CHORDS.length) return;
  // sorteia entre os acordes do filtro da lista, sem repetir o atual
  const pool = (window.GPTrainerUI && window.GPTrainerUI.pool()) || CHORDS;
  const options = pool.length > 1 ? pool.filter(c => !currentChord || c.id !== currentChord.id) : pool;
  const rand = options[Math.floor(Math.random() * options.length)];
  selectChord(rand.id);
  quizTotal++;
  updateQuizScore();
  updateStatus('listening', `Desafio: Toque o acorde ${rand.name}!`);
}

function handleQuizSuccess() {
  quizScore++;
  updateQuizScore();
  if (window.GPTrainerUI) window.GPTrainerUI.quizScore(quizScore, quizTotal);
  clearTimeout(quizNextTimer);
  quizNextTimer = setTimeout(() => { if (quizActive) nextQuizChord(); }, 1600);
}

function updateQuizScore() {
  const el = document.getElementById('quiz-score');
  if (el) el.textContent = `Pontos: ${quizScore} / ${quizTotal}`;
}

// MIDI: acesso único do site (js/audio-core.js); as notas chegam como evento `gp:midi`
const midiCore = () => window.GPCore && window.GPCore.midi;

function updateMidiButton(connected) {
  const btn = document.getElementById('btn-midi-toggle');
  const label = document.getElementById('midi-trainer-label');
  if (btn) {
    btn.style.borderColor = connected ? 'var(--success)' : '';
    btn.style.color = connected ? 'var(--success)' : '';
  }
  if (label) label.textContent = connected ? 'MIDI Conectado' : 'Conectar MIDI';
}

async function toggleMidiInTrainer() {
  const M = midiCore();
  if (!M || !M.supported()) {
    alert('Web MIDI não é suportado pelo seu navegador atual.');
    return;
  }
  if (!M.isConnected()) {
    if (await M.connect()) {
      updateMidiButton(true);
      updateStatus('listening', '🎸 MIDI Ativo! Toque o acorde no seu instrumento.');
    } else {
      alert('Permissão MIDI não concedida.');
    }
  } else {
    M.disconnect();
    updateMidiButton(false);
    updateStatus('standby', 'MIDI Desconectado.');
  }
}

window.addEventListener('gp:midi', e => {
  const { note, on } = e.detail;
  if (on) {
    trainerHeldMidiNotes.add(note);
    if (labIsActive()) checkMidiChordMatch();
  } else {
    trainerHeldMidiNotes.delete(note);
    if (!trainerHeldMidiNotes.size) midiMatchedId = null;
  }
});

function checkMidiChordMatch() {
  if (!currentChord || !currentChord.frets || midiMatchedId === currentChord.id) return;
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const played = new Set(Array.from(trainerHeldMidiNotes).map(n => n % 12));
  const target = new Set(currentChord.frets.map((f, i) => f >= 0 ? (LAB_BASE[i] + f) % 12 : null).filter(p => p != null));
  // todas as notas da forma, e nenhuma nota fora do acorde
  const missing = [...target].filter(p => !played.has(p));
  const extra = [...played].filter(p => !target.has(p));
  if (extra.length) {
    updateStatus('error', `MIDI: ${extra.map(p => noteNames[p]).join(', ')} não pertence ao acorde ${currentChord.name}.`);
    return;
  }
  if (missing.length) {
    updateStatus('listening', `MIDI: ${target.size - missing.length} de ${target.size} notas do acorde ${currentChord.name}...`);
    return;
  }
  midiMatchedId = currentChord.id;
  currentChord.frets.forEach((f, i) => { if (f >= 0) markStringVerified(i); });
  labSucceed('midi');
}

// registra no núcleo de áudio que o próprio site está tocando (a escuta ignora esse trecho)
function markSelf(sec) { if (window.GPCore) window.GPCore.markSelf(sec); }

function playSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  markSelf(0.7);
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, now);
  osc.frequency.setValueAtTime(659.25, now + 0.1);
  osc.frequency.setValueAtTime(783.99, now + 0.2);
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.5);
}

// ==========================================================================
// Exportações Globais Seguras para Handlers Inline do HTML
// ==========================================================================
window.CHORDS = CHORDS;
window.initTrainer = initTrainer;
window.selectChord = selectChord;
window.renderChordSVG = renderChordSVG;
window.renderStringsTable = renderStringsTable;
window.drawRestingVisualizer = drawRestingVisualizer;
// ações dos botões do Laboratório (data-action, js/actions.js)
window.GPActions.register({ playChordStrum, playChordArpeggio, resetChordVerification, toggleListening, toggleMidiInTrainer, toggleQuizMode, nextQuizChord, setDetectionMode, setMicGain, applyGainPreset, onAudioDeviceChange });
window.labActivateListener = () => { bindLabListener(); return labActivateListener(); };

// API de áudio compartilhada com o modo Jornada (js/journey-engine.js)
window.GPLab = { current: () => currentChord, isListening: () => isListening, quizActive: () => quizActive, toggleQuizMode, resetChordVerification, detectionMode: () => detectionMode };

window.GPAudio = {
  start: startListening,
  stop: stopListening,
  isListening: () => isListening,
  getAnalyser: () => analyser,
  getInputNode: () => (isListening ? micGainNode : null),
  // sons do próprio site e cliques de metrônomo ficam registrados no núcleo (js/audio-core.js)
  get selfUntil() { return window.GPCore ? window.GPCore.selfUntil : 0; },
  markSelf(sec) { if (window.GPCore) window.GPCore.markSelf(sec); },
  getContext: getAudioContext,
  chordSVG: chordSVGMarkup,
  isMidiConnected: () => !!(midiCore() && midiCore().isConnected()),
  connectMidi: async () => { if (!(midiCore() && midiCore().isConnected())) await toggleMidiInTrainer(); return !!(midiCore() && midiCore().isConnected()); },
  playNote(stringIdx, fret, duration = 1.4) {
    const ctx = getAudioContext();
    if (!ctx) return;
    playGuitarString(getNoteFrequency(stringIdx, fret), ctx.currentTime + 0.01, duration);
    this.markSelf(duration + 0.15);
  },
  playMidi(midi, duration = 1.4) {
    const ctx = getAudioContext();
    if (!ctx) return;
    playGuitarString(440 * Math.pow(2, (midi - 69) / 12), ctx.currentTime + 0.01, duration);
    this.markSelf(duration + 0.15);
  },
  playChord(chord) {
    const ctx = getAudioContext();
    if (!ctx || !chord || !chord.frets) return;
    const now = ctx.currentTime + 0.01;
    let k = 0;
    chord.frets.forEach((fret, i) => {
      if (fret >= 0) playGuitarString(getNoteFrequency(i, fret), now + (k++) * 0.03, 1.8);
    });
    this.markSelf(2.1);
  },
  click(accent = false) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(accent ? 1760 : 1320, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.12 : 0.07, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
    if (window.GPCore) window.GPCore.noteClick(t);
  },
  get lastClickAt() { return window.GPCore ? window.GPCore.lastClickAt : -1; },
  success() { playSuccessSound(); }
};

})();
