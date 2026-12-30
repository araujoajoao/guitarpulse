/* ==========================================================================
   GuitarPulse — StringListener v2
   Escuta única do microfone para o site inteiro (Jornada, Laboratório de
   Acordes, Professor Virtual). Aceita SOMENTE som de cordas pinçadas/batidas.

   Pipeline:
     1. Faixa:        passa-alta 75 Hz (x2) e passa-baixa 5 kHz.
     2. Ataque:       salto de volume OU rajada de agudos da palheta/unha
                      (detecta notas rápidas mesmo com as cordas anteriores soando).
     3. Nota:         espectro NOVO (pós-ataque − pré-ataque, FFT 4096) comparado
                      com a série harmônica de cada nota de E1 a G6; a vencedora
                      precisa explicar o som bem melhor que as rivais. YIN confirma
                      a afinação (cents).
     4. Acorde:       mesmo princípio com FFT 8192 e os 50 acordes do site como rivais.
     5. Voz/ruído:    ataque lento, som que não decai nem escurece, altura oscilante,
                      sustentação curta (palma/batida) → ignorado.
     6. Ligados:      hammer-on/pull-off aceitos como troca de altura numa corda já
                      validada (sem novo ataque), apenas para a nota esperada.
   Sons do próprio site (sínteses) são ignorados por janela de tempo.
   Motor: o envelope (volume e agudos de cada bloco de 256 amostras) vem de um AudioWorklet
   (js/listener-worklet.js), que também dispara a análise; sem AudioWorklet, laço por quadro de tela.
   ========================================================================== */
(function () {
'use strict';

const BLOCK = 256;
const RULES = window.GPRules; // regras de decisão (js/listener-rules.js)
// envelope medido no processo de áudio (js/listener-worklet.js); sem ele, cai no laço por quadro de tela
const WORKLET_URL = (function () {
  try { return new URL('listener-worklet.js', document.currentScript.src).href; } catch (e) { return 'js/listener-worklet.js'; }
})();
const PEAK_WIN = 0.07;   // janela do pico do ataque (corpo do violão leva alguns ms para "abrir")
const REANCHOR = 0.15;   // ataque bem maior logo depois = a corda soltou de fato (o 1º foi o clique do contato)
const FMIN = 72;
const FMAX = 1250;
const BASE_MIDI = [40, 45, 50, 55, 59, 64];
const midiToFreq = m => 440 * Math.pow(2, (m - 69) / 12);
const freqToMidiF = f => 69 + 12 * Math.log2(f / 440);

// ---------------- YIN (de Cheveigné & Kawahara, 2002) ----------------
let yinD = null, yinCm = null;
function yin(x, sr) {
  const tauMax = Math.min(Math.floor(sr / FMIN), Math.floor(x.length / 2));
  const tauMin = Math.max(2, Math.floor(sr / FMAX));
  const W = x.length - tauMax;
  if (!yinD || yinD.length < tauMax + 2) { yinD = new Float32Array(tauMax + 2); yinCm = new Float32Array(tauMax + 2); }
  const d = yinD, cm = yinCm;
  let energy = 0;
  for (let j = 0; j < W; j++) energy += x[j] * x[j];
  if (energy / W < 1e-9) return null;
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) { const v = x[j] - x[j + tau]; s += v * v; }
    d[tau] = s;
  }
  cm[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; cm[tau] = run > 0 ? d[tau] * tau / run : 1; }
  let tau = -1;
  for (let t = tauMin; t < tauMax; t++) {
    if (cm[t] < 0.15) {
      while (t + 1 < tauMax && cm[t + 1] < cm[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) {
    // corda real muda de forma de onda enquanto decai: aceita o mínimo global se for claro o bastante
    let gi = tauMin;
    for (let t = tauMin; t < tauMax; t++) if (cm[t] < cm[gi]) gi = t;
    if (cm[gi] < 0.4) tau = gi;
  }
  if (tau < 0) return null;
  // erro de oitava abaixo: se há um vale forte em tau/2 ou tau/3, o período real é o menor
  for (const k of [3, 2]) {
    const c0 = Math.round(tau / k);
    if (c0 < tauMin) continue;
    let bi = c0;
    for (let t = Math.max(tauMin, c0 - 3); t <= Math.min(tauMax - 1, c0 + 3); t++) if (cm[t] < cm[bi]) bi = t;
    if (cm[bi] < 0.3 && cm[bi] < cm[tau] + 0.2) { tau = bi; break; }
  }
  let better = tau;
  if (tau > 1 && tau < tauMax) {
    const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1];
    const den = a + c - 2 * b;
    if (den > 0) better = tau + (a - c) / (2 * den);
  }
  const freq = sr / better;
  if (freq < FMIN || freq > FMAX) return null;
  return { freq, clarity: 1 - cm[tau] };
}

// ---------------- espectro "novo" e picos ----------------
// Potência que surgiu com o ataque: agora − 0.9 × antes (cordas que já soavam se cancelam).
function newPeaks(preDb, nowDb, sr, fftSize, fLo, fHi, floorMul) {
  const binHz = sr / fftSize;
  const b0 = Math.max(2, Math.floor(fLo / binHz)), b1 = Math.min(nowDb.length - 2, Math.ceil(fHi / binHz));
  const P = new Float32Array(b1 + 2);
  for (let i = b0 - 1; i <= b1 + 1; i++) {
    const pn = Math.pow(10, nowDb[i] / 10);
    const pp = preDb ? Math.pow(10, preDb[i] / 10) : 0;
    P[i] = Math.max(0, pn - pp * 0.9);
  }
  const sorted = Array.from(P.slice(b0, b1)).sort((a, b) => a - b);
  const floor = Math.max(sorted[Math.floor(sorted.length * 0.5)], 1e-14);
  const peaks = [];
  for (let i = b0; i <= b1; i++) {
    if (P[i] > P[i - 1] && P[i] >= P[i + 1] && P[i] > floor * floorMul) {
      const a = Math.sqrt(P[i - 1]), b = Math.sqrt(P[i]), c = Math.sqrt(P[i + 1]);
      const den = a - 2 * b + c;
      const off = den !== 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / den)) : 0;
      peaks.push({ f: (i + off) * binHz, a: b });
    }
  }
  return { peaks, binHz };
}

const nearHz = (f, q, binHz, cents) => Math.abs(f - q) <= Math.max(q * (Math.pow(2, cents / 1200) - 1), 0.6 * binHz);

