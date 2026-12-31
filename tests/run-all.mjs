// GuitarPulse — bateria de testes de ponta a ponta (escuta por microfone + interface).
//
// Uso:
//   cd tests && npm install && npx playwright install chromium
//   python3 -m pip install -r requirements.txt
//   node run-all.mjs                       # sobe um servidor local na raiz do projeto
//   node run-all.mjs --url https://guitarpulse-smoky.vercel.app   # valida o site publicado
//   node run-all.mjs --only notas,acordes  # roda só alguns grupos
//
// O "microfone" é um WAV sintetizado (tests/audio/generate.py) entregue ao Chromium como
// dispositivo de captura falso. Cada grupo tem um critério de aprovação explícito.
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { compareSnapshot } from './snapshot.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const AUDIO = path.join(HERE, '.audio');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = (opt('--only') || '').split(',').filter(Boolean);
const PY = process.env.PYTHON || 'python3';
const CONCURRENCY = +(opt('--jobs') || 4);

// ---------------- preparação ----------------
function generateAudio() {
  if (fs.existsSync(path.join(AUDIO, 'lab_strings.wav')) && !args.includes('--regen')) return;
  console.log('• gerando áudios de teste…');
  const r = spawnSync(PY, [path.join(HERE, 'audio', 'generate.py'), AUDIO], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('Falha ao gerar áudio (precisa de numpy e scipy: pip install -r tests/requirements.txt)'); process.exit(2); }
}
const freePort = () => new Promise(res => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => res(p)); }); });
async function startServer() {
  const port = await freePort();
  const proc = spawn(PY, ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/index.html`); if (r.ok) return { url: `http://127.0.0.1:${port}`, proc }; } catch (e) { /* subindo */ }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('servidor local não subiu');
}
// cópia de um WAV PCM de 16 bits com o volume multiplicado (ex.: guitarra longe do microfone), mais o ruído
// de uma sala de verdade (rms ≈ 0,0012 antes do ganho do Laboratório, medido pelo microfone de um notebook)
function quietCopy(src, dst, gain, roomRms = 0.0012) {
  const out = path.join(AUDIO, dst);
  if (fs.existsSync(out)) return dst;
  const b = Buffer.from(fs.readFileSync(path.join(AUDIO, src)));
  const data = b.indexOf('data') + 8;
  let seed = 12345, lp = 0;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296) * 2 - 1;
  for (let i = data; i + 1 < b.length; i += 2) {
    lp = lp * 0.6 + rnd() * 0.4; // ruído um pouco grave, como o de uma sala
    const v = b.readInt16LE(i) * gain + lp * roomRms * 3.3 * 32767;
    b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v))), i);
  }
  fs.writeFileSync(out, b);
  return dst;
}
const truth = name => JSON.parse(fs.readFileSync(path.join(AUDIO, name), 'utf8'));
// o site pede um perfil ("Quem está tocando?"); os testes entram com um perfil fixo
const LOGIN = () => { if (!localStorage.getItem('gp_profiles_v1')) localStorage.setItem('gp_profiles_v1', JSON.stringify({ active: 'ptest', list: [{ id: 'ptest', name: 'Teste', color: '#007aff', created: 0 }] })); };

// ---------------- áudio que chegou à página ----------------
// Sob carga, o microfone falso do Chromium às vezes perde um trecho do arquivo: o que vem depois chega
// adiantado em relação ao relógio do áudio, e o teste confundiria isso com erro da escuta. Um gravador leve
// guarda o volume de cada bloco de 128 amostras que chegou à página; comparado com o arquivo, mostra o salto.
const RECORDER = () => {
  window.__rec = null;
  window.__recordInput = async ctx => {
    const input = window.GPAudio && GPAudio.getInputNode && GPAudio.getInputNode();
    if (!input || !ctx.audioWorklet) return;
    const code = `class R extends AudioWorkletProcessor { constructor(){ super(); this.b = []; }
      process(i) { const x = i[0] && i[0][0]; let s = 0; if (x) for (let k = 0; k < x.length; k++) s += x[k] * x[k];
        this.b.push(x ? Math.sqrt(s / x.length) : 0); if (this.b.length >= 128) { this.port.postMessage(this.b); this.b = []; } return true; } }
      registerProcessor('gp-test-rec', R);`;
    try {
      await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
      const node = new AudioWorkletNode(ctx, 'gp-test-rec');
      const rec = window.__rec = { sr: ctx.sampleRate, env: [] };
      node.port.onmessage = e => { for (const v of e.data) rec.env.push(v); };
      input.connect(node);
      const mute = ctx.createGain(); mute.gain.value = 0; node.connect(mute).connect(ctx.destination);
    } catch (e) { window.__rec = null; }
  };
};
const wavEnvCache = {};
function wavEnvelope(wav, sr) {
  const key = wav + '@' + sr;
  if (wavEnvCache[key]) return wavEnvCache[key];
  const b = fs.readFileSync(path.join(AUDIO, wav));
  const fileSr = b.readUInt32LE(24), data = b.indexOf('data') + 8, n = (b.length - data) >> 1;
  const step = 128 * fileSr / sr, out = [];
  for (let i = 0; Math.floor(i + step) <= n; i += step) {
    const a = Math.floor(i), z = Math.floor(i + step);
    let s = 0; for (let k = a; k < z; k++) { const v = b.readInt16LE(data + 2 * k) / 32767; s += v * v; }
    out.push(Math.sqrt(s / Math.max(1, z - a)));
  }
  return (wavEnvCache[key] = out);
}
// atraso do conteúdo (s) em janelas de 1 s; salto = maior mudança desse atraso entre janelas vizinhas
function audioJump(rec, wav) {
  if (!rec || !rec.env || rec.env.length < 400) return null;
  const ref = wavEnvelope(wav, rec.sr), env = rec.env, W = Math.round(rec.sr / 128), blk = 128 / rec.sr;
  const loud = Math.max(...ref) * 0.05;
  // atraso inicial: o 1º som forte da página × o 1º som forte do arquivo que vem depois do início da gravação
  const e0 = env.findIndex(v => v > loud);
  if (e0 < 0) return null;
  let base = null, bestC = -1;
  for (let lag = -1700; lag <= 200; lag++) {
    const a = e0 - lag; if (a < 0 || a + W > ref.length) continue;
    let num = 0, pe = 0, pr = 0;
    for (let k = 0; k < W && e0 + k < env.length; k++) { const x = env[e0 + k], y = ref[a + k]; num += x * y; pe += x * x; pr += y * y; }
    const c = num / (Math.sqrt(pe * pr) || 1);
    if (c > bestC) { bestC = c; base = lag; }
  }
  // depois, em cada janela, só deslocamentos até 0,7 s em torno dele (notas repetidas a cada 1 s não confundem)
  const R = Math.round(0.7 / blk), lags = [];
  for (let w = 0; w + W <= env.length; w += W) {
    let mx = 0; for (let k = w; k < w + W; k++) mx = Math.max(mx, env[k]);
    if (mx < loud * 0.5) continue;
    const cs = [];
    for (let lag = base - R; lag <= base + R; lag++) {
      const a = w - lag; if (a < 0 || a + W > ref.length) continue;
      let num = 0, pe = 0, pr = 0;
      for (let k = 0; k < W; k++) { const x = env[w + k], y = ref[a + k]; num += x * y; pe += x * x; pr += y * y; }
      cs.push([lag, num / (Math.sqrt(pe * pr) || 1)]);
    }
    if (!cs.length) continue;
    const [bl, best] = cs.reduce((m, x) => (x[1] > m[1] ? x : m));
    // só janelas inconfundíveis: nenhum outro deslocamento (a mais de 0,1 s) casa quase tão bem
    const far = Math.max(-1, ...cs.filter(x => Math.abs(x[0] - bl) * blk > 0.1).map(x => x[1]));
    if (best > 0.9 && best - far > 0.04) lags.push({ t: w * blk, lag: bl * blk });
  }
  if (lags.length < 3) return null;
  // mediana de 3 vizinhas: janela só com a cauda de uma nota casa com qualquer deslocamento (ponto solto);
  // um salto de verdade continua nas janelas seguintes. Nas pontas a janela só vale se concordar com a vizinha.
  const med3 = lags.map((x, i) => {
    if (i === 0 || i === lags.length - 1) { const nb = lags[i === 0 ? 1 : i - 1].lag; return Math.abs(x.lag - nb) <= 0.05 ? { t: x.t, lag: x.lag } : null; }
    const v = [lags[i - 1].lag, x.lag, lags[i + 1].lag].sort((a, b) => a - b); return { t: x.t, lag: v[1] };
  }).filter(Boolean);
  let worst = { by: 0, at: 0 };
  for (let i = 1; i < med3.length; i++) { const by = med3[i].lag - med3[i - 1].lag; if (Math.abs(by) > Math.abs(worst.by)) worst = { by, at: med3[i].t }; }
  return { by: +worst.by.toFixed(3), at: +worst.at.toFixed(1), windows: lags.length, _lags: process.env.JUMPLOG === '2' ? lags.map(x => x.t.toFixed(0) + ':' + x.lag.toFixed(2)).join(' ') : undefined };
}

// ---------------- navegador ----------------
async function withPage(BASE, { wav, settings, loop = false }, fn) {
  const a = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'];
  if (wav) a.push(`--use-file-for-fake-audio-capture=${path.join(AUDIO, wav)}${loop ? '' : '%noloop'}`);
  const browser = await chromium.launch({ args: a });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.addInitScript(LOGIN);
  await page.addInitScript(RECORDER);
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
  page.on('dialog', d => { errors.push('dialog: ' + d.message()); d.dismiss(); });
  if (settings) await page.addInitScript(s => localStorage.setItem('gp_journey_v1_settings', JSON.stringify(s)), settings);
  await page.goto(BASE + '/index.html?t=' + Date.now(), { waitUntil: 'load' });
  // o site só está pronto quando todos os módulos se registraram (na rede real os scripts podem chegar depois)
  await page.waitForFunction(() => window.GPListener && window.GPAudio && window.GPCore && window.GPActions && window.CHORDS, null, { timeout: 30000 });
  try { return await fn(page, errors); } finally { await browser.close(); }
}

