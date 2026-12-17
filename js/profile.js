/* ==========================================================================
   GuitarPulse — Perfis locais ("login") e histórico do aluno
   Carregado logo depois de js/actions.js, ANTES dos módulos: troca o progresso salvo no
   navegador pelo do perfil ativo, então Jornada, Músicas, Exercícios e Cronograma continuam
   lendo as mesmas chaves e não precisam saber de perfis.
   - gp_profiles_v1 = { active, list: [{id, name, color, created}] }
   - progresso do perfil ativo: nas chaves normais (PROFILE_KEYS);
     dos outros perfis: gp_profile_<id> = { chave: valor }.
   - Configurações do aparelho (microfone calibrado, entrada, diagnóstico) são do navegador,
     não do perfil.
   - Histórico: gp_history_v1 = [{t, type, ...}] — window.GPHistory.log(type, dados).
   Tudo fica neste navegador; exportar/importar leva o histórico para outro aparelho.
   ========================================================================== */
(function () {
'use strict';

const REG = 'gp_profiles_v1';
const HIST = 'gp_history_v1';
const PREFIX = 'gp_profile_';
const PROFILE_KEYS = [
  'gp_journey_v1', 'gp_songs_v1', 'gp_exercises_v1', 'gp_teacher_v1', 'gp_lab_v1', HIST,
  'guitarpulse_crono_progress_v1', 'guitarpulse_crono_mode_v1', 'guitarpulse_crono_records_v1',
  'guitarpulse_riffs_mastery_v1', 'guitarpulse_ex_progress_v1' // antigas (importadas pelos módulos)
];
const COLORS = ['#007aff', '#ff9500', '#30d158', '#bf5af2', '#ff375f', '#00c6ff', '#ffd60a', '#64d2ff'];
const HIST_MAX = 3000;

const ls = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* cheio/bloqueado */ } },
  del: k => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
};
const readJSON = (k, def) => { try { const v = JSON.parse(ls.get(k)); return v == null ? def : v; } catch (e) { return def; } };

// ---------------- registro de perfis ----------------
let reg = readJSON(REG, null) || { active: null, list: [] };
reg.list = reg.list || [];
const saveReg = () => ls.set(REG, JSON.stringify(reg));
const active = () => reg.list.find(p => p.id === reg.active) || null;

function stash(id) { // guarda o progresso das chaves normais no "cofre" do perfil
  const data = {};
  PROFILE_KEYS.forEach(k => { const v = ls.get(k); if (v != null) data[k] = v; });
  ls.set(PREFIX + id, JSON.stringify(data));
}
function clearKeys() { PROFILE_KEYS.forEach(ls.del); }
function restore(id) {
  clearKeys();
  const data = readJSON(PREFIX + id, {});
  Object.keys(data).forEach(k => { if (PROFILE_KEYS.includes(k)) ls.set(k, data[k]); });
}

function create(name) {
  name = String(name || '').trim().slice(0, 30);
  if (!name) return null;
  const p = { id: 'p' + Date.now().toString(36), name, color: COLORS[reg.list.length % COLORS.length], created: Date.now() };
  if (reg.active) { stash(reg.active); clearKeys(); }
  // primeiro perfil do navegador: herda o progresso que já existia (de antes do login)
  else if (reg.list.length) clearKeys();
  reg.list.push(p);
  reg.active = p.id;
  saveReg();
  return p;
}
function switchTo(id) {
  if (id === reg.active || !reg.list.some(p => p.id === id)) return;
  if (reg.active) stash(reg.active);
  restore(id);
  reg.active = id;
  saveReg();
  location.reload();
}
function logout() {
  if (reg.active) { stash(reg.active); clearKeys(); }
  reg.active = null;
  saveReg();
  location.reload();
}
function remove(id) {
  reg.list = reg.list.filter(p => p.id !== id);
  ls.del(PREFIX + id);
  if (reg.active === id) { clearKeys(); reg.active = null; }
  saveReg();
  location.reload();
}

// ---------------- histórico ----------------
const GPHistory = {
  all: () => { const h = readJSON(HIST, []); return Array.isArray(h) ? h : []; },
  log(type, data) {
    if (!reg.active) return;
    const h = GPHistory.all();
    h.push(Object.assign({ t: Date.now(), type }, data || {}));
    ls.set(HIST, JSON.stringify(h.slice(-HIST_MAX)));
  },
  // registra no máximo uma vez por dia (ex.: "estudou a música X")
  once(type, data) {
    const k = dayKey(new Date());
    if (GPHistory.all().some(e => e.type === type && e.id === data.id && dayKey(new Date(e.t)) === k)) return;
    GPHistory.log(type, data);
  }
};
window.GPHistory = GPHistory;

const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

window.GPProfile = { active, list: () => reg.list.slice(), create, switchTo, logout, remove, KEYS: PROFILE_KEYS };