// Classifica a nota pelo modelo harmônico (h = 1..6, peso 1/h) no espectro novo.
function classifyNote(preDb, nowDb, sr, fftSize) {
  if (!preDb || !nowDb) return null;
  const { peaks, binHz } = newPeaks(preDb, nowDb, sr, fftSize, 70, 4500, 25);
  if (peaks.length < 2) return { ok: false, why: 'sem parciais' };
  const maxA = Math.max(...peaks.map(p => p.a));
  // pondera por energia (a²): harmônicos fortes dominam, o ruído do ataque da palheta pesa pouco
  const strong = peaks.filter(p => p.a >= maxA * 0.06).map(p => ({ f: p.f, a: p.a * p.a }));
  const total = strong.reduce((a, p) => a + p.a, 0);
  const tune = Math.pow(2, -L.tuningCents / 1200);
  const W = [0, 1, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 6];
  const scores = [];
  for (let m = 36; m <= 91; m++) {
    const f0 = midiToFreq(m) * tune;
    let expl = 0;
    strong.forEach(p => {
      for (let h = 1; h <= 8; h++) {
        const q = h * f0;
        if (q > 4600) break;
        if (nearHz(p.f, q, binHz, 30)) { expl += p.a; break; }
      }
    });
    let pc = 0, pw = 0;
    for (let h = 1; h <= 6; h++) {
      const q = h * f0;
      if (q > 4500) break;
      pw += W[h];
      if (strong.some(p => nearHz(p.f, q, binHz, 30))) pc += W[h];
    }
    const e = expl / total, c = pw ? pc / pw : 0;
    scores.push({ m, e, c, s: e * c });
  }
  // cobertura da série harmônica de cada nota na energia NOVA (1 = todos os parciais previstos surgiram)
  const newShare = {}, newExpl = {};
  scores.forEach(x => { newShare[x.m] = x.c; newExpl[x.m] = x.e; });
  scores.sort((a, b) => b.s - a.s);
  let best = scores[0];
  // prefere a oitava de baixo se ela explica tão bem quanto (fundamental presente)
  const lower = scores.find(x => x.m === best.m - 12);
  if (lower && lower.s >= best.s * 0.97 && lower.c >= best.c * 0.9) best = lower;
  const rival = scores.find(x => ![0, 12, 24].includes(Math.abs(x.m - best.m)));
  const margin = rival && rival.s > 0 ? best.s / rival.s : 9;
  const ok = best.e >= 0.45 && best.c >= 0.4 && margin >= 1.25;
  return { ok, midi: best.m, expl: +best.e.toFixed(2), cov: +best.c.toFixed(2), margin: +margin.toFixed(2), why: ok ? '' : 'altura ambígua', newShare, newExpl };
}

// ---------------- estado ----------------
const L = {
  running: false,
  ctx: null, inputNode: null, nodes: [],
  anT: null, anN: null, anF: null, tBuf: null,
  nNow: null, nPrev: null, fNow: null, fPrev: null,
  carry: 0, lastTime: null, raf: null, lastBlockT: -1, lp: null, worklet: null,
  engine: null,            // 'worklet' (processo de áudio) | 'frame' (quadro de tela, reserva)
  wlCtx: null, wlReady: null, wlOk: false,
  env: [],                 // [{t, r, h}] blocos recentes (volume e agudos)
  noise: 0.0015, hNoise: 0.0005,
  ambient: 0.0015,         // ruído do AMBIENTE: só sobe em silêncio de verdade (≥ 2,5 s sem ataque); usado nas regras
  lastOnsetT: -1,
  an: null,                // análise em andamento após um ataque
  expect: null,            // {type:'note', midi, legato} | {type:'chord', chord}
  tuningCents: 0,
  continuousPitch: false,
  adaptTuning: true,
  owner: null,             // quem está usando a escuta: 'journey' | 'lab' | 'teacher' | 'tuner'
  lastNote: null,          // {midi, t} última nota aceita
  recent: [],              // notas aceitas nos últimos ~2.5 s (cordas que ainda podem estar soando)
  leg: { midi: null, count: 0 },
  handlers: {},
  diag: [], diagT0: 0
};

function on(evt, fn) {
  if (!L.handlers) L.handlers = {}; (L.handlers[evt] = L.handlers[evt] || []).push(fn); }
function emit(evt, data) {
  if (data && typeof data === 'object') data.owner = L.owner;
  if (L.cur && data && typeof data === 'object' && (evt === 'note' || evt === 'reject' || evt === 'chord')) {
    diag(L.cur, evt === 'reject' ? 'ignorado: ' + data.reason : evt === 'note' ? 'nota ' + data.midi : (data.match ? 'acorde ok' : 'acorde errado'), L.curExtra);
    L.cur = null; L.curExtra = null;
  }
  (L.handlers[evt] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });
}

function selfSoundActive() {
  const A = window.GPAudio;
  const C = window.GPCore || A;
  return !!(C && C.selfUntil && L.ctx && L.ctx.currentTime < C.selfUntil);
}

// ---------------- grafo de áudio ----------------
function attach() {
  const A = window.GPAudio;
  const input = A && A.getInputNode && A.getInputNode();
  if (!input) return false;
  if (input === L.inputNode && L.anT) return true;
  detach();
  const ctx = A.getContext();
  L.ctx = ctx;
  L.inputNode = input;
  const hp1 = ctx.createBiquadFilter(); hp1.type = 'highpass'; hp1.frequency.value = 75; hp1.Q.value = 0.707;
  const hp2 = ctx.createBiquadFilter(); hp2.type = 'highpass'; hp2.frequency.value = 75; hp2.Q.value = 0.707;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5000; lp.Q.value = 0.707;
  const mk = n => { const a = ctx.createAnalyser(); a.fftSize = n; a.smoothingTimeConstant = 0; a.minDecibels = -130; a.maxDecibels = 0; return a; };
  const anT = mk(2048), anN = mk(4096), anF = mk(8192);
  input.connect(hp1); hp1.connect(hp2); hp2.connect(lp); lp.connect(anT); lp.connect(anN); lp.connect(anF);
  L.nodes = [hp1, hp2, lp, anT, anN, anF];
  L.lp = lp;
  L.engine = 'frame';
  addWorklet();
  L.anT = anT; L.anN = anN; L.anF = anF;
  L.tBuf = new Float32Array(anT.fftSize);
  L.nNow = new Float32Array(anN.frequencyBinCount).fill(-130);
  L.nPrev = new Float32Array(anN.frequencyBinCount).fill(-130);
  L.fNow = new Float32Array(anF.frequencyBinCount).fill(-130);
  L.fPrev = new Float32Array(anF.frequencyBinCount).fill(-130);
  L.carry = 0; L.lastTime = null; L.env = []; L.an = null;
  L.warmUntil = ctx.currentTime + 0.75; // estalo de inicialização do microfone/filtros dura bem menos
  L.diagT0 = ctx.currentTime; // ignora transientes de inicialização do microfone/filtros
  return true;
}