// escuta "pura": registra eventos do StringListener; opcionalmente acompanha um gabarito como numa lição
// jank: trava a página (ms) a cada 400 ms, como um computador lento ou uma aba pesada
// noWorklet: força o motor de reserva (laço por quadro de tela), para comparação
// noFrames: sem quadros de tela depois de ligar a escuta, como numa aba em segundo plano
// slowWorklet: o módulo do worklet chega atrasado (ms), como numa rede lenta
// hold: [{t, midi}] a nota esperada muda só pelo tempo (pior caso: a próxima nota da lição é igual)
// Se o áudio que chegou à página pulou (o navegador perdeu um trecho do arquivo sob carga), a rodada não
// mede a escuta: é refeita (até 2 vezes) e o relatório avisa. Com áudio contínuo, nada muda.
const audioGlitches = [];
async function listen(BASE, wav, seconds, opts = {}) {
  let r;
  for (let attempt = 0; attempt < 3; attempt++) {
    r = await listenOnce(BASE, wav, seconds, opts);
    if (!r.jump || Math.abs(r.jump.by) < 0.1) return r;
    const what = `${wav}${opts.jank ? ' (página travando)' : ''}${opts.chord ? ' ' + opts.chord : ''}`;
    audioGlitches.push(`${what}: o navegador perdeu ${Math.abs(r.jump.by).toFixed(2)} s de áudio em ${r.jump.at} s${attempt < 2 ? ' — refeito' : ''}`);
  }
  return r;
}
async function listenOnce(BASE, wav, seconds, { chord = null, sequence = null, hold = null, jank = 0, noWorklet = false, noFrames = false, slowWorklet = 0 } = {}) {
  return withPage(BASE, { wav }, async (page, errors) => {
    await page.evaluate(async ({ chord, sequence, hold, jank, noWorklet, noFrames, slowWorklet }) => {
      if (noWorklet) window.AudioWorkletNode = undefined;
      if (slowWorklet) {
        const add = AudioWorklet.prototype.addModule;
        AudioWorklet.prototype.addModule = function (...a) { return new Promise(r => setTimeout(r, slowWorklet)).then(() => add.apply(this, a)); };
      }
      window.__ev = [];
      const GL = window.GPListener;
      ['note', 'chord', 'reject'].forEach(k => GL.on(k, d => window.__ev.push({ k, t: d.t0 - window.__c0, d: { midi: d.midi, cents: d.cents, match: d.match, heard: d.heard, reason: d.reason } })));
      await GL.start('test');
      const ctx = GPAudio.getContext();
      window.__c0 = ctx.currentTime;
      window.__recordInput(ctx); // sem esperar: o gravador não pode atrasar o teste (ex.: worklet lento)
      if (noFrames) {
        for (let i = 0; i < 100 && GL.getEngine() !== 'worklet'; i++) await new Promise(r => setTimeout(r, 10));
        window.requestAnimationFrame = () => 0;
      }
      window.__nmax = { ambient: 0, onset: 0 };
      setInterval(() => {
        if (ctx.currentTime - window.__c0 < 1.0) return; // depois do aquecimento
        if (GL.getAmbient) window.__nmax.ambient = Math.max(window.__nmax.ambient, GL.getAmbient());
        window.__nmax.onset = Math.max(window.__nmax.onset, GL.getNoise());
      }, 50);
      if (jank) setInterval(() => { const t = performance.now(); while (performance.now() - t < jank); }, 400);
      if (chord) GL.expectChord(CHORDS.find(c => c.id === chord));
      if (hold) {
        let k = -1;
        setInterval(() => {
          const now = ctx.currentTime - window.__c0;
          while (hold[k + 1] && now > hold[k + 1].t - 0.6) { k++; GL.expectNote(hold[k].midi); }
        }, 10);
      }
      // como numa lição no Modo Ritmo: a nota esperada avança quando é tocada ou quando a janela dela passa
      if (sequence) {
        let i = 0;
        const ok = (p, t) => p === t || (t < 52 && p === t + 12);
        const set = () => { if (sequence[i]) GL.expectNote(sequence[i].midi, { legato: sequence[i].kind === 'legato' }); else GL.clearExpectation(); };
        GL.on('note', d => { if (sequence[i] && ok(d.midi, sequence[i].midi)) { i++; set(); } });
        set();
        setInterval(() => {
          const now = ctx.currentTime - window.__c0;
          let moved = false;
          while (sequence[i] && now > sequence[i].t + 0.35) { i++; moved = true; }
          if (moved) set();
        }, 10);
      }
    }, { chord, sequence, hold, jank, noWorklet, noFrames, slowWorklet });
    await page.waitForTimeout(seconds * 1000);
    const ev = await page.evaluate(() => window.__ev);
    const jump = audioJump(await page.evaluate(() => window.__rec), wav);
    if (process.env.JUMPLOG) console.log(`  · áudio recebido ${wav}: ${jump ? `maior salto ${jump.by} s em ${jump.at} s (${jump.windows} janelas)` : 'sem medida'}`);
    const engine = await page.evaluate(() => GPListener.getEngine());
    const noise = await page.evaluate(() => window.__nmax);
    if (process.env.DUMP) {
      const tag = `${wav}${chord ? '_' + chord : ''}${jank ? '_jank' + jank : ''}${noFrames ? '_semquadros' : ''}${slowWorklet ? '_wlLento' : ''}`;
      fs.writeFileSync(path.join(AUDIO, `eventos_${tag}.json`), JSON.stringify(ev));
      fs.writeFileSync(path.join(AUDIO, `diagnostico_${tag}.json`), await page.evaluate(() => GPListener.getDiagnostics()));
    }
    return { ev, errors, engine, noise, jump };
  });
}

// Laboratório de verdade (aba Treinador): seleciona cada acorde do plano na hora certa e registra as
// cordas marcadas "Identificada!" e os acordes completos ("perfeição"), por trecho do plano
async function labRun(BASE, wav, mode, plan, seconds, lastWindow = 2.4) {
  return withPage(BASE, { wav }, async (page, errors) => {
    await page.evaluate(async ({ mode, plan, lastWindow }) => {
      window.__ev = []; window.__verify = []; window.__done = []; window.__quiet = [];
      const GL = window.GPListener;
      GL.on('note', d => window.__ev.push({ k: 'note', t: d.t0 - window.__c0, d: { midi: d.midi } }));
      showTab('treinador');
      GPActions.call('setDetectionMode', mode);
      selectChord(plan[0].chord);
      await GPActions.call('toggleListening');
      const ctx = GPAudio.getContext();
      window.__c0 = ctx.currentTime;
      let seg = 0;
      const seen = new Set();
      const banner = document.getElementById('status-banner');
      let lastTxt = banner.textContent;
      setInterval(() => {
        const now = ctx.currentTime - window.__c0;
        while (plan[seg + 1] && now > plan[seg + 1].at) { seg++; seen.clear(); selectChord(plan[seg].chord); }
        for (let i = 0; i < 6; i++) {
          const b = document.getElementById('verify-badge-' + i);
          if (b && b.classList.contains('active') && !seen.has(i)) { seen.add(i); window.__verify.push({ t: now, s: i, seg }); }
        }
        // o "seg" depois do último item do plano conta como trecho de ruído (plan.length)
        const k = plan[seg + 1] || now < plan[seg].at + lastWindow ? seg : plan.length;
        // só a passagem para "perfeição" conta (a mensagem fica na tela por alguns segundos)
        const txt = banner.textContent;
        if (txt !== lastTxt && /perfeição/.test(txt) && !window.__done.includes(k)) window.__done.push(k);
        if (txt !== lastTxt && /Som muito baixo/.test(txt)) window.__quiet.push(+now.toFixed(2));
        lastTxt = txt;
      }, 25);
    }, { mode, plan, lastWindow });
    await page.waitForTimeout(seconds * 1000);
    return Object.assign(await page.evaluate(() => ({ ev: window.__ev, verify: window.__verify, done: window.__done, quiet: window.__quiet,
      saved: JSON.parse(localStorage.getItem('gp_lab_v1') || '{}'), hist: GPHistory.all().filter(e => e.type === 'chord').map(e => e.id) })), { errors });
  });
}

// ---------------- pontuação ----------------
const matches = (played, target) => played === target || (target < 52 && played === target + 12);
// Alinhamento de tempo: o "microfone falso" começa um pouco antes/depois do marco zero da página
// (varia com a carga da máquina). Procura o deslocamento que mais casa eventos com o gabarito.
function alignOffset(ev, gab, tol) {
  const notes = ev.filter(e => e.k === 'note' || e.k === 'chord');
  const ts = gab.filter(x => x.kind !== 'junk').map(x => x.t);
  let best = 0, bestN = -1;
  for (let off = -1.5; off <= 1.5; off += 0.005) {
    let n = 0;
    for (const t of ts) if (notes.some(e => Math.abs(e.t - off - t) < tol)) n++;
    if (n > bestN || (n === bestN && Math.abs(off) < Math.abs(best))) { bestN = n; best = off; }
  }
  return best;
}
function scoreNotes(evRaw, gab, tol) {
  const off = alignOffset(evRaw, gab, tol);
  const ev = evRaw.map(e => Object.assign({}, e, { t: e.t - off }));
  const notes = ev.filter(e => e.k === 'note');
  const used = new Set();
  const groups = {};
  for (const tr of gab) {
    if (tr.kind === 'junk') continue;
    const g = groups[tr.label || 'notas'] = groups[tr.label || 'notas'] || { ok: 0, n: 0 };
    g.n++;
    let bi = -1, bd = 1e9;
    // ligado (hammer-on/pull-off) é reconhecido pela troca de altura ~50 ms depois: janela maior
    const tl = tr.kind === 'legato' ? Math.max(tol, 0.12) : tol;
    notes.forEach((e, i) => { const d = Math.abs(e.t - tr.t); if (!used.has(i) && d < tl && d < bd) { bd = d; bi = i; } });
    if (bi < 0) continue;
    used.add(bi);
    if (matches(notes[bi].d.midi, tr.midi)) g.ok++;
  }
  const fp = notes.filter((e, i) => !used.has(i)).length;
  return { groups, fp };
}