// ==========================================================================
// Interface: tela "Quem está tocando?", botão no menu e aba #perfil
// ==========================================================================
const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const initial = p => esc((p.name || '?').trim().charAt(0).toUpperCase());
const avatar = (p, big) => `<span class="pf-avatar${big ? ' big' : ''}" style="background:${esc(p.color)}">${initial(p)}</span>`;

function renderGate() {
  let gate = document.getElementById('pf-gate');
  if (active()) { if (gate) gate.remove(); document.body.classList.remove('pf-locked'); return; }
  if (!gate) {
    gate = document.createElement('div');
    gate.id = 'pf-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'pf-gate-title');
    document.body.appendChild(gate);
  }
  document.body.classList.add('pf-locked');
  gate.innerHTML = `
    <div class="pf-gate-card">
      <div class="pf-gate-logo">🎸</div>
      <h2 id="pf-gate-title">Quem está tocando?</h2>
      <p>Cada perfil guarda o próprio progresso e histórico de estudo neste navegador.</p>
      ${reg.list.length ? `<div class="pf-gate-list">${reg.list.map(p => `<button type="button" class="pf-gate-pick" ${act('profilePick', p.id)}>${avatar(p, true)}<span>${esc(p.name)}</span></button>`).join('')}</div>
        <div class="pf-gate-or"><span>ou crie um novo</span></div>` : ''}
      <form class="pf-gate-form" id="pf-gate-form">
        <input type="text" id="pf-gate-name" maxlength="30" placeholder="Seu nome" autocomplete="nickname" aria-label="Seu nome" required>
        <button type="submit" class="pf-btn primary"><i class="fa-solid fa-right-to-bracket"></i> Entrar</button>
      </form>
    </div>`;
  const form = document.getElementById('pf-gate-form');
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const p = create(document.getElementById('pf-gate-name').value);
    if (p) location.reload();
  });
  if (!reg.list.length) setTimeout(() => { const i = document.getElementById('pf-gate-name'); if (i) i.focus(); }, 50);
}

function renderNav() {
  const p = active();
  const el = document.getElementById('nav-profile');
  if (!el) return;
  el.innerHTML = p ? `${avatar(p)}<span class="pf-nav-name">${esc(p.name)}</span>` : '<i class="fa-solid fa-user"></i><span>Entrar</span>';
}

// ---------------- aba Perfil ----------------
const EVENT_VIEW = {
  lesson: e => ['fa-solid fa-route', `Jornada: <b>${esc(e.title)}</b>${starsTxt(e.stars)}${e.acc != null ? ` · ${e.acc}%` : ''}`],
  agility: e => ['fa-solid fa-gauge-high', `Agilidade: <b>${esc(e.title)}</b>${e.bpm ? ` a ${e.bpm} BPM` : ''}${e.acc != null ? ` · ${e.acc}%` : ''}${e.record ? ' · <span class="pf-rec">recorde!</span>' : ''}`],
  'song-status': e => [e.status === 'mastered' ? 'fa-solid fa-trophy' : 'fa-solid fa-compact-disc', `Música <b>${esc(e.title)}</b> → ${({ none: 'para aprender', learning: 'praticando', mastered: '<span class="pf-rec">dominada</span>' })[e.status] || e.status}`],
  'song-practice': e => ['fa-solid fa-compact-disc', `Estudou <b>${esc(e.title)}</b>`],
  chord: e => ['fa-solid fa-guitar', `Laboratório: acorde <b>${esc(e.title)}</b> tocado${e.mode ? ` (${({ strum: 'batida', single: 'corda a corda', midi: 'MIDI' })[e.mode] || esc(e.mode)})` : ''}`],
  'lab-quiz': e => ['fa-solid fa-bullseye', `Modo Desafio do Laboratório: <b>${esc(e.score)} acordes</b> seguidos · <span class="pf-rec">recorde!</span>`],
  'teacher-riff': e => ['fa-solid fa-chalkboard-user', `Professor: <b>${esc(e.title)}</b> nota a nota · ${e.acc}% de precisão`],
  'exercise-done': e => ['fa-solid fa-dumbbell', `Exercício feito: <b>${esc(e.title)}</b>`],
  'exercise-bpm': e => ['fa-solid fa-stopwatch', `<b>${esc(e.title)}</b>: tocou limpo a ${e.bpm} BPM${e.record ? ' · <span class="pf-rec">recorde!</span>' : ''}`],
  'crono-step': e => ['fa-solid fa-calendar-check', `Cronograma, dia ${esc(e.day)}: <b>${esc(e.title)}</b>`],
  challenge: e => ['fa-solid fa-bolt', `Desafio de 1 minuto (dia ${esc(e.day)}): <b>${e.score} trocas</b>${e.record ? ' · <span class="pf-rec">recorde!</span>' : ''}`]
};
const starsTxt = n => n ? ' · ' + '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n)) : '';
let histLimit = 7; // dias mostrados na linha do tempo