// passa a medir o envelope no processo de áudio (na ligação ou assim que o módulo termina de carregar)
function addWorklet() {
  const ctx = L.ctx;
  if (L.worklet || !L.lp || !L.wlOk || L.wlCtx !== ctx) return false;
  try {
    const wn = new AudioWorkletNode(ctx, 'gp-envelope', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    const mute = ctx.createGain(); mute.gain.value = 0; // mantém o nó sendo processado, sem som
    L.lp.connect(wn); wn.connect(mute); mute.connect(ctx.destination);
    wn.port.onmessage = e => onBlocks(e.data);
    L.nodes.push(wn, mute);
    L.worklet = wn;
    L.engine = 'worklet';
    return true;
  } catch (e) { console.warn('[GPListener] AudioWorklet indisponível, usando o quadro de tela', e); return false; }
}

function detach() {
  if (L.inputNode && L.nodes[0]) { try { L.inputNode.disconnect(L.nodes[0]); } catch (e) { /* já desconectado */ } }
  L.nodes.forEach(nd => { try { nd.disconnect(); } catch (e) { /* ok */ } });
  if (L.worklet) { L.worklet.port.onmessage = null; L.worklet = null; }
  L.nodes = []; L.lp = null; L.anT = null; L.anN = null; L.anF = null; L.inputNode = null;
}

async function start(owner) {
  const A = window.GPAudio;
  if (!A) return false;
  if (owner) L.owner = owner;
  // o worklet carrega enquanto o navegador abre o microfone (não atrasa o início da escuta)
  const wl = A.getContext ? loadWorklet(A.getContext()) : Promise.resolve(false);
  if (!A.isListening()) await A.start();
  if (!A.isListening()) return false;
  // não espera o worklet: a escuta começa já pelo quadro de tela e troca de motor quando ele chegar
  if (!attach()) return false;
  wl.then(ok => { if (ok && L.running) addWorklet(); });
  if (!L.running) {
    L.running = true;
    // com o worklet, cada lote de blocos dispara a análise; o quadro de tela só vigia troca de entrada
    L.raf = requestAnimationFrame(frame);
  }
  return true;
}

function loadWorklet(ctx) {
  if (L.wlCtx === ctx && L.wlReady) return L.wlReady;
  L.wlCtx = ctx; L.wlOk = false;
  if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') return (L.wlReady = Promise.resolve(false));
  L.wlReady = ctx.audioWorklet.addModule(WORKLET_URL)
    .then(() => (L.wlOk = true))
    .catch(e => { console.warn('[GPListener] não carregou o AudioWorklet, usando o quadro de tela', e); return false; });
  return L.wlReady;
}

// lote vindo do worklet: [t, rms, agudos, ...] de todos os blocos, sem lacunas
function onBlocks(batch) {
  if (!L.running || L.engine !== 'worklet') return;
  const A = window.GPAudio;
  if (!A || !A.isListening()) return;
  if (A.getInputNode() !== L.inputNode) { attach(); return; } // microfone trocado: religa (o lote seguinte já vem do novo nó)
  const ctx = L.ctx, sr = ctx.sampleRate, now = ctx.currentTime;
  // lote atrasado (a página travou e os lotes se acumularam): só o envelope. Reler os espectros
  // agora trocaria o retrato "antes do ataque" por um de depois; a análise fica para o lote em dia.
  const behind = batch.length >= 3 && now - batch[batch.length - 3] > 0.035;
  if (!behind) readAnalysers();
  let lastR = 0;
  for (let i = 0; i + 2 < batch.length; i += 3) {
    if (batch[i] <= L.lastBlockT) continue; // já medido pelo quadro de tela antes da troca de motor
    processBlock(batch[i], batch[i + 1], batch[i + 2], sr);
    lastR = batch[i + 1];
  }
  if (!behind) afterBlocks(now, sr, lastR);
}

function readAnalysers() {
  L.anT.getFloatTimeDomainData(L.tBuf);
  let tmp = L.nPrev; L.nPrev = L.nNow; L.nNow = tmp;
  L.anN.getFloatFrequencyData(L.nNow);
  tmp = L.fPrev; L.fPrev = L.fNow; L.fNow = tmp;
  L.anF.getFloatFrequencyData(L.fNow);
}

function stop(owner) {
  if (owner && L.owner && owner !== L.owner) return; // outro módulo assumiu a escuta
  L.running = false;
  if (L.raf) cancelAnimationFrame(L.raf);
  L.raf = null;
  L.an = null;
}

// ---------------- laço por quadro ----------------
function frame() {
  if (!L.running) return;
  L.raf = requestAnimationFrame(frame);
  const A = window.GPAudio;
  if (!A || !A.isListening()) return;
  if (A.getInputNode() !== L.inputNode && !attach()) return;
  if (L.engine === 'worklet') return; // a análise segue os lotes do worklet (onBlocks)

  const ctx = L.ctx, sr = ctx.sampleRate, N = L.tBuf.length;
  const now = ctx.currentTime;
  readAnalysers();

  // novas amostras desde o último quadro → blocos contínuos sem sobreposição
  let fresh = L.lastTime == null ? BLOCK * 4 : Math.round((now - L.lastTime) * sr);
  L.lastTime = now;
  if (fresh <= 0) return;
  fresh = Math.min(fresh, N - 1);
  const total = Math.min(N - 1, fresh + L.carry);
  const nBlocks = Math.floor(total / BLOCK);
  L.carry = total - nBlocks * BLOCK;
  const end = N - L.carry;
  let lastR = 0;
  for (let b = nBlocks; b >= 1; b--) {
    const s0 = end - b * BLOCK;
    let acc = 0, hacc = 0;
    for (let i = s0; i < s0 + BLOCK; i++) {
      const v = L.tBuf[i];
      acc += v * v;
      const d = v - L.tBuf[i - 1];
      hacc += d * d;
    }
    const r = Math.sqrt(acc / BLOCK), h = Math.sqrt(hacc / BLOCK);
    const t = now - (N - (s0 + BLOCK)) / sr;
    processBlock(t, r, h, sr);
    lastR = r;
  }
  afterBlocks(now, sr, lastR);
}

function afterBlocks(now, sr, lastR) {
  emit('level', { rms: lastR, noise: L.noise });

  if (L.continuousPitch) {
    const p = lastR > L.noise * 3 ? yin(L.tBuf, sr) : null;
    emit('pitch', p ? Object.assign(p, quantize(p.freq)) : null);
  }

  if (L.an) analyzeFrame(now, sr);
  // ligados (hammer-on/pull-off) são vigiados sempre, mesmo durante a análise de um ataque
  legatoFrame(now, sr, lastR);
}

function processBlock(t, r, h, sr) {
  L.lastBlockT = t;
  const env = L.env;
  env.push({ t, r, h });
  if (env.length > 64) env.shift();
  const k = env.length - 1;

  // ruído ambiente adaptativo (volume e agudos): cai rápido, sobe devagar; congelado durante sons
  const quiet = !L.an && (t - L.lastOnsetT > 0.5);
  if (quiet && !selfSoundActive()) {
    // no aquecimento (microfone recém-aberto, nada tocado ainda) o ruído é aprendido rápido nos dois sentidos.
    // Antes subia só 0,3% por bloco desde 0,0015: com ambiente de 0,006 o limiar de ataque mal chegava a
    // 0,012 ao fim dos 0,75 s, e cada flutuação do ruído (0,013) virava ataque. Uma delas, 17 ms antes da
    // 1ª batida, engolia o ataque verdadeiro e o Mi menor era julgado (e aceito) como Mi maior.
    const up = t < (L.warmUntil || 0) ? 0.15 : 0.003;
    L.noise = r < L.noise ? L.noise * 0.85 + r * 0.15 : L.noise * (1 - up) + r * up;
    L.noise = Math.max(0.0002, Math.min(L.noise, 0.05));
    L.hNoise = h < L.hNoise ? L.hNoise * 0.85 + h * 0.15 : L.hNoise * (1 - up) + h * up;
    L.hNoise = Math.max(0.00005, Math.min(L.hNoise, 0.05));
    // L.noise (limiar de ataque) sobe com as cordas ainda soando, o que deixa a detecção conservadora.
    // As regras de "é corda?" comparam o volume da nota com o ambiente de verdade: com o ruído inflado, notas
    // suaves certas eram barradas (dado real: 0,004 → 0,046 tocando).
    // sobe só depois de 3 s de som ESTÁVEL (±5% em ~0,3 s), como ventilador ou ar-condicionado.
    // Corda soando decai e oscila: o ambiente fica com o último valor medido em silêncio.
    const past = env[0];
    if (!(t - past.t > 0.25 && r >= past.r * 0.95 && r <= past.r * 1.05)) L.steadySince = t;
    if (r < L.ambient) L.ambient = L.ambient * 0.85 + r * 0.15;
    else if (t - L.lastOnsetT > 2.5 && t - (L.steadySince || 0) > 3) L.ambient = L.ambient * 0.997 + r * 0.003;
    L.ambient = Math.max(0.0002, Math.min(L.ambient, 0.05));
  }

  if (L.an) {
    const age = t - L.an.t0;
    if (age <= PEAK_WIN) L.an.peak = Math.max(L.an.peak, r);
    else L.an.later.push({ age, r });
    if (L.an.attackBlocks.length < 4) L.an.attackBlocks.push(r);
  }

  // detecção de ataque: salto de volume OU rajada de agudos (palheta/unha) com leve subida de volume
  if (k < 4 || t < (L.warmUntil || 0)) return;
  const rb = Math.max(env[k - 2].r, env[k - 3].r * 0.9, 1e-6);
  const hb = Math.max(env[k - 2].h, env[k - 3].h * 0.9, 1e-7);
  const sinceOnset = t - L.lastOnsetT;
  // um ataque logo após o clique do metrônomo pode ser a corda tocada "no tempo": não aplica a carência
  const refractoryOk = sinceOnset > 0.05 || (L.an && L.an.atClick && sinceOnset > 0.008);
  const loud = r > Math.max(L.noise * 4, 0.0012);
  const rmsJump = r > rb * 1.45;
  const hfJump = h > hb * 1.9 && h > L.hNoise * 6 && r > rb * 1.05;
  // Re-ancoragem: palheta/dedo encosta na corda (clique fraco) e só depois a solta (som de verdade).
  // Se, logo após um ataque, chega outro bem mais forte, a análise recomeça do ataque real.
  if (L.an && t - L.an.t0 < REANCHOR && r > Math.max(L.an.peak, L.an.firstR) * 1.8 && r > rb * 1.3 && !selfSoundActive()) {
    const an = L.an;
    an.diagNote = `re-ancorado +${Math.round((t - an.t0) * 1000)}ms`;
    an.t0 = t; an.peak = r; an.firstR = r; an.later = []; an.pitches = []; an.pitchAge = []; an.bright = []; an.attackBlocks = [r];
    an.rmsRatio = Math.max(an.rmsRatio, r / rb); an.hfRatio = Math.max(an.hfRatio, h / hb);
    // base (nível antes do ataque) continua a do 1º contato: o som que já havia antes do toque
    an.noteRes = null; an.chordRes = null; an.lag = null;
    L.lastOnsetT = t;
    return;
  }
  // ataque lento (polegar, corda grave "abrindo" com o corpo do violão): subida grande em ~40 ms
  let slowRise = false;
  if (k >= 9 && !rmsJump && !hfJump) {
    const minPrev = Math.min(...env.slice(k - 8, k - 1).map(x => x.r));
    slowRise = r > minPrev * 3.2 && r > rb * 1.12 && r > Math.max(L.noise * 6, 0.0015) && !L.an;
  }
  if (!loud || !(rmsJump || hfJump || slowRise) || !refractoryOk || selfSoundActive()) return;

  // nota anterior interrompida (passagem rápida). Se ela já passou da própria janela de análise
  // (lotes acumulados depois de a página travar), é julgada por inteiro, com todas as checagens.
  if (L.an) finalize(L.an, t - L.an.t0 < 0.22, sr);
  L.lastOnsetT = t;
  const A = window.GPAudio;
  const C = window.GPCore || A;
  const dClick = C && C.lastClickAt >= 0 ? t - C.lastClickAt : 99;
  L.an = {
    t0: t, peak: r, firstR: r, later: [], pitches: [], pitchAge: [], bright: [], attackBlocks: [r], slow: slowRise, ex: L.expect,
    hfRatio: h / hb, rmsRatio: r / rb, base: rb,
    atClick: dClick > -0.01 && dClick < 0.08,
    preN: Float32Array.from(L.nPrev),
    preF: Float32Array.from(L.fPrev),
    noteRes: null, chordRes: null
  };
}

// ---------------- análise pós-ataque ----------------
// A decisão usa a nota/acorde esperado NO INSTANTE DO ATAQUE (a lição pode avançar durante os ~220 ms de análise)
const EXP = an => (an && an.ex !== undefined ? an.ex : L.expect);
function analyzeFrame(now, sr) {
  const an = L.an;
  // ataque descoberto atrasado (a página travou): as janelas de análise contam a partir de quando
  // foi possível olhar o som; a hora real do ataque (t0) continua valendo nos eventos
  if (an.lag == null) an.lag = Math.max(0, now - an.t0 - 0.045);
  const age = now - an.t0 - an.lag;
  const wantChord = EXP(an) && EXP(an).type === 'chord';

  if (age >= 0.045 && age <= 0.26) {
    an.bright.push({ age, b: brightness(L.tBuf) });
    if (!wantChord) {
      const p = yin(L.tBuf, sr);
      if (p && p.clarity >= 0.7) { an.pitches.push(p.freq); an.pitchAge.push(age); }
    }
  }
  if (wantChord) {
    if (age >= 0.16 && !an.chordRes) an.chordRes = evaluateChord(EXP(an).chord, an.preF, L.fNow, sr, L.anF.fftSize);
  } else if (age >= 0.12 && !an.noteRes) {
    an.noteRes = classifyNote(an.preN, L.nNow, sr, L.anN.fftSize);
  }
  if (age >= 0.22) finalize(an, false, sr);
}

// decide o que foi a análise atual. forced = interrompida por um novo ataque.
function finalize(an, forced, sr) {
  if (L.an === an) L.an = null;
  L.cur = an; L.curExtra = { forced };
  const age = (L.ctx ? L.ctx.currentTime : an.t0) - an.t0 - (an.lag || 0);
  const wantChord = EXP(an) && EXP(an).type === 'chord';

  if (wantChord) {
    if (!an.chordRes) {
      if (age < 0.1) { L.cur = null; return; } // curto demais para julgar um acorde
      an.chordRes = evaluateChord(EXP(an).chord, an.preF, L.fPrev, sr, L.anF.fftSize);
    }
    const res = an.chordRes;
    const why = RULES.chordVerdict(metrics(an, forced), res.kind);
    if (why) return emit('reject', { reason: why, t0: an.t0 });
    return emit('chord', { match: res.kind === 'match', info: res, heard: res.heard || null, t0: an.t0 });
  }

  // ---- nota ----
  // reclassifica com a janela mais recente (parte estável da nota, sem o ruído do ataque)
  if (age >= 0.06 && (!an.noteRes || age >= 0.17)) an.noteRes = classifyNote(an.preN, forced ? L.nPrev : L.nNow, sr, L.anN.fftSize);
  const tr = an.noteRes;
  // corda grossa tocada forte sobe de afinação no ataque: a altura vale pela parte estável (≥ 100 ms)
  const latePitches = an.pitches.filter((f, i) => an.pitchAge[i] >= 0.1);
  const yc = (!forced && latePitches.length >= 3 && yinCluster(latePitches, 3)) || yinCluster(an.pitches, forced ? 2 : 3);
  // Fusão: YIN é a referência; o modelo harmônico do espectro NOVO decide quando o YIN
  // continua preso a uma corda que já soava antes do ataque (arpejo com cordas soltas soando).
  let midi = null, cents = 0, freq = 0;
  const qy = yc ? quantize(yc.freq) : null;
  const tplOk = tr && tr.ok;
  const octEq = (a, b) => a === b || Math.abs(a - b) === 12;
  const ringing = m => L.recent.some(x => octEq(x.midi, m) && an.t0 - x.t0 < 2.5 && an.t0 - x.t0 > 0.04);
  const isLast = m => L.lastNote && octEq(L.lastNote.midi, m);
  const recentNote = m => L.recent.some(x => octEq(x.midi, m) && an.t0 - x.t0 > 0.04);
  const mLevel = metrics(an, forced);
  const noNewLevel = mLevel.susOverBase != null && mLevel.susOverBase < 1.3;
  const replucked = m => { const ss = sinceSame(m, an.t0); return ss != null && ss < 1.0 && !noNewLevel; };
  const br0 = an.bright, darkRatio = br0.length > 1 && br0[0].b > 0 ? br0[br0.length - 1].b / br0[0].b : 1;
  let tplOnly = false;
  // parcela da energia NOVA (pós-ataque) explicada pela nota do YIN: prova de que ela foi tocada agora
  const share = m => (tr && tr.newShare) ? Math.max(tr.newShare[m] || 0, tr.newShare[m - 12] || 0, tr.newShare[m + 12] || 0) : 1;
  const yinIsNew = qy && share(qy.midi) >= 0.55;
  // Verificação dirigida (lições): a série harmônica da nota ESPERADA surgiu na energia nova?
  const ex = EXP(an) && EXP(an).type === 'note' ? EXP(an).midi : null;
  if (ex != null && tr && tr.newShare) {
    // oitava acima só é tolerada nas cordas graves (microfones pequenos perdem a fundamental)
    const cand = [ex].concat(ex < 52 ? [ex + 12] : []).filter(m => tr.newShare[m] != null);
    const sc = m => tr.newShare[m] * (tr.newExpl[m] || 0);
    const bestM = cand.sort((a, b) => sc(b) - sc(a))[0];
    const tcov = bestM != null ? tr.newShare[bestM] : 0, texp = bestM != null ? tr.newExpl[bestM] : 0;
    const otherNew = qy && yinIsNew && !octEq(qy.midi, ex);
    if (!otherNew && tcov >= 0.7 && texp >= 0.3 && an.hfRatio >= 1.8 && darkRatio <= 1.0) {
      // informa a nota REAL: se o YIN confirma a oitava, usa a dele
      midi = qy && octEq(qy.midi, ex) ? qy.midi : ex;
      freq = midiToFreq(midi);
      if (qy && octEq(qy.midi, ex)) cents = qy.cents;
    }
  }
  const directed = midi != null;
  if (directed) { /* decidido pela verificação dirigida */ }
  else if (qy && tplOk && !octEq(qy.midi, tr.midi) && !replucked(qy.midi) && (!yinIsNew || (recentNote(qy.midi) && noNewLevel))) {
    // YIN e modelo harmônico discordam e a nota do YIN não foi tocada agora: ou não trouxe energia nova, ou é
    // de uma corda tocada há pouco e o volume não subiu (tocar aquela corda de novo subiria). O YIN está preso
    // numa corda que já soava (pode ser de vários segundos antes) e o modelo achou a nota NOVA.
    // Exceção: a nota do YIN acabou de ser aceita (< 1 s) e o volume subiu — é a mesma corda tocada de novo,
    // e o modelo pode estar apontando um harmônico dela (ex.: 64 → 83, o 3º harmônico).
    midi = tr.midi; freq = midiToFreq(midi);
  } else if (qy && ringing(qy.midi) && !yinIsNew && !isLast(qy.midi) && !(ex != null && EXP(an).legato && octEq(qy.midi, ex))) {
    return emit('reject', { reason: 'corda anterior ainda soando', t0: an.t0 });
  } else if (qy) {
    midi = qy.midi; cents = qy.cents; freq = yc.freq;
  } else if (tplOk) {
    midi = tr.midi; freq = midiToFreq(midi); tplOnly = true;
  }
  // o som é de corda? (regras puras em js/listener-rules.js; as medidas vão inteiras para o diagnóstico)
  const legatoExpected = EXP(an) && EXP(an).type === 'note' && EXP(an).legato && midi != null && (midi === EXP(an).midi || Math.abs(midi - EXP(an).midi) === 12);
  const m = Object.assign(metrics(an, forced), {
    midi, tplOnly, tplOk: !!(tr && tr.ok), legatoExpected: !!legatoExpected, directed,
    pitchAgree: !!(qy && tr && tr.ok && octEq(qy.midi, tr.midi)),
    sinceSame: sinceSame(midi, an.t0),
    // a nota é a de uma corda que ainda soa e o som não trouxe energia nova dela
    ringingNotNew: !!(qy && midi != null && octEq(midi, qy.midi) && ringing(qy.midi) && !yinIsNew),
    yinStable: !!(yc && yc.dev < 2 && yc.n >= 4), yinDev: yc ? +yc.dev.toFixed(1) : null
  });
  L.curExtra = Object.assign({}, m, { yin: yc ? +freqToMidiF(yc.freq).toFixed(2) : null, tpl: tr && tr.ok ? tr.midi : null });
  const why = RULES.noteVerdict(m);
  if (why) return emit('reject', { reason: why, t0: an.t0 });
  // Corda desafinada: numa lição, até 70¢ da nota esperada ainda é a nota esperada (casa errada = 100¢).
  // A nota passa, e o aluno é avisado para afinar; a compensação global de afinação não é contaminada.
  let detuned = false;
  const mfReal = yc ? freqToMidiF(yc.freq) + L.tuningCents / 100 : null;
  if (ex != null && mfReal != null) {
    for (const target of [ex].concat(ex < 52 ? [ex + 12] : [])) {
      const dev = (mfReal - target) * 100;
      if (Math.abs(dev) <= 70) {
        if (midi !== target || Math.abs(dev) > 35) { midi = target; cents = dev; freq = yc.freq; }
        detuned = Math.abs(dev) > 25;
        break;
      }
    }
  }
  if (Math.abs(cents) > 35 && !detuned && !L.tunerMode) return emit('reject', { reason: `entre notas (${cents.toFixed(0)}¢) — afine o instrumento`, t0: an.t0 });
  if (midi < 38 || midi > 90) return emit('reject', { reason: 'fora da extensão do violão', t0: an.t0 });
  if (L.adaptTuning && cents && Math.abs(cents) <= 35) L.tuningCents = Math.max(-35, Math.min(35, L.tuningCents - cents * 0.08));
  emitNote({ midi, cents, freq, mf: mfReal, detuned, t0: an.t0, legato: false });
}

// ---------------- diagnóstico (para ajustar com dados reais do aluno) ----------------
// segundos desde a última nota aceita igual (ou oitava) a esta; null = nenhuma nos últimos 3 s
function sinceSame(midi, t0) {
  if (midi == null) return null;
  const prev = L.recent.filter(x => (x.midi === midi || Math.abs(x.midi - midi) === 12) && t0 - x.t0 > 0.005);
  return prev.length ? +(t0 - prev[prev.length - 1].t0).toFixed(3) : null;
}

// medidas de um ataque: entram nas regras (js/listener-rules.js) e no diagnóstico, com os mesmos nomes
function metrics(an, forced) {
  const later = an.later || [];
  const sus = later.filter(x => x.age >= 0.08 && x.age <= 0.13);
  const late = later.filter(x => x.age >= 0.15);
  const mean = a => a.reduce((s, x) => s + x.r, 0) / a.length;
  const br = an.bright || [];
  const pk = an.peak || 1e-9;
  return {
    peak: +an.peak.toFixed(4),
    sus: sus.length ? +(mean(sus) / pk).toFixed(3) : null,
    // sustentação / nível que já havia antes do ataque (corda nova soando > o que já soava)
    susOverBase: sus.length && an.base ? +(mean(sus) / an.base).toFixed(2) : null,
    grow: later.length ? +(Math.max(...later.map(x => x.r)) / pk).toFixed(3) : 0,
    late: late.length ? +(mean(late) / pk).toFixed(3) : null,
    sharp: +(Math.max(...an.attackBlocks) / pk).toFixed(3), rr: +an.rmsRatio.toFixed(2), hf: +an.hfRatio.toFixed(2),
    dk: br.length > 1 && br[0].b > 0 ? +(br[br.length - 1].b / br[0].b).toFixed(3) : null, noise: +L.ambient.toFixed(4), onsetNoise: +L.noise.toFixed(4),
    slow: !!an.slow, forced: !!forced
  };
}
function diag(an, result, extra) {
  const rec = Object.assign({ t: +(an.t0 - (L.diagT0 || 0)).toFixed(2), result, expect: EXP(an) ? (EXP(an).type === 'note' ? EXP(an).midi : (EXP(an).chord.name || 'acorde')) : null, owner: L.owner }, metrics(an, extra && extra.forced), extra || {});
  if (an.diagNote) rec.note = an.diagNote;
  rec.at = new Date().toISOString().slice(0, 19);
  L.diag.push(rec);
  if (L.diag.length > DIAG_MAX) L.diag.shift();
  saveDiag();
  emit('diag', rec);
}

// Diagnóstico SEMPRE ativo: guarda as últimas decisões no navegador (sobrevive a recarregar a página)
const DIAG_KEY = 'gp_listener_diag_v1';
const DIAG_MAX = 300;
let diagSaveTimer = null;
function saveDiag() {
  if (diagSaveTimer) return;
  diagSaveTimer = setTimeout(() => {
    diagSaveTimer = null;
    try { localStorage.setItem(DIAG_KEY, JSON.stringify(L.diag)); } catch (e) { /* armazenamento cheio/bloqueado */ }
  }, 400);
}
function loadDiag() {
  try { const d = JSON.parse(localStorage.getItem(DIAG_KEY) || '[]'); if (Array.isArray(d)) L.diag = d.slice(-DIAG_MAX); } catch (e) { /* ignora */ }
}

// ---------- painel de diagnóstico ao vivo (Jornada, afinador, Laboratório, Professor) ----------
const N12 = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const mName = m => (typeof m === 'number' ? N12[m % 12] + (Math.floor(m / 12) - 1) : m);
const panels = new Set();
function diagRow(r) {
  const nm = r.result.match(/^nota (\d+)/);
  const played = nm ? +nm[1] : null;
  const wrongNote = played != null && typeof r.expect === 'number' && !(played === r.expect || (r.expect < 52 && played === r.expect + 12));
  const kind = wrongNote || /errado/.test(r.result) ? 'warn' : /^nota|acorde ok/.test(r.result) ? 'ok' : 'muted';
  const res = played != null ? `nota ${mName(played)}${wrongNote ? ` ≠ esperado ${mName(r.expect)}` : ''}` : r.result;
  const m = [`pico ${r.peak}`, `sust ${r.sus}`, `cresc ${r.grow}`, `ataque ${r.sharp}`, `palheta ${r.hf}`, r.dk != null ? `timbre ${r.dk}` : null,
    r.yin != null ? `yin ${mName(Math.round(r.yin))}` : null, r.expect != null ? `esperado ${mName(r.expect)}` : null, r.note || null].filter(Boolean).join(' · ');
  return `<li class="gp-d-${kind}"><b>${res}</b><small>${m}</small></li>`;
}
function renderPanel(p) {
  if (!document.body.contains(p.el)) { panels.delete(p); return; }
  const rows = L.diag.filter(r => !p.owner || !r.owner || r.owner === p.owner || (p.owner === 'journey' && r.owner === 'tuner')).slice(-p.rows).reverse();
  const ul = p.el.querySelector('ul');
  if (ul) ul.innerHTML = rows.map(diagRow).join('') || '<li class="gp-d-muted"><small>Toque uma corda: cada som ouvido aparece aqui com as medidas da escuta.</small></li>';
}
function mountDiagPanel(el, owner, rows) {
  if (!el) return;
  el.classList.add('gp-diag');
  el.innerHTML = `<div class="gp-diag-head"><span><i class="fa-solid fa-stethoscope"></i> Diagnóstico da escuta <em>sempre ativo</em></span>
    <button type="button" class="gp-diag-copy" title="Copia as últimas ${DIAG_MAX} decisões com todas as medidas">Copiar</button></div><ul></ul>`;
  el.querySelector('.gp-diag-copy').onclick = e => copyDiagnostics(e.currentTarget);
  const p = { el, owner: owner || null, rows: rows || 5 };
  panels.add(p);
  renderPanel(p);
}
async function copyDiagnostics(btn) {
  const txt = window.GPListener.getDiagnostics();
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e2) { /* sem clipboard */ }
    ta.remove();
  }
  if (btn) { const old = btn.textContent; btn.textContent = ok ? 'Copiado ✓' : 'Falhou'; setTimeout(() => { btn.textContent = old; }, 1800); }
  return ok;
}
on('diag', () => panels.forEach(renderPanel));