const results = [];
function check(group, name, ok, detail) {
  results.push({ group, name, ok, detail });
  console.log(`${ok ? '  ✓' : '  ✗'} [${group}] ${name}${detail ? ' — ' + detail : ''}`);
}

// ---------------- grupos de teste ----------------
const GROUPS = {
  // retrato do conteúdo: reorganizações não podem mudar textos, tablaturas, estrutura, estilos ou ações
  async conteudo(BASE) {
    // acordes: cada casa toca a nota da fórmula (a escuta e o classificador de acordes usam essas casas)
    const ch = spawnSync(process.execPath, [path.join(HERE, 'check-chords.cjs')], { encoding: 'utf8' });
    check('conteúdo', 'acordes de data/chords.js: notas, dedos, pestana e diagrama conferem com as casas', ch.status === 0, (ch.stdout || ch.stderr || '').trim().split('\n').slice(-3).join(' | '));
    const diffs = await compareSnapshot(BASE);
    check('conteúdo', 'menu e 7 abas idênticos à referência (textos, tablaturas, estrutura, estilos, ações)', !diffs.length,
      diffs.map(d => `${d.id}: ${d.detail}`).join(' | '));
  },
  async notas(BASE) {
    for (const wav of ['notes.wav', 'notes_laptop.wav']) {
      const { ev, errors } = await listen(BASE, wav, 21);
      const s = scoreNotes(ev, truth('notes_truth.json'), 0.1);
      const g = s.groups.notas;
      check('notas', `${wav}: 11 notas reconhecidas`, g.ok === g.n, `${g.ok}/${g.n}`);
      check('notas', `${wav}: voz, fala, palmas, clique, assobio, batida ignorados`, s.fp === 0, `${s.fp} falso(s) positivo(s)`);
      check('notas', `${wav}: sem erros no console`, !errors.length, errors.join(' | '));
    }
    // a escuta roda no processo de áudio: a página travando não pode fazer perder notas
    const { ev, engine } = await listen(BASE, 'notes.wav', 21, { jank: 250 });
    const s = scoreNotes(ev, truth('notes_truth.json'), 0.1);
    check('notas', 'motor de escuta no processo de áudio (AudioWorklet)', engine === 'worklet', engine);
    check('notas', 'página travando 250 ms a cada 0,4 s: 11 notas e nenhum falso positivo', s.groups.notas.ok === s.groups.notas.n && s.fp === 0,
      `${s.groups.notas.ok}/${s.groups.notas.n}, ${s.fp} falso(s) positivo(s)`);
    const bg = await listen(BASE, 'notes.wav', 21, { noFrames: true });
    const sb = scoreNotes(bg.ev, truth('notes_truth.json'), 0.1);
    check('notas', 'sem quadros de tela (aba em segundo plano): 11 notas e nenhum falso positivo', sb.groups.notas.ok === sb.groups.notas.n && sb.fp === 0,
      `${sb.groups.notas.ok}/${sb.groups.notas.n}, ${sb.fp} falso(s) positivo(s)`);
    // a escuta não espera o worklet: começa pelo quadro de tela e troca de motor quando ele chega
    const sl = await listen(BASE, 'notes.wav', 21, { slowWorklet: 1500 });
    const ss = scoreNotes(sl.ev, truth('notes_truth.json'), 0.1);
    check('notas', 'worklet chegando 1,5 s atrasado: 11 notas (inclusive a 1ª), nenhum falso positivo, troca para o worklet',
      ss.groups.notas.ok === ss.groups.notas.n && ss.fp === 0 && sl.engine === 'worklet',
      `${ss.groups.notas.ok}/${ss.groups.notas.n}, ${ss.fp} falso(s) positivo(s), motor ${sl.engine}`);
  },
  // decisões reais de alunos (diagnóstico copiado do site) reproduzidas nas regras puras
  async reais() {
    const { replayReal } = await import('./rules.mjs');
    const { corda, nao } = replayReal();
    const bad = x => `${x.r.sessao} ${x.r.t}: ${x.why || 'aceita'}`;
    check('reais', 'toques reais de corda aceitos (inclusive corda grave tocada com o dedo, que clareia)', corda.every(x => x.ok),
      `${corda.filter(x => x.ok).length}/${corda.length}${corda.some(x => !x.ok) ? ' — ' + corda.filter(x => !x.ok).map(bad).join(' | ') : ''}`);
    // um toque, uma nota: mesma nota 0,3 s depois — reexcitação leve (×2, sem rajada) × toque repetido de verdade (B 74,65 s)
    const { createRequire } = await import('node:module');
    const R = createRequire(import.meta.url)('../js/listener-rules.js');
    const base = { peak: 0.12, sus: 0.5, grow: 0.6, late: 0.4, sharp: 1, dk: 0.9, noise: 0.008, slow: false, forced: false, midi: 64, tplOk: true, pitchAgree: true, yinStable: true, sinceSame: 0.3 };
    const echo = R.noteVerdict({ ...base, rr: 2.0, hf: 1.6 });
    const again = R.noteVerdict({ ...base, rr: 9.46, hf: 5.2 });
    const echoLate = R.noteVerdict({ ...base, sinceSame: 0.9, rr: 1.8, hf: 1.3 });
    const againLate = R.noteVerdict({ ...base, sinceSame: 1.09, rr: 5.13, hf: 2.9 });
    check('reais', 'mesma nota logo depois: reexcitação leve recusada (0,3 s e 0,9 s), toque repetido de verdade aceito (0,3 s e 1,1 s)',
      echo === 'mesmo toque (reverberação)' && echoLate === 'mesmo toque (reverberação)' && again === null && againLate === null,
      `leve 0,3 s → ${echo || 'aceita'}; leve 0,9 s → ${echoLate || 'aceita'}; repetido 0,3 s → ${again || 'aceita'}; repetido 1,1 s → ${againLate || 'aceita'}`);
    check('reais', 'cliques, batidas, resíduos e notas falsas reais recusados', nao.every(x => x.ok),
      `${nao.filter(x => x.ok).length}/${nao.length}${nao.some(x => !x.ok) ? ' — ' + nao.filter(x => !x.ok).map(bad).join(' | ') : ''}`);
  },
  // cordas graves fortes soando por muito tempo + notas suaves: o ruído do AMBIENTE (usado nas regras) não pode
  // subir com o som das cordas, e nenhuma nota pode sair com a altura errada
  async suaves(BASE) {
    const gab = truth('soft_over_ring_truth.json');
    const { ev, errors, noise } = await listen(BASE, 'soft_over_ring.wav', gab[gab.length - 1].t + 3);
    const off = alignOffset(ev, gab.map(g => ({ t: g.t, kind: 'note' })), 0.12);
    const notes = ev.filter(e => e.k === 'note');
    const wrong = notes.filter(e => !gab.some(g => Math.abs(e.t - off - g.t) < 0.12 && matches(e.d.midi, g.midi))).length;
    const loud = gab.filter(g => g.kind === 'forte').filter(g => notes.some(e => Math.abs(e.t - off - g.t) < 0.12 && matches(e.d.midi, g.midi))).length;
    check('suaves', 'ruído do ambiente continua no nível do ambiente com as cordas soando', noise.ambient <= 0.004,
      `ambiente máx. ${noise.ambient.toFixed(4)} (limiar de ataque máx. ${noise.onset.toFixed(4)})`);
    // nota suave por cima de uma corda forte que ainda soa (até vários segundos depois) não pode sair como a corda forte
    check('suaves', 'cordas fortes reconhecidas e nenhuma nota com altura errada', loud === 4 && wrong === 0, `fortes ${loud}/4, erradas ${wrong}`);
    check('suaves', 'sem erros no console', !errors.length, errors.join(' | '));
  },
  // um toque, uma nota: reverberação da sala e batimento da corda não podem contar a próxima nota igual
  async reverb(BASE) {
    const gab = truth('reverb_single_truth.json');
    for (const wav of ['reverb_single.wav', 'reverb_single_laptop.wav']) {
      const { ev, errors } = await listen(BASE, wav, gab[gab.length - 1].t + 3, { hold: gab });
      const off = alignOffset(ev, gab.map(g => ({ t: g.t, kind: 'note' })), 0.12);
      const notes = ev.filter(e => e.k === 'note');
      const per = gab.map(g => notes.filter(e => e.t - off > g.t - 0.15 && e.t - off < g.t + 2.8));
      const ok = per.filter(n => n.length === 1 && matches(n[0].d.midi, gab[per.indexOf(n)].midi)).length;
      const dup = per.reduce((a, n) => a + Math.max(0, n.length - 1), 0);
      const missed = per.filter(n => !n.length).length;
      check('reverb', `${wav}: cada toque vira exatamente 1 nota (próxima nota igual esperando)`, dup === 0 && ok === gab.length,
        `${ok}/${gab.length} certos, ${dup} duplicada(s), ${missed} perdida(s) — ${per.map(n => n.map(e => (e.t - off).toFixed(2) + ':' + e.d.midi).join('+') || '∅').join(' | ')}`);
      check('reverb', `${wav}: sem erros no console`, !errors.length, errors.join(' | '));
    }
  },
  async acordes(BASE) {
    // regra pura, sem depender de em que bloco de áudio cai o ataque: a fala de chords_laptop.wav detectada
    // um bloco depois do início da sílaba (medidas do diagnóstico real da escuta) não vira "acorde errado";
    // os acordes batidos de chords.wav continuam passando
    {
      const RULES = createRequire(import.meta.url)(path.join(ROOT, 'js', 'listener-rules.js'));
      const base = { forced: false, slow: false, noise: 0.0007 };
      const speech = [
        { peak: 0.3873, sus: 0.778, susOverBase: 51.57, grow: 0.83, late: 0.784, sharp: 1, rr: 9.18, hf: 12.28, dk: 0.934 },
        { peak: 0.3873, sus: 0.778, susOverBase: 51.57, grow: 0.83, late: 0.782, sharp: 1, rr: 9.18, hf: 12.28, dk: 0.946 }
      ];
      const strums = [
        { peak: 0.5257, sus: 0.739, susOverBase: 68.53, grow: 0.816, late: 0.579, sharp: 0.67, rr: 41.51, hf: 200.27, dk: 0.294 },
        { peak: 0.4162, sus: 0.72, susOverBase: 63.92, grow: 0.856, late: 0.6, sharp: 0.62, rr: 15.41, hf: 68.14, dk: 0.21 }
      ];
      const speechOut = speech.map(m => RULES.chordVerdict(Object.assign({}, base, m), 'wrong'));
      const strumOut = strums.map(m => RULES.chordVerdict(Object.assign({}, base, m), 'match'));
      check('acordes', 'regras: fala detectada no meio da sílaba recusada; acordes batidos aceitos',
        speechOut.every(Boolean) && strumOut.every(x => !x), `fala → ${speechOut.join(' / ') || 'aceita'} · batidas → ${strumOut.map(x => x || 'aceita').join(' / ')}`);
    }
    // 1º acorde logo depois de ligar a escuta, com o worklet atrasado (motor de reserva no início): flutuações do
    // ruído do ambiente não podem virar ataque antes de a escuta aprender o ambiente. Uma delas, 17 ms antes da
    // batida, engolia o ataque verdadeiro e o Mi menor era aceito como Mi maior (falhava sempre com 1,5 s de atraso)
    {
      const [asE, asEm] = await Promise.all([
        listen(BASE, 'chords.wav', 2.2, { chord: 'e_maj', slowWorklet: 1500 }),
        listen(BASE, 'chords.wav', 2.2, { chord: 'e_min', slowWorklet: 1500 })
      ]);
      const first = r => r.ev.filter(e => (e.k === 'chord' || e.k === 'reject') && e.t < 2);
      const fE = first(asE), fEm = first(asEm);
      check('acordes', '1º acorde com o worklet atrasado: Mi menor nunca aceito como Mi maior; 1 ataque por batida',
        !fE.some(e => e.d.match) && fEm.filter(e => e.d.match).length === 1 && fE.length === 1 && fEm.length === 1,
        `esperando E: ${fE.map(e => e.t.toFixed(2) + (e.k === 'chord' ? (e.d.match ? ' aceito' : ' diferente') : ' ' + e.d.reason)).join(', ') || 'nada'} · esperando Em: ${fEm.map(e => e.t.toFixed(2) + (e.k === 'chord' ? (e.d.match ? ' aceito' : ' diferente') : ' ' + e.d.reason)).join(', ') || 'nada'}`);
    }
    const ids = ['e_min', 'a_min', 'e_maj', 'g_maj', 'c_maj', 'd_maj', 'd_min'];
    for (const wav of ['chords.wav', 'chords_laptop.wav']) {
      const gab = truth('chords_truth.json');
      const runs = await pool(ids.map(id => () => listen(BASE, wav, 27, { chord: id }).then(r => [id, r])), CONCURRENCY);
      let diag = 0, falseMatch = 0, junkAccepted = 0;
      const got = new Set();
      for (const [id, { ev }] of runs) {
        for (const tr of gab) {
          const near = ev.filter(e => e.k === 'chord' && Math.abs(e.t - tr.t) < 0.4);
          if (tr.kind === 'junk') { junkAccepted += near.length; continue; }
          const matched = near.some(e => e.d.match);
          if (tr.id === id && matched) { diag++; got.add(id); }
          if (tr.id !== id && matched) falseMatch++;
        }
      }
      // acorde não reconhecido = o aluno bate de novo; acorde ERRADO aceito ensinaria errado (tolerância zero abaixo)
      const minDiag = wav.includes('laptop') ? 5 : 6;
      check('acordes', `${wav}: acorde esperado reconhecido (mín. ${minDiag}/7)`, diag >= minDiag, `${diag}/7${diag < 7 ? ' — faltou ' + ids.filter(i => !got.has(i)).join(', ') : ''}`);
      // Mi maior: o ataque da batida espalha energia por toda a faixa e as cordas graves (Mi, Si, Mi, Sol#) ficavam
      // abaixo do limiar de pico; sem elas, E e E7 empatavam e o E nunca era aceito (falhava sempre)
      check('acordes', `${wav}: Mi maior reconhecido (cordas graves no ataque da batida; E × E7)`, got.has('e_maj'), got.has('e_maj') ? 'aceito' : 'não reconhecido');
      check('acordes', `${wav}: acorde diferente nunca aceito (42 combinações, inclui Em×E e D×Dm)`, falseMatch === 0, `${falseMatch} aceito(s) por engano`);
      check('acordes', `${wav}: canto/palma/fala/batida não viram acorde`, junkAccepted === 0, `${junkAccepted}`);
    }
  },
  async cordas(BASE) {
    for (const wav of ['strings.wav', 'strings_laptop.wav']) {
      const gab = truth('strings_truth.json');
      const { ev } = await listen(BASE, wav, 40, { sequence: gab });
      let ok = 0; const bad = [];
      for (const x of gab) {
        const hit = ev.some(e => e.k === 'note' && Math.abs(e.t - x.t) < 0.15 && matches(e.d.midi, x.midi));
        const good = x.played !== x.midi ? !hit : hit;
        if (good) ok++; else bad.push(x.label);
      }
      check('cordas', `${wav}: 6 cordas afinadas/desafinadas aceitas e casa 1 recusada`, ok === gab.length, `${ok}/${gab.length}${bad.length ? ' falhas: ' + bad.join(', ') : ''}`);
    }
  },
  async ataques(BASE) {
    const gab = truth('real_truth.json');
    const { ev } = await listen(BASE, 'real.wav', 25, { sequence: gab });
    const s = scoreNotes(ev, gab, 0.08);
    const tot = Object.values(s.groups).reduce((a, g) => a + g.ok, 0), n = Object.values(s.groups).reduce((a, g) => a + g.n, 0);
    check('ataques', 'clique de contato, corpo "abrindo" e polegar', tot >= n - 1, `${tot}/${n} (${Object.entries(s.groups).map(([k, g]) => `${k} ${g.ok}/${g.n}`).join(', ')})`);
    check('ataques', 'sem falsos positivos', s.fp === 0, `${s.fp}`);
  },
  // sob carga (página travando 120 ms a cada 0,4 s, como numa máquina ocupada): nenhum falso positivo nem duplicação
  async carga(BASE) {
    const runs = [['real.wav', 'real_truth.json', 25, 0.08], ['hard_noisy.wav', 'hard_truth.json', 21, 0.06], ['reverb_single_laptop.wav', 'reverb_single_truth.json', 26, 0.12]];
    for (const [wav, tf, secs, tol] of runs) {
      let gab = truth(tf);
      if (wav.startsWith('reverb')) gab = gab.map(g => ({ t: g.t, midi: g.midi, kind: 'note', label: 'nota' }));
      const opts = wav.startsWith('reverb') ? { hold: gab, jank: 120 } : { sequence: gab, jank: 120 };
      const { ev } = await listen(BASE, wav, secs, opts);
      const s = scoreNotes(ev, gab, tol);
      check('carga', `${wav} com a página travando: zero falsos positivos e duplicações`, s.fp === 0, `${s.fp} nota(s) a mais`);
    }
  },
  async dificeis(BASE) {
    const gab = truth('hard_truth.json');
    const [quiet, noisy] = await Promise.all(['hard.wav', 'hard_noisy.wav'].map(w => listen(BASE, w, 21, { sequence: gab })));
    const q = scoreNotes(quiet.ev, gab, 0.06), n = scoreNotes(noisy.ev, gab, 0.06);
    const fmt = s => Object.entries(s.groups).map(([k, g]) => `${k} ${g.ok}/${g.n}`).join(', ');
    check('difíceis', 'ambiente silencioso: mínimos (suave 5/6, rápido 8/12, repetida 5/6, ligados 4/4)',
      q.groups.suave.ok >= 5 && q.groups.rapido.ok >= 8 && q.groups.repetida.ok >= 5 && q.groups.legato.ok >= 4, fmt(q));
    check('difíceis', 'com TV ligada: mínimos (rápido 8/12, repetida 5/6, ligados 3/4)',
      n.groups.rapido.ok >= 8 && n.groups.repetida.ok >= 5 && n.groups.legato.ok >= 3, fmt(n));
    check('difíceis', 'zero falsos positivos (inclusive com TV ligada)', q.fp === 0 && n.fp === 0, `silencioso ${q.fp}, TV ${n.fp}`);
  },
  // Laboratório (aba Treinador) × Jornada: o MESMO áudio pelos dois caminhos.
  // Corda a corda: 5 acordes dedilhados deixando soar + um Dó com a corda Si errada, palma e voz no meio.
  // Batida: os 7 acordes de chords.wav, trocando o acorde selecionado como o aluno faria.
  async laboratorio(BASE) {
    const T = truth('lab_strings_truth.json');
    const notes = T.notes.filter(n => n.kind === 'note');
    const junk = T.notes.filter(n => n.kind === 'junk');
    const RIGHT = { 'c_maj': [-1, 3, 2, 0, 1, 0] };
    const expected = n => n.label === 'errada' ? 40 + [0, 5, 10, 15, 19, 24][n.string] + RIGHT.c_maj[n.string] : n.midi;
    const secs = T.segments[T.segments.length - 1].end + 3;
    for (const wav of ['lab_strings.wav', 'lab_strings_laptop.wav']) {
      // Jornada: lição com a nota esperada avançando (a corda errada espera o Dó certo)
      const gab = notes.map(n => ({ t: n.t, midi: expected(n), kind: 'note', label: n.label }));
      const [jr, lab] = await Promise.all([
        listen(BASE, wav, secs, { sequence: gab }),
        labRun(BASE, wav, 'single', T.segments.map(sg => ({ at: sg.start - 1.0, chord: sg.chord })), secs, 8)
      ]);
      const offJ = alignOffset(jr.ev, gab.filter(g => g.label !== 'errada'), 0.15);
      const evJ = jr.ev.filter(e => e.k === 'note').map(e => ({ t: e.t - offJ, midi: e.d.midi }));
      const hitJ = n => evJ.some(e => Math.abs(e.t - n.t) < 0.15 && matches(e.midi, expected(n)));
      const jOk = notes.filter(n => n.label !== 'errada' && hitJ(n)).length;
      const jWrong = notes.filter(n => n.label === 'errada' && hitJ(n)).length;
      const jJunk = junk.filter(j => evJ.some(e => Math.abs(e.t - j.t) < 0.12)).length;
      // Laboratório: cordas marcadas "Identificada!" em cada trecho
      const offL = alignOffset(lab.ev, notes.map(n => ({ t: n.t, midi: n.midi, kind: 'note' })), 0.15);
      const ver = lab.verify.map(v => ({ t: v.t - offL, s: v.s, seg: v.seg }));
      let lOk = 0, lFalse = 0;
      // todas as cordas tocadas certas (inclusive as do Dó com a Si errada); a errada é avaliada à parte
      for (const sg of T.segments) {
        const strs = notes.filter(n => n.seg === sg.seg && n.label !== 'errada').map(n => n.string);
        const got = new Set(ver.filter(v => v.seg === sg.seg && strs.includes(v.s)).map(v => v.s));
        lOk += got.size;
        lFalse += ver.filter(v => v.seg === sg.seg && !strs.includes(v.s)).length;
      }
      const wrongSeg = T.segments.find(x => x.wrong);
      const lWrong = ver.some(v => v.seg === wrongSeg.seg && v.s === 4) || lab.done.includes(wrongSeg.seg);
      const nOk = notes.filter(n => n.label !== 'errada').length;
      const lDone = T.segments.filter(x => !x.wrong && lab.done.includes(x.seg)).length;
      // a mesma corda difícil (Dó agudo por cima do Dó grave soando) oscila entre rodadas nos dois caminhos
      check('laboratorio', `${wav} corda a corda: Laboratório com a precisão da Jornada (no máx. 1 corda de diferença; mín. ${nOk - 2}/${nOk})`,
        lOk >= jOk - 1 && lOk >= nOk - 2, `Laboratório ${lOk}/${nOk} (${lDone}/5 acordes completos) · Jornada ${jOk}/${nOk}`);
      check('laboratorio', `${wav} corda a corda: corda errada (Si solta no Dó) nunca aceita`, !lWrong && !jWrong, `Laboratório ${lWrong ? 'ACEITOU' : 'recusou'} · Jornada ${jWrong ? 'ACEITOU' : 'recusou'}`);
      check('laboratorio', `${wav} corda a corda: palma e voz não marcam corda`, lFalse === 0 && jJunk === 0, `Laboratório ${lFalse} · Jornada ${jJunk}`);
      if (lab.errors.length) check('laboratorio', `${wav} — sem erros no console`, false, lab.errors.join(' | '));
    }
    // Batida (chords.wav): o aluno seleciona cada acorde antes de tocar
    const C = truth('chords_truth.json');
    const chords = C.filter(c => c.kind === 'chord');
    const ids = chords.map(c => c.id);
    for (const wav of ['chords.wav', 'chords_laptop.wav']) {
      const right = chords.map(c => ({ at: c.t - 1.0, chord: c.id }));
      // seleção trocada: o aluno toca o acorde seguinte da lista (Em×Am, E×G, …, Dm×Em): nunca pode aceitar
      const wrong = chords.map((c, i) => ({ at: c.t - 1.0, chord: ids[(i + 1) % ids.length] }));
      const [a, b] = await Promise.all([labRun(BASE, wav, 'strum', right, 27), labRun(BASE, wav, 'strum', wrong, 27)]);
      const okLab = chords.filter((c, i) => a.done.includes(i)).length;
      const minDiag = wav.includes('laptop') ? 5 : 6;
      check('laboratorio', `${wav} batida: acorde selecionado reconhecido (mín. ${minDiag}/7, igual à Jornada)`, okLab >= minDiag, `${okLab}/7${okLab < 7 ? ' — faltou ' + chords.filter((c, i) => !a.done.includes(i)).map(c => c.id).join(', ') : ''}`);
      // cada acorde reconhecido fica no progresso (gp_lab_v1) e no histórico; o trocado não grava nada
      const okIds = [...new Set(chords.filter((c, i) => a.done.includes(i)).map(c => c.id))];
      const savedIds = Object.keys(a.saved.done || {});
      check('laboratorio', `${wav} batida: acordes reconhecidos salvos no progresso e no histórico; seleção trocada não grava`,
        okIds.every(id => savedIds.includes(id) && a.saved.done[id].modes.strum >= 1 && a.hist.includes(id)) && !Object.keys(b.saved.done || {}).length,
        `salvos ${savedIds.join(',')} · histórico ${a.hist.join(',')} · trocado ${Object.keys(b.saved.done || {}).join(',') || 'nada'}`);
      if (a.errors.length || b.errors.length) check('laboratorio', `${wav} batida — sem erros no console`, false, a.errors.concat(b.errors).join(' | '));
      check('laboratorio', `${wav} batida: acorde diferente do selecionado nunca aceito; voz/palma/fala/batida também não`,
        b.done.length === 0 && !a.done.some(k => k >= chords.length), `trocado: ${b.done.length} aceito(s) · ruídos: ${a.done.filter(k => k >= chords.length).length}`);
      // aviso "som muito baixo": nunca enquanto o aluno toca com volume normal (as batidas vão até ~18 s)
      const early = a.quiet.filter(t => t < 18.5).concat(b.quiet.filter(t => t < 18.5));
      check('laboratorio', `${wav} batida: sem aviso de "som muito baixo" com volume normal`, !early.length, early.length ? `aviso em ${early.join(', ')} s` : 'nenhum');
    }
    // guitarra longe do microfone: batidas com pico ≈0,01 (como pelo microfone real do notebook, quando nada era
    // reconhecido) mostram o aviso enquanto o aluno toca (6 s sem som forte nem acerto e 3 sons fracos; cada acerto recomeça a contagem)
    {
      const quiet = quietCopy('chords.wav', 'chords_baixo.wav', 0.03);
      const right = chords.map(c => ({ at: c.t - 1.0, chord: c.id }));
      const q = await labRun(BASE, quiet, 'strum', right, 18);
      check('laboratorio', `${quiet} batida: aviso de "som muito baixo" enquanto as batidas soam baixo`, q.quiet.length > 0 && q.quiet[0] < 17.5,
        q.quiet.length ? `aviso em ${q.quiet[0]} s · ${q.done.length} acorde(s) reconhecido(s)` : `sem aviso · ${q.done.length} acorde(s) reconhecido(s)`);
      if (q.errors.length) check('laboratorio', `${quiet} batida — sem erros no console`, false, q.errors.join(' | '));
    }
  },
  // MIDI simulado + núcleo de áudio (js/audio-core.js): um único acesso MIDI e um único AudioContext
  async midi(BASE) {
    const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(LOGIN);
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('dialog', d => { errors.push('dialog: ' + d.message()); d.dismiss(); });
    await page.addInitScript(() => {
      window.__midiRequests = 0;
      const input = { id: 'fake-1', name: 'Guitarra MIDI de teste', manufacturer: 'GuitarPulse', onmidimessage: null };
      navigator.requestMIDIAccess = async () => { window.__midiRequests++; return { inputs: new Map([[input.id, input]]), onstatechange: null }; };
      window.__midi = (status, note, vel) => input.onmidimessage && input.onmidimessage({ data: [status, note, vel] });
      localStorage.setItem('gp_journey_v1_settings', JSON.stringify({ input: 'midi', speed: 100, calibrated: true }));
    });
    try {
      await page.goto(BASE + '/index.html?midi=' + Date.now(), { waitUntil: 'load' });
      // Laboratório: Em pelas notas E2, G3, B3
      const lab = await page.evaluate(async () => {
        showTab('treinador'); selectChord('e_min'); await GPActions.call('toggleMidiInTrainer');
        [40, 55, 59].forEach(n => window.__midi(0x90, n, 100));
        [40, 55, 59].forEach(n => window.__midi(0x80, n, 0));
        return document.querySelector('#status-banner').textContent;
      });
      check('midi', 'Laboratório reconhece Em por MIDI', /reconhecido via MIDI/.test(lab), lab.replace(/\s+/g, ' ').trim().slice(0, 90));
      // acorde segurado conta uma vez; nota fora do acorde não vale; no desafio cada acorde vale 1 ponto
      const labMore = await page.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const done = () => (JSON.parse(localStorage.getItem('gp_lab_v1') || '{}').done || {});
        [40, 55, 59].forEach(n => window.__midi(0x90, n, 100)); window.__midi(0x90, 64, 100); window.__midi(0x90, 52, 100);
        [40, 55, 59, 64, 52].forEach(n => window.__midi(0x80, n, 0));
        const held = done().e_min && done().e_min.modes.midi;
        selectChord('c_maj');
        [54, 48, 52, 55].forEach(n => window.__midi(0x90, n, 100)); // F# segurado + C E G
        const extra = document.querySelector('#status-banner').textContent;
        [48, 52, 55, 54].forEach(n => window.__midi(0x80, n, 0));
        GPLab.toggleQuizMode(true);
        const target = GPLab.current();
        const notes = target.frets.map((f, i) => f >= 0 ? [40, 45, 50, 55, 59, 64][i] + f : null).filter(n => n != null);
        notes.forEach(n => window.__midi(0x90, n, 100)); notes.forEach(n => window.__midi(0x90, n, 100));
        notes.forEach(n => window.__midi(0x80, n, 0));
        notes.forEach(n => window.__midi(0x90, n, 100)); notes.forEach(n => window.__midi(0x80, n, 0)); // de novo antes do próximo acorde
        const score = document.getElementById('quiz-score').textContent;
        await wait(1800);
        const next = GPLab.current().id;
        GPLab.toggleQuizMode(false);
        return { held, extraOk: !done().c_maj && /não pertence/.test(extra), score, changed: next !== target.id };
      });
      check('midi', 'Laboratório: acorde segurado conta 1 vez, nota fora do acorde não vale, desafio dá 1 ponto por acorde e sorteia outro',
        labMore.held === 1 && labMore.extraOk && /^Pontos: 1 \/ 1$/.test(labMore.score) && labMore.changed, JSON.stringify(labMore));
      // Professor: lista o dispositivo e avalia a 1ª nota do riff (E2)
      const teacher = await page.evaluate(async () => {
        showTab('guitar-teacher'); selectRiffTab(0, document.querySelector('.riff-pill'));
        await guitarTeacher.initWebMIDI();
        window.__midi(0x90, 40, 90); window.__midi(0x80, 40, 0);
        return { speech: document.querySelector('#teacher-speech-bubble').textContent, device: document.querySelector('#midi-device-select').textContent, vel: document.querySelector('#hud-velocity-text').textContent };
      });
      check('midi', 'Professor lista o dispositivo e avalia E2 com velocity', /Guitarra MIDI de teste/.test(teacher.device) && /Excelente/.test(teacher.speech) && /90/.test(teacher.vel), `${teacher.speech.replace(/\s+/g, ' ').trim().slice(0, 60)} | ${teacher.vel}`);
      // Jornada: lição "Cordas graves" no modo Espera recebe E2 por MIDI
      await page.evaluate(() => { showTab('jornada'); GPActions.call('journeyOpenLesson', 'u1-l1'); GPActions.call('journeyStart', 'wait'); });
      await page.waitForTimeout(4600);
      await page.evaluate(() => { window.__midi(0x90, 40, 100); window.__midi(0x80, 40, 0); });
      await page.waitForTimeout(300);
      const prog = await page.evaluate(() => (document.querySelector('#jr-prog-fill') || {}).style ? document.querySelector('#jr-prog-fill').style.width : '');
      check('midi', 'Jornada avança a lição com nota MIDI', parseFloat(prog) > 0, `barra de progresso ${prog || '0'}`);
      const reqs = await page.evaluate(() => window.__midiRequests);
      check('midi', 'um único pedido de acesso MIDI para o site todo', reqs === 1, `${reqs} pedido(s)`);
      // Metrônomo das Músicas: mesmo AudioContext e o clique fica registrado para a escuta
      const metro = await page.evaluate(async () => {
        showTab('musicas'); GPActions.call('toggleMetronome');
        await new Promise(r => setTimeout(r, 700));
        const same = GPCore.context() === GPMetronome.context() && GPAudio.getContext() === GPCore.context();
        const click = GPCore.lastClickAt;
        GPActions.call('toggleMetronome');
        return { same, click };
      });
      check('midi', 'metrônomo usa o AudioContext único e avisa a escuta dos cliques', metro.same && metro.click > 0, JSON.stringify(metro));
      // botão de andamento de estudo de uma música (clique real) inicia o metrônomo no BPM e marca "Praticando"
      await page.evaluate(() => { localStorage.removeItem('gp_songs_v1'); showTab('musicas'); });
      await page.click('#song-card-riff-1');
      const btnSel = '#songs-detail-body .sg-steps [data-action="songsMetro"]';
      const bpmWanted = await page.evaluate(sel => JSON.parse(document.querySelector(sel).dataset.args)[1], btnSel);
      await page.click(btnSel);
      const metroNow = await page.evaluate(() => ({ playing: GPMetronome.isPlaying(), bpm: document.querySelector('#metro-bpm-val').textContent, visible: !!document.querySelector('#metronome-box').offsetParent, status: GPSongs.statusOf('riff-1') }));
      await page.evaluate(() => GPMetronome.stop());
      check('midi', 'botão de BPM da música liga o metrônomo visível no andamento e marca "Praticando"', metroNow.playing && metroNow.visible && Number(metroNow.bpm) === Number(bpmWanted) && metroNow.status === 'learning', `pedido ${bpmWanted}, ${JSON.stringify(metroNow)}`);
      check('midi', 'sem erros no console', !errors.length, errors.join(' | '));
    } finally { await browser.close(); }
  },
  async interface(BASE) {
    await withPage(BASE, {}, async (page, errors) => {
      const r = await page.evaluate(async () => {
        const missing = [];
        document.querySelectorAll('[onclick]').forEach(el => {
          const m = el.getAttribute('onclick').match(/^\s*([a-zA-Z_$][\w$]*)(?:\.([a-zA-Z_$][\w$]*))?\s*\(/);
          if (!m) return;
          const o = window[m[1]];
          if (m[2] ? !(o && typeof o[m[2]] === 'function') : typeof o !== 'function') missing.push(m[0]);
        });
        const navOk = [];
        for (const id of ['cronograma', 'exercicios', 'musicas', 'jornada', 'guitar-teacher', 'treinador', 'perfil']) {
          showTab(id); await new Promise(r => setTimeout(r, 120));
          const act = document.querySelector('.nav-link.active');
          navOk.push(!!act && GPActions.firstArg(act) === id);
        }
        showTab('jornada');
        // delegação de eventos: toda data-action resolve para uma função (inclusive as geradas pela Jornada)
        document.querySelectorAll('[data-action]').forEach(el => { if (!GPActions.resolve(el.dataset.action)) missing.push(el.dataset.action); });
        const inline = document.querySelectorAll('[onclick], [oninput], [onchange]').length;
        const lib = GPTabLibrary.build();
        return { missing: [...new Set(missing)], inline, actions: document.querySelectorAll('[data-action]').length, navOk: navOk.every(Boolean), lib: lib.length, tuned: lib.filter(l => l.tuning).length, units: document.querySelectorAll('#journey-root .jr-unit').length };
      });
      check('interface', 'todos os controles apontam para funções existentes (data-action)', !r.missing.length, r.missing.length ? r.missing.join(', ') : `${r.actions} controles`);
      check('interface', 'nenhum handler inline (onclick/oninput/onchange) no HTML', r.inline === 0, `${r.inline}`);
      check('interface', 'menu destaca a aba ativa', r.navOk, '');
      // cliques e digitação de verdade passando pela delegação de eventos
      await page.click('.nav-link[data-action="showTab"][data-args=\'["musicas"]\']');
      const tabNow = await page.evaluate(() => document.querySelector('section.card.active').id);
      await page.fill('#songs-search', 'Nirvana');
      await page.waitForTimeout(200);
      const repVisible = await page.evaluate(() => [...document.querySelectorAll('#musicas .sg-card')].filter(g => g.offsetParent !== null).length);
      await page.fill('#songs-search', '');
      await page.click('#musicas .sg-chip[data-args=\'["level","hard"]\']');
      await page.waitForTimeout(150);
      const riffsVisible = await page.evaluate(() => [...document.querySelectorAll('#musicas .sg-card')].filter(c => c.offsetParent !== null).length);
      await page.click('#musicas .sg-chip[data-args=\'["level","all"]\']');
      // abas antigas (links/favoritos) levam às Músicas; "Treinar" de uma música abre o trecho na Jornada
      const alias = await page.evaluate(() => { showTab('iconic-riffs'); const a = document.querySelector('section.card.active').id; showTab('repertorio'); return a + '/' + document.querySelector('section.card.active').id; });
      await page.click('#song-card-riff-38');
      await page.click('#songs-detail-body .sg-steps [data-action="songsTrain"]');
      await page.waitForTimeout(300);
      const trained = await page.evaluate(() => ({ tab: document.querySelector('section.card.active').id, title: (document.querySelector('#journey-root .jr-intro-main h2') || {}).textContent || '' }));
      check('interface', 'Músicas: abas antigas redirecionam e "Treinar" abre a música na pista da Jornada',
        alias === 'musicas/musicas' && trained.tab === 'jornada' && /Killing In The Name/.test(trained.title), `${alias} → ${JSON.stringify(trained)}`);
      await page.evaluate(() => { GPActions.call('journeyHome'); showTab('musicas'); GPActions.call('songsBack'); });
      await page.click('.nav-link[data-action="showTab"][data-args=\'["jornada"]\']');
      await page.click('#journey-root [data-action="journeyOpenLesson"]');
      const introTitle = await page.evaluate(() => (document.querySelector('#journey-root .jr-intro-main h2') || {}).textContent || '');
      // ações do Cronograma, Exercícios e Riffs (registradas em GPActions pelo crono-engine), com cliques reais
      await page.evaluate(() => { localStorage.removeItem('guitarpulse_crono_progress_v1'); localStorage.removeItem('gp_exercises_v1'); localStorage.removeItem('gp_songs_v1'); localStorage.removeItem('gp_history_v1'); showTab('cronograma'); });
      // Cronograma: lista → Dia 1 (clique no cartão) → concluir a 1ª etapa; o roteiro do dia marca a etapa
      await page.click('#crono-card-1');
      await page.click('#crono-1 [data-action="toggleCronoStep"]');
      const route = await page.evaluate(() => document.querySelectorAll('#crono-detail-head .crono-route li.is-done').length);
      await page.click('#crono-detail-head .sg-back');
      const cronoList = await page.evaluate(() => document.getElementById('crono-done-count').textContent);
      check('interface', 'Cronograma: dia aberto pela lista, etapa concluída aparece no roteiro e no progresso da lista',
        route === 1 && /^1 de 25/.test(cronoList), `roteiro ${route} concluída(s), lista "${cronoList}"`);
      await page.click('.nav-link[data-action="showTab"][data-args=\'["exercicios"]\']');
      await page.click('#ex-card-ex-1');
      await page.click('#ex-detail-body .sg-today');
      await page.fill('#ex-best-input', '72');
      await page.click('#ex-detail-body [data-action="exSaveBest"]');
      await page.click('#ex-detail-body .sg-back');
      const exToday = await page.evaluate(() => document.querySelector('#ex-today-count').textContent);
      await page.evaluate(() => showTab('musicas'));
      await page.click('#song-card-riff-1');
      await page.click('#songs-detail-body .sg-status-pick .st-mastered');
      await page.click('#songs-detail-body .sg-back');
      const mastery = await page.evaluate(() => document.querySelector('#songs-mastered-count').textContent);
      const saved = await page.evaluate(() => ({ crono: localStorage.getItem('guitarpulse_crono_progress_v1'), ex: localStorage.getItem('gp_exercises_v1'), hist: GPHistory.all().map(e => e.type) }));
      await page.evaluate(() => { showTab('cronograma'); GPCronoUI.open(1); });
      await page.click('#crono-1 [data-action="openChordInTrainer"]');
      const afterChord = await page.evaluate(() => document.querySelector('section.card.active').id);
      check('interface', 'cliques reais: etapa do Cronograma, exercício do dia, música dominada e acorde no Laboratório',
        !!saved.crono && saved.crono.length > 2 && /"ex-1":72/.test(saved.ex || '') && /^1 de 7/.test(exToday) && /^1 de 42/.test(mastery) && afterChord === 'treinador',
        `cronograma=${saved.crono}, exercícios=${saved.ex} (${exToday}), maestria="${mastery}", acorde→${afterChord}`);
      // Professor Virtual: lista → riff aberto; tocar o riff (1 erro + todas as notas) salva a precisão e entra no histórico
      await page.click('.nav-link[data-action="showTab"][data-args=\'["guitar-teacher"]\']');
      await page.click('#teacher-card-smoke-on-water');
      const tch = await page.evaluate(() => { const g = guitarTeacher, r = g.practiceRiffs[g.activeRiffIndex];
        g.onNoteTriggered(g.midiToNoteInfo(30), 'midi'); r.notes.forEach(n => g.onNoteTriggered(g.midiToNoteInfo(n.midi), 'midi'));
        GPActions.call('teacherBack');
        return { title: r.title, rec: (JSON.parse(localStorage.getItem('gp_teacher_v1')).done || {})['smoke-on-water'], count: document.getElementById('teacher-done-count').textContent, hist: GPHistory.all().some(e => e.type === 'teacher-riff') }; });
      check('interface', 'Professor: riff aberto pela lista, concluído com 92% de precisão, na lista e no histórico',
        tch.title === 'Smoke On The Water' && tch.rec && tch.rec.best === 92 && /^1 de 6/.test(tch.count) && tch.hist, JSON.stringify(tch));
      check('interface', 'histórico do perfil registra etapa, exercício, recorde de BPM e música dominada',
        ['crono-step', 'exercise-done', 'exercise-bpm', 'song-status'].every(t => saved.hist.includes(t)), saved.hist.join(', '));
      check('interface', 'cliques reais: menu, busca e filtro de nível das Músicas e lição da Jornada',
        tabNow === 'musicas' && repVisible === 3 && riffsVisible === 3 && introTitle.length > 0,
        `aba=${tabNow}, busca "Nirvana"=${repVisible}, avançadas=${riffsVisible}, lição="${introTitle}"`);
      check('interface', 'biblioteca de agilidade com as tablaturas do site', r.lib >= 100, `${r.lib} lições, ${r.tuned} em afinação alternativa`);
      check('interface', 'Jornada: 4 unidades + seção de agilidade', r.units >= 5, `${r.units}`);
      // afinações alternativas vindas dos rótulos da tablatura e do texto do card
      const tun = await page.evaluate(() => Object.fromEntries(['Killing In The Name', 'Aerials'].map(t => [t, [...new Set(GPTabLibrary.build().filter(l => l.title.startsWith(t)).map(l => l.tuningName || 'padrão'))].join(' / ')])));
      check('interface', 'afinações alternativas: Killing In The Name em Drop D e Aerials em Drop C',
        tun['Killing In The Name'] === 'D A D G B E' && tun['Aerials'] === 'C G C F A D', JSON.stringify(tun));
      // lição completa no modo "sem instrumento"
      await page.evaluate(() => { localStorage.removeItem('gp_journey_v1'); showTab('jornada'); GPActions.call('journeySetInput', 'tap'); GPActions.call('journeyOpenLesson', 'u1-l1'); GPActions.call('journeySetSpeed', 100); GPActions.call('journeyStart', 'wait'); });
      await page.waitForTimeout(4700);
      for (let i = 0; i < 10; i++) { await page.keyboard.press('Space'); await page.waitForTimeout(i === 0 ? 300 : 1100); }
      await page.waitForTimeout(2500);
      const prog = await page.evaluate(() => JSON.parse(localStorage.getItem('gp_journey_v1') || '{}'));
      check('interface', 'lição concluída salva estrelas, XP e sequência', (prog.stars || {})['u1-l1'] === 2 && prog.xp > 0 && prog.streak === 1, JSON.stringify({ stars: prog.stars, xp: prog.xp, streak: prog.streak }));
      // tablatura com double stops e afinação alternativa abrem sem erro; atalho do Professor abre a Jornada
      await page.evaluate(() => {
        const L = GPTabLibrary.build();
        GPActions.call('journeyOpenLesson', L.find(l => l.events.some(e => e.type === 'chord')).id);
        GPActions.call('journeyOpenLesson', L.find(l => l.tuning).id);
        showTab('guitar-teacher'); guitarTeacher.openInJourney();
      });
      const active = await page.evaluate(() => document.querySelector('section.card.active').id);
      check('interface', 'atalho "Treinar na Pista" do Professor abre a aba Jornada', active === 'jornada', active);
      // Laboratório: lista → família, busca, acorde aberto por clique; o som de "Batida"/"Dedilhado" é marcado como do próprio site
      await page.click('.nav-link[data-action="showTab"][data-args=\'["treinador"]\']');
      await page.evaluate(() => { if (GPTrainerUI.current()) GPTrainerUI.back(); }); // o Cronograma deixou um acorde aberto
      await page.click('#treinador .sg-chip[data-args=\'["family","Menores"]\']');
      const nMin = await page.evaluate(() => document.querySelectorAll('#lab-grid .lab-card').length);
      await page.click('#treinador .sg-chip[data-args=\'["family","all"]\']');
      await page.fill('#lab-search', 'D5');
      await page.waitForTimeout(150);
      const nD5 = await page.evaluate(() => [...document.querySelectorAll('#lab-grid .lab-card')].map(c => c.id).join(','));
      await page.fill('#lab-search', '');
      await page.click('#lab-card-a_pwr');
      const labDet = await page.evaluate(() => ({ name: document.getElementById('view-name').textContent, list: document.getElementById('lab-list-view').hidden,
        frets: [...document.querySelectorAll('#strings-tbody tr td:nth-child(2)')].map(td => td.textContent.trim()).join(' | '), label: (document.querySelector('#svg-container svg text') || {}).textContent }));
      await page.click('#lab-detail-view [data-action="playChordStrum"]');
      const self1 = await page.evaluate(() => GPCore.selfUntil - GPCore.context().currentTime);
      await page.click('#lab-detail-view [data-action="playChordArpeggio"]');
      const self2 = await page.evaluate(() => GPCore.selfUntil - GPCore.context().currentTime);
      await page.click('#lab-detail-head .sg-back');
      await page.click('#lab-quiz-start');
      const quiz = await page.evaluate(() => ({ on: GPLab.quizActive(), panel: document.getElementById('quiz-panel').classList.contains('active') }));
      await page.click('#lab-detail-head .sg-back');
      const quizOff = await page.evaluate(() => !GPLab.quizActive() && !document.getElementById('lab-list-view').hidden);
      check('interface', 'Laboratório: filtro (12 menores), busca "D5", acorde aberto pela lista com casas reais, desafio entra e sai',
        nMin === 12 && nD5 === 'lab-card-d_pwr' && labDet.name === 'A5' && labDet.list && /Casa 5 \(Dedo 1\) \| Casa 7/.test(labDet.frets) && labDet.label === '5ª' && quiz.on && quiz.panel && quizOff,
        JSON.stringify({ nMin, nD5, labDet, quiz, quizOff }));
      check('interface', 'Laboratório: "Batida" e "Dedilhado" avisam a escuta (o alto-falante não aprova o acorde)', self1 > 2 && self2 > 3, `batida ${self1.toFixed(2)} s · dedilhado ${self2.toFixed(2)} s`);
      // varredura: abre todos os itens de todas as abas; todo controle aponta para uma ação e nada dá erro
      const sweep = await page.evaluate(async () => {
        const bad = [], empty = [];
        const tick = () => new Promise(r => setTimeout(r, 0));
        const acts = (sel, where) => document.querySelectorAll(sel + ' [data-action]').forEach(el => { if (!GPActions.resolve(el.dataset.action)) bad.push(`${where}: ${el.dataset.action}`); });
        let n = 0;
        for (const s of GPSongs.list()) { GPSongs.open(s.id); await tick(); acts('#musicas', s.id); if (!document.querySelector('#songs-detail-body pre')) empty.push(s.id); n++; }
        GPActions.call('songsBack');
        for (const e of GPExercises.list()) { GPExercises.open(e.id); await tick(); acts('#exercicios', e.id); n++; }
        GPActions.call('exBack');
        guitarTeacher.practiceRiffs.forEach((r, i) => { GPTeacherUI.open(i); acts('#guitar-teacher', r.id); if (!document.querySelector('#riff-steps-track > *')) empty.push(r.id); n++; });
        GPTeacherUI.back();
        for (let d = 1; d <= 5; d++) { GPCronoUI.open(d); await tick(); acts('#cronograma', 'dia ' + d); n++; }
        GPCronoUI.back();
        for (const c of GP_DATA.chords) {
          GPTrainerUI.open(c.id); acts('#treinador', c.id); n++;
          if (!document.querySelector('#svg-container svg') || document.querySelectorAll('#strings-tbody tr').length !== 6 || document.getElementById('view-name').textContent !== c.name) empty.push(c.id);
        }
        GPTrainerUI.back();
        showTab('jornada');
        for (const u of GP_DATA.journeyUnits) for (const l of u.lessons) { GPActions.call('journeyOpenLesson', l.id); acts('#jornada', l.id); n++; }
        for (const l of GPTabLibrary.build()) { GPActions.call('journeyOpenLesson', l.id); n++; }
        GPActions.call('journeyHome');
        showTab('perfil'); acts('#perfil', 'perfil');
        return { n, bad: [...new Set(bad)], empty };
      });
      check('interface', 'varredura: todos os itens de todas as abas abrem, com controles válidos e conteúdo', !sweep.bad.length && !sweep.empty.length,
        `${sweep.n} itens abertos${sweep.bad.length ? ' · ações sem função: ' + sweep.bad.join(', ') : ''}${sweep.empty.length ? ' · vazios: ' + sweep.empty.join(', ') : ''}`);
      check('interface', 'sem erros no console', !errors.length, errors.join(' | '));
    });
    // perfis locais: 1ª visita pede o perfil e herda o progresso antigo; cada perfil tem o seu
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.addInitScript(() => { if (!sessionStorage.getItem('seed')) { sessionStorage.setItem('seed', '1'); localStorage.setItem('gp_songs_v1', JSON.stringify({ status: { 'riff-3': 'mastered' } })); } });
      await page.goto(BASE + '/index.html?perfis=' + Date.now(), { waitUntil: 'load' });
      const gate = await page.isVisible('#pf-gate');
      await page.fill('#pf-gate-name', 'Ana');
      await Promise.all([page.waitForNavigation(), page.click('#pf-gate-form button')]);
      const ana = await page.evaluate(() => ({ gate: !!document.getElementById('pf-gate'), kept: GPSongs.statusOf('riff-3') }));
      await page.evaluate(() => GPHistory.log('exercise-done', { id: 'ex-1', title: 'A Aranha' }));
      await Promise.all([page.waitForNavigation(), page.evaluate(() => GPProfile.logout())]);
      await page.fill('#pf-gate-name', 'Beto');
      await Promise.all([page.waitForNavigation(), page.click('#pf-gate-form button')]);
      const beto = await page.evaluate(() => ({ song: GPSongs.statusOf('riff-3'), hist: GPHistory.all().length, id: GPProfile.list()[0].id }));
      await Promise.all([page.waitForNavigation(), page.evaluate(id => GPProfile.switchTo(id), beto.id)]);
      const back = await page.evaluate(() => ({ name: GPProfile.active().name, song: GPSongs.statusOf('riff-3'), hist: GPHistory.all().length }));
      check('interface', 'perfis: entrada pede o perfil, herda o progresso antigo e cada perfil tem o seu histórico',
        gate && !ana.gate && ana.kept === 'mastered' && beto.song === 'none' && beto.hist === 0 && back.name === 'Ana' && back.song === 'mastered' && back.hist === 1 && !errs.length,
        JSON.stringify({ gate, ana, beto: { song: beto.song, hist: beto.hist }, back, errs }));
    } finally { await browser.close(); }
  },
  async fluxos(BASE) {
    const mic = { input: 'mic', speed: 100, calibrated: true };
    const runs = await pool([
      () => withPage(BASE, { wav: 'lesson_u1l1.wav', settings: mic }, async (page, errors) => {
        await page.evaluate(() => { localStorage.removeItem('gp_journey_v1'); showTab('jornada'); GPActions.call('journeyOpenLesson', 'u1-l1'); GPActions.call('journeyStart', 'wait'); });
        await page.waitForTimeout(22000);
        const res = await page.evaluate(() => (document.querySelector('.jr-result') || {}).innerText || '');
        return ['Jornada: lição "Cordas graves" pelo microfone com voz e palma no meio', /100%/.test(res), res.replace(/\s+/g, ' ').slice(0, 90), errors];
      }),
      ...['lesson_one_pluck.wav', 'lesson_one_pluck_laptop.wav', 'lesson_one_pluck_dry.wav', 'lesson_bounce.wav'].map(wav => () => withPage(BASE, { wav, settings: mic }, async (page, errors) => {
        // relato real: um toque acertava a 1ª nota e a 2ª (igual) "junto"
        await page.evaluate(() => { localStorage.removeItem('gp_journey_v1'); showTab('jornada'); GPActions.call('journeyOpenLesson', 'u1-l1'); GPActions.call('journeyStart', 'wait'); });
        await page.waitForTimeout(12500);
        const prog = await page.evaluate(() => (document.getElementById('jr-prog-fill') || {}).style.width);
        return [`Jornada: um toque (${wav.replace('lesson_one_pluck', '').replace('.wav', '') || 'com reverberação'}) marca só a 1ª nota de "Mi, Mi"`, prog === '10%', `progresso ${prog} (10% = 1 de 10)`, errors];
      })),
      () => withPage(BASE, { wav: 'sna.wav', settings: mic }, async (page, errors) => {
        await page.evaluate(() => { showTab('jornada'); const l = GPTabLibrary.build().find(x => /Seven Nation/.test(x.title) && (x.source === 'cronograma' || x.alsoIn.some(w => /^Cronograma/.test(w)))); GPActions.call('journeyOpenLesson', l.id); GPActions.call('journeyStart', 'wait'); });
        await page.waitForTimeout(21000);
        const res = await page.evaluate(() => (document.querySelector('.jr-result') || {}).innerText || '');
        return ['Agilidade: tablatura Seven Nation Army pelo microfone', /100%/.test(res), res.replace(/\s+/g, ' ').slice(0, 90), errors];
      }),
      () => withPage(BASE, { wav: 'chords.wav' }, async (page, errors) => {
        const log = [];
        await page.exposeFunction('__log', s => log.push(s));
        await page.evaluate(async () => {
          showTab('treinador'); selectChord('e_min'); GPActions.call('setDetectionMode', 'strum'); await GPActions.call('toggleListening');
          const el = document.querySelector('#status-banner'); let last = '';
          setInterval(() => { const t = el.textContent; if (t !== last) { last = t; window.__log(t); } }, 50);
        });
        await page.waitForTimeout(7000);
        const all = log.join(' | ');
        return ['Laboratório: Em reconhecido e Am identificado como "parece Am"', /perfeição/.test(all) && /parece Am/.test(all), '', errors];
      }),
      () => withPage(BASE, { wav: 'notes.wav' }, async (page, errors) => {
        const log = [];
        await page.exposeFunction('__tlog', s => log.push(s));
        await page.evaluate(async () => {
          showTab('guitar-teacher'); selectRiffTab(0, document.querySelector('.riff-pill')); await guitarTeacher.toggleMicrophone();
          const el = document.querySelector('#teacher-speech-bubble'); let last = '';
          setInterval(() => { const t = el.textContent.replace(/\s+/g, ' '); if (t !== last) { last = t; window.__tlog(t); } }, 50);
        });
        await page.waitForTimeout(5000);
        // riff 1 começa com Mi grave (E2) e depois Si (B2); o áudio toca E2, A2, D3, G3…
        const hit = log.some(t => /Excelente/.test(t) && /E2/.test(t));
        const wrongCaught = log.some(t => /Atenção/.test(t) && /A2/.test(t));
        return ['Professor Virtual: acerto (E2) e erro (A2 no lugar de B2) avaliados pelo microfone', hit && wrongCaught, log.slice(1, 3).join(' / ').slice(0, 140), errors];
      }),
      () => withPage(BASE, { wav: 'ftuned_laptop.wav' }, async (page, errors) => {
        await page.evaluate(() => { showTab('jornada'); GPActions.call('journeyOpenTuner'); });
        await page.waitForTimeout(6500);
        const txt = await page.evaluate(() => document.querySelector('#tn-note').textContent + ' ' + document.querySelector('#tn-cents').textContent);
        return ['Afinador: Mi grave afinada em Fá mostra ~+100¢ e "afrouxe"', /Mi \(E2\)/.test(txt) && /\+9\d|\+10\d/.test(txt) && /afrouxe/.test(txt), txt.replace(/\s+/g, ' '), errors];
      }),
    ], CONCURRENCY);
    for (const [name, ok, detail, errors] of runs) {
      check('fluxos', name, ok, detail);
      if (errors.length) check('fluxos', name + ' — sem erros no console', false, errors.join(' | '));
    }
  }
};