function stats() {
  const H = GPHistory.all();
  const days = new Set(H.map(e => dayKey(new Date(e.t))));
  let streak = 0;
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  const j = readJSON('gp_journey_v1', {}) || {};
  const starsArr = Object.values(j.stars || {});
  const songs = window.GPSongs ? window.GPSongs.list() : [];
  const mastered = songs.filter(s => window.GPSongs.statusOf(s.id) === 'mastered').length;
  const learning = songs.filter(s => window.GPSongs.statusOf(s.id) === 'learning').length;
  const exDone = H.filter(e => e.type === 'exercise-done').length;
  const crono = readJSON('guitarpulse_crono_progress_v1', {}) || {};
  const lab = readJSON('gp_lab_v1', {}) || {};
  const chords = (window.GP_DATA && window.GP_DATA.chords) || [];
  return {
    chordsDone: chords.filter(c => lab.done && lab.done[c.id]).length, chordsTotal: chords.length, quizBest: lab.quizBest || 0,
    H, days, streak, xp: j.xp || 0, lessons: starsArr.filter(x => x > 0).length, stars: starsArr.reduce((a, b) => a + b, 0),
    mastered, learning, totalSongs: songs.length, exDone,
    cronoSteps: Object.values(crono).filter(Boolean).length,
    libRecords: Object.values(j.lib || {}).filter(r => r.bestBpm).length
  };
}

function heatmap(H) {
  const count = {};
  H.forEach(e => { const k = dayKey(new Date(e.t)); count[k] = (count[k] || 0) + 1; });
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - (7 * 12 - 1) - start.getDay()); // 12 semanas completas, começando no domingo
  const cells = [];
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const k = dayKey(d), n = count[k] || 0;
    const lvl = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
    cells.push(`<span class="pf-day l${lvl}" title="${d.toLocaleDateString('pt-BR')}: ${n} ${n === 1 ? 'atividade' : 'atividades'}"></span>`);
  }
  return `<div class="pf-heat">${cells.join('')}</div>`;
}