function emitNote(d) {
  // evita duplicar a mesma nota (ex.: ligado detectado e depois o ataque do mesmo martelo)
  if (L.lastNote && L.lastNote.midi === d.midi && Math.abs(d.t0 - L.lastNote.t0) < 0.09) return;
  L.lastNote = { midi: d.midi, t0: d.t0, at: L.ctx ? L.ctx.currentTime : d.t0 };
  L.recent.push({ midi: d.midi, t0: d.t0 });
  L.recent = L.recent.filter(x => d.t0 - x.t0 < 3);
  emit('note', d);
}

// Hammer-on / pull-off: troca de altura numa corda que já está soando, sem novo ataque.
function legatoFrame(now, sr, lastR) {
  const ex = L.expect;
  if (!ex || ex.type !== 'note' || !ex.legato || !L.lastNote) { L.leg.count = 0; L.leg.t = null; return; }
  if (now - L.lastNote.at > 2 || lastR < Math.max(L.noise * 4, 0.0012)) { L.leg.count = 0; L.leg.t = null; return; }
  const p = yin(L.tBuf, sr);
  if (!p || p.clarity < 0.75) { L.leg.count = 0; L.leg.t = null; return; }
  const q = quantize(p.freq);
  // t: quando a nova altura apareceu (com a página travada, "agora" chega atrasado)
  if (q.midi === L.leg.midi) { L.leg.count++; if (L.leg.t == null) L.leg.t = Math.min(now, (L.lastBlockT > 0 ? L.lastBlockT : now)); } else L.leg = { midi: q.midi, count: 1, f: p.freq, t: Math.min(now, (L.lastBlockT > 0 ? L.lastBlockT : now)) };
  const target = ex.midi;
  const isTarget = q.midi === target || Math.abs(q.midi - target) === 12;
  if (isTarget && q.midi !== L.lastNote.midi && L.leg.count >= 3 && Math.abs(q.cents) <= 35) {
    const t0 = (L.leg.t != null ? L.leg.t : now) - 0.05;
    L.leg.count = 0; L.leg.t = null;
    emitNote({ midi: q.midi, cents: q.cents, freq: p.freq, t0, legato: true });
  }
}