async function pool(tasks, n) {
  const out = new Array(tasks.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, async () => {
    while (i < tasks.length) { const k = i++; out[k] = await tasks[k](); }
  }));
  return out;
}

// ---------------- execução ----------------
generateAudio();
let server = null;
let BASE = opt('--url');
if (!BASE) { server = await startServer(); BASE = server.url; }
BASE = BASE.replace(/\/$/, '');
console.log(`• testando ${BASE}\n`);
const names = Object.keys(GROUPS).filter(n => !ONLY.length || ONLY.includes(n));
const t0 = Date.now();
try {
  // grupos independentes em paralelo (cada navegador tem seu próprio "microfone")
  await pool(names.map(n => () => GROUPS[n](BASE).catch(e => check(n, 'execução', false, e.message))), Math.max(1, Math.floor(CONCURRENCY / 2)));
} finally {
  if (server) server.proc.kill();
}
const failed = results.filter(r => !r.ok);
if (audioGlitches.length) { console.log('\nÁudio perdido pelo navegador (não é erro da escuta):'); audioGlitches.forEach(g => console.log('  ⚠ ' + g)); }
console.log(`\n${results.length - failed.length}/${results.length} verificações aprovadas em ${Math.round((Date.now() - t0) / 1000)}s`);
if (failed.length) { console.log('Falhas:'); failed.forEach(f => console.log(`  ✗ [${f.group}] ${f.name} — ${f.detail}`)); }
process.exit(failed.length ? 1 : 0);