function timeline(H) {
  if (!H.length) return '<p class="pf-empty">Ainda não há atividades. Faça uma lição na Jornada, um exercício ou estude uma música: tudo aparece aqui.</p>';
  const byDay = new Map();
  H.slice().reverse().forEach(e => {
    const k = dayKey(new Date(e.t));
    if (!byDay.has(k)) byDay.set(k, []);
    byDay.get(k).push(e);
  });
  const keys = [...byDay.keys()];
  const todayK = dayKey(new Date());
  const y = new Date(); y.setDate(y.getDate() - 1);
  const label = k => k === todayK ? 'Hoje' : k === dayKey(y) ? 'Ontem' : new Date(k + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  return keys.slice(0, histLimit).map(k => `
    <div class="pf-tl-day">
      <h4>${label(k)} <small>${byDay.get(k).length} ${byDay.get(k).length === 1 ? 'atividade' : 'atividades'}</small></h4>
      <ul>${byDay.get(k).map(e => {
        const [icon, html] = (EVENT_VIEW[e.type] || (() => ['fa-solid fa-circle', esc(e.type)]))(e);
        return `<li><i class="${icon}"></i><span>${html}</span><time>${new Date(e.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time></li>`;
      }).join('')}</ul>
    </div>`).join('') + (keys.length > histLimit ? `<button type="button" class="pf-btn" ${act('profileMore')}><i class="fa-solid fa-chevron-down"></i> Mostrar mais dias (${keys.length - histLimit})</button>` : '');
}

function renderPage() {
  const box = document.getElementById('profile-root');
  const p = active();
  if (!box || !p) return;
  const s = stats();
  const others = reg.list.filter(x => x.id !== p.id);
  const tile = (icon, value, label, sub) => `<div class="pf-tile"><i class="${icon}"></i><strong>${value}</strong><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  box.innerHTML = `
    <div class="pf-head">
      ${avatar(p, true)}
      <div class="pf-head-txt">
        <h2>${esc(p.name)}</h2>
        <p>Perfil neste navegador desde ${new Date(p.created).toLocaleDateString('pt-BR')}</p>
      </div>
      <div class="pf-head-actions">
        <button type="button" class="pf-btn" ${act('profileRename')}><i class="fa-solid fa-pen"></i> Renomear</button>
        <button type="button" class="pf-btn" ${act('profileLogout')}><i class="fa-solid fa-right-from-bracket"></i> Trocar / sair</button>
      </div>
    </div>

    <div class="pf-tiles">
      ${tile('fa-solid fa-fire', s.streak, s.streak === 1 ? 'dia seguido' : 'dias seguidos', `${s.days.size} ${s.days.size === 1 ? 'dia' : 'dias'} de estudo no total`)}
      ${tile('fa-solid fa-route', s.lessons, 'lições da Jornada', `${s.stars} ★ · ${s.xp} XP`)}
      ${tile('fa-solid fa-compact-disc', `${s.mastered}/${s.totalSongs}`, 'músicas dominadas', `${s.learning} praticando`)}
      ${tile('fa-solid fa-dumbbell', s.exDone, 'exercícios feitos', `${s.libRecords} recordes na Agilidade`)}
      ${tile('fa-solid fa-guitar', `${s.chordsDone}/${s.chordsTotal}`, 'acordes no Laboratório', s.quizBest ? `recorde do desafio: ${s.quizBest}` : '')}
      ${tile('fa-solid fa-calendar-check', `${s.cronoSteps}/25`, 'etapas do Cronograma', '')}
    </div>

    <div class="pf-block">
      <h3><i class="fa-solid fa-chart-simple"></i> Últimas 12 semanas</h3>
      ${heatmap(s.H)}
      <div class="pf-heat-legend">menos <span class="pf-day l0"></span><span class="pf-day l1"></span><span class="pf-day l2"></span><span class="pf-day l3"></span><span class="pf-day l4"></span> mais</div>
    </div>

    <div class="pf-block">
      <h3><i class="fa-solid fa-clock-rotate-left"></i> Histórico</h3>
      ${timeline(s.H)}
    </div>

    <div class="pf-block">
      <h3><i class="fa-solid fa-shield-halved"></i> Seus dados</h3>
      <p class="pf-note">O progresso e o histórico ficam <b>só neste navegador</b>. Para levar a outro aparelho, exporte aqui e importe lá, depois de entrar no perfil.</p>
      <div class="pf-row">
        <button type="button" class="pf-btn" ${act('profileExport')}><i class="fa-solid fa-file-export"></i> Exportar progresso</button>
        <label class="pf-btn"><i class="fa-solid fa-file-import"></i> Importar progresso<input type="file" accept="application/json,.json" id="pf-import" hidden></label>
        <button type="button" class="pf-btn danger" ${act('profileDelete')}><i class="fa-solid fa-trash"></i> Apagar este perfil</button>
      </div>
      ${others.length ? `<p class="pf-note">Outros perfis neste navegador:</p><div class="pf-row">${others.map(o => `<button type="button" class="pf-btn" ${act('profilePick', o.id)}>${avatar(o)} ${esc(o.name)}</button>`).join('')}</div>` : ''}
    </div>`;
  const inp = document.getElementById('pf-import');
  if (inp) inp.addEventListener('change', () => importFile(inp.files[0]));
}

function exportData() {
  const p = active();
  if (!p) return;
  const data = {};
  PROFILE_KEYS.forEach(k => { const v = ls.get(k); if (v != null) data[k] = v; });
  const blob = new Blob([JSON.stringify({ app: 'GuitarPulse', version: 1, exportedAt: new Date().toISOString(), profile: { name: p.name }, data }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `guitarpulse-${p.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}-${dayKey(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function importFile(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    let pkg;
    try { pkg = JSON.parse(r.result); } catch (e) { alert('Arquivo inválido.'); return; }
    if (!pkg || pkg.app !== 'GuitarPulse' || typeof pkg.data !== 'object') { alert('Este arquivo não é um progresso exportado do GuitarPulse.'); return; }
    if (!confirm(`Substituir o progresso de "${active().name}" pelo do arquivo (${(pkg.profile && pkg.profile.name) || 'sem nome'}, ${new Date(pkg.exportedAt).toLocaleDateString('pt-BR')})?`)) return;
    clearKeys();
    Object.keys(pkg.data).forEach(k => { if (PROFILE_KEYS.includes(k) && typeof pkg.data[k] === 'string') ls.set(k, pkg.data[k]); });
    location.reload();
  };
  r.readAsText(file);
}

window.GPActions.register({
  profilePick: switchTo,
  profileLogout: logout,
  profileMore: () => { histLimit += 14; renderPage(); },
  profileRename() {
    const p = active();
    const name = p && prompt('Novo nome do perfil:', p.name);
    if (!name || !name.trim()) return;
    p.name = name.trim().slice(0, 30);
    saveReg();
    renderNav();
    renderPage();
  },
  profileExport: exportData,
  profileDelete() {
    const p = active();
    if (p && confirm(`Apagar o perfil "${p.name}" e todo o progresso e histórico dele neste navegador? Isso não pode ser desfeito.`)) remove(p.id);
  }
});

function initUI() {
  renderGate();
  renderNav();
  renderPage();
  document.addEventListener('gp:tab', e => { if (e.detail === 'perfil') renderPage(); });
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', initUI);
else window.addEventListener('load', initUI); // espera os módulos (Músicas) para as estatísticas

})();