// "brilho": energia da 1ª diferença / energia (cresce com harmônicos agudos)
function brightness(x) {
  let e = 0, h = 0;
  for (let i = x.length - 1024; i < x.length; i++) { e += x[i] * x[i]; const d = x[i] - x[i - 1]; h += d * d; }
  return e > 0 ? h / e : 0;
}

function yinCluster(freqs, minN) {
  if (!freqs || freqs.length < minN) return null;
  const ms = freqs.map(freqToMidiF).sort((a, b) => a - b);
  const med = ms[Math.floor(ms.length / 2)];
  const cl = ms.filter(x => Math.abs(x - med) * 100 <= 25);
  if (cl.length < minN || cl.length < ms.length * 0.6) return null;
  const mean = cl.reduce((a, b) => a + b, 0) / cl.length;
  const dev = Math.sqrt(cl.reduce((a, b) => a + (b - mean) * (b - mean), 0) / cl.length) * 100;
  return { freq: midiToFreq(mean), dev, n: cl.length };
}

function quantize(freq) {
  const mf = freqToMidiF(freq) + L.tuningCents / 100;
  const midi = Math.round(mf);
  return { midi, cents: (mf - midi) * 100 };
}

// ---------------- acordes ----------------
// Cada acorde do site prevê os parciais (h = 1..6) de cada corda tocada; o acorde
// esperado só "bate" se explicar o som melhor que TODOS os outros (Em × E, D × Dm…).
function chordModel(ch, tune) {
  const parts = [], fund = [];
  const tun = ch.tuning || BASE_MIDI;
  ch.frets.forEach((f, s) => {
    if (f < 0) return;
    const f0 = midiToFreq(tun[s] + f) * tune;
    fund.push(f0);
    for (let h = 1; h <= 6; h++) parts.push(f0 * h);
  });
  return { parts, fund };
}
const near = (a, b, c) => Math.abs(1200 * Math.log2(a / b)) <= c;

function scoreChord(ch, peaks, totalA, tune, lowObs) {
  const m = chordModel(ch, tune);
  let expl = 0;
  peaks.forEach(p => { if (m.parts.some(q => near(p.f, q, 25))) expl += p.a; });
  // cordas abaixo do som mais grave que o microfone captou não contam (microfone de notebook corta graves):
  // vale para o acorde esperado e para os rivais, então a comparação continua justa
  let funds = m.fund.filter(f0 => f0 >= lowObs * 0.85);
  if (funds.length < 2) funds = m.fund;
  let cov = 0;
  // presença de cada corda: fundamental, 2º ou 3º harmônico (o 4º gera coincidências entre acordes, ex.: E × E(#5))
  funds.forEach(f0 => { if (peaks.some(p => [1, 2, 3].some(h => near(p.f, h * f0, 25)))) cov++; });
  const e = expl / totalA, c = funds.length ? cov / funds.length : 0;
  return { expl: e, cov: c, score: e * c };
}

function evaluateChord(chord, preDb, nowDb, sr, fftSize) {
  if (!chord || !nowDb) return { kind: 'none' };
  // limiar de pico 12× a mediana (≈11 dB): o ataque de uma batida espalha energia por toda a faixa e, com 40×,
  // as cordas graves (35 dB acima do que soava antes) ficavam de fora e o E empatava com o E7. Picos fracos
  // continuam sem peso: só entram na conta os de pelo menos 5% do mais forte
  const { peaks } = newPeaks(preDb, nowDb, sr, fftSize, 75, 2000, 12);
  if (peaks.length < 3) return { kind: 'none', peaks: peaks.length };
  const maxA = Math.max(...peaks.map(p => p.a));
  const strong = peaks.filter(p => p.a >= maxA * 0.05);
  const totalA = strong.reduce((a, p) => a + p.a, 0);
  const tune = Math.pow(2, -L.tuningCents / 1200);
  // som mais grave realmente captado (inclui picos fracos: a fundamental grave costuma sair fraca)
  const lowObs = Math.min(...peaks.filter(p => p.a >= maxA * 0.02).map(p => p.f));
  const target = scoreChord(chord, strong, totalA, tune, lowObs);
  const sameShape = c => c.frets.join(',') === chord.frets.join(',');
  let best = null;
  (window.CHORDS || []).forEach(c => {
    if (c.id === chord.id || sameShape(c)) return;
    const sc = scoreChord(c, strong, totalA, tune, lowObs);
    if (!best || sc.score > best.score) best = Object.assign({ name: c.name, id: c.id }, sc);
  });
  const nStrings = chord.frets.filter(f => f >= 0).length;
  const info = {
    expl: +target.expl.toFixed(2), cov: +target.cov.toFixed(2), score: +target.score.toFixed(2),
    rival: best ? best.name : null, rivalScore: best ? +best.score.toFixed(2) : 0, peaks: strong.length
  };
  let beatsRivals = !best || target.score >= best.score * 1.02;
  // Empate técnico (ex.: E × E7 diferem em uma corda): desempata pela evidência das notas EXCLUSIVAS de cada um.
  // O esperado só vence se a nota que só ele tem soar claramente mais forte que a que só o rival tem.
  if (!beatsRivals && best && target.score >= best.score * 0.97) {
    const rivalCh = (window.CHORDS || []).find(c => c.id === best.id);
    const notesOf = c => new Set(c.frets.map((f, s) => f >= 0 ? (c.tuning || BASE_MIDI)[s] + f : null).filter(x => x != null));
    if (rivalCh) {
      const tN = notesOf(chord), rN = notesOf(rivalCh);
      const evid = notes => [...notes].reduce((acc, m) => {
        const f0 = midiToFreq(m) * tune;
        return acc + Math.max(0, ...strong.filter(p => near(p.f, f0, 25)).map(p => p.a));
      }, 0);
      const tOnly = new Set([...tN].filter(m => !rN.has(m))), rOnly = new Set([...rN].filter(m => !tN.has(m)));
      const te = evid(tOnly), re = evid(rOnly);
      info.tieBreak = { alvo: +te.toFixed(4), rival: +re.toFixed(4) };
      if (te > 0 && te >= re * 1.5) beatsRivals = true;
    }
  }
  // formas de 2 cordas (double stops) precisam das duas cordas; acordes cheios toleram 1 corda fraca
  const minCov = nStrings <= 3 ? 0.99 : nStrings >= 5 ? (nStrings - 2) / nStrings - 0.01 : 0.74;
  if (target.expl >= 0.65 && target.cov >= minCov && beatsRivals) return Object.assign({ kind: 'match' }, info);
  if (strong.length >= 4) return Object.assign({ kind: 'wrong', heard: best && best.score > target.score ? best.name : null }, info);
  return Object.assign({ kind: 'none' }, info);
}

// ---------------- API pública ----------------
loadDiag();
window.GPListener = {
  start, stop, on,
  isRunning: () => L.running,
  getEngine: () => L.engine,
  setOwner(o) { L.owner = o; L.an = null; },
  getOwner: () => L.owner,
  expectNote(midi, opts) { L.expect = { type: 'note', midi, legato: !!(opts && opts.legato) }; },
  expectChord(chord) { L.expect = chord ? { type: 'chord', chord } : null; L.an = null; },
  clearExpectation() { L.expect = null; },
  setContinuousPitch(v) { L.continuousPitch = !!v; },
  setAdaptTuning(v) { L.adaptTuning = !!v; },
  // afinador: aceita notas fora do centro (é justamente o que o aluno precisa ver para afinar)
  setTunerMode(v) { L.tunerMode = !!v; },
  getNoise: () => L.noise,
  getAmbient: () => L.ambient,
  getTuningCents: () => L.tuningCents,
  mountDiagPanel, copyDiagnostics,
  clearDiagnostics() { L.diag = []; saveDiag(); panels.forEach(renderPanel); },
  getDiagnostics() {
    const A = window.GPAudio, ctx = A && A.getContext && A.getContext();
    return JSON.stringify({ app: 'GuitarPulse StringListener v2.3', engine: L.engine, sampleRate: ctx ? ctx.sampleRate : null, noise: +L.noise.toFixed(4), ambient: +L.ambient.toFixed(4), tuningCents: +L.tuningCents.toFixed(1), ua: navigator.userAgent.replace(/\s+/g, ' ').slice(0, 120), legenda: 'pico=volume do ataque; sust=volume 80–130ms/pico; cresc=máximo depois/pico; ataque=rapidez (1=instantâneo); palheta=rajada de agudos; timbre=brilho final/inicial (<1 escurece)', decisions: L.diag }, null, 1);
  },
  // mesma nota, ou uma oitava acima em notas graves (fundamental fraca em microfones pequenos)
  matches(played, target) { return played === target || (target < 52 && played === target + 12); },
  setTuningCents(c) { L.tuningCents = Math.max(-35, Math.min(35, +c || 0)); },
  // exposto para testes
  _yin: yin,
  _classifyNote: classifyNote,
  _evaluateChord: evaluateChord
};

})();
