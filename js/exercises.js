/* ==========================================================================
   GuitarPulse — Exercícios técnicos (aba #exercicios), no mesmo modelo das Músicas
   - Lista: treino de hoje (zera a cada dia), dias seguidos, filtros por categoria e busca.
   - Exercício: roteiro (entenda → devagar com metrônomo → pista da Jornada → meta de BPM),
     tablatura, metrônomo, Regra de Ouro, atalhos e os 4 eixos; recorde de BPM limpo.
   Dados: data/exercises.js. Progresso local: localStorage gp_exercises_v1 =
     { days: {'AAAA-MM-DD': [ids feitos]}, best: {id: bpm}, last }.
   ========================================================================== */
(function () {
'use strict';

const D = window.GP_DATA || {};
const EXS = D.exercises || [];
const CATS = D.exerciseCategories || {};
const TABS = D.tabs || {};
const STORE = 'gp_exercises_v1';
const MODE_KEY = 'guitarpulse_crono_mode_v1';
const LEVEL = { easy: '<i class="lvl-dot easy"></i>Iniciante', normal: '<i class="lvl-dot normal"></i>Intermediário', hard: '<i class="lvl-dot hard"></i>Avançado' };

const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const actOn = (ev, name, ...args) => window.GPActions.attrsOn(ev, name, ...args);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const toast = (msg, type) => { if (typeof window.showCronoToast === 'function') window.showCronoToast(msg, type || 'info'); };
const log = (type, ex, data) => { if (window.GPHistory) window.GPHistory.log(type, Object.assign({ id: ex.id, title: ex.title }, data || {})); };

// ---------------- estado ----------------
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let state = { days: {}, best: {}, last: null };
function load() {
  try { Object.assign(state, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { /* ignore */ }
  state.days = state.days || {};
  state.best = state.best || {};
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } }
const today = () => state.days[dayKey()] || [];
const doneToday = id => today().includes(id);
function streak() {
  let n = 0;
  const d = new Date();
  if (!(state.days[dayKey(d)] || []).length) d.setDate(d.getDate() - 1); // hoje ainda pode contar
  while ((state.days[dayKey(d)] || []).length) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function setDone(id, on) {
  const k = dayKey();
  const list = (state.days[k] || []).filter(x => x !== id);
  if (on) list.push(id);
  if (list.length) state.days[k] = list; else delete state.days[k];
  save();
}
const minutes = ex => {
  let mode = 'full';
  try { mode = localStorage.getItem(MODE_KEY) || 'full'; } catch (e) { /* ignore */ }
  return mode === 'express' ? ex.minutes.express : ex.minutes.full;
};

// ---------------- filtros ----------------
let filter = { cat: 'all', q: '' };
let current = null;
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function matches(ex) {
  if (filter.cat !== 'all' && ex.category !== filter.cat) return false;
  if (filter.q) {
    const hay = fold([ex.title, (CATS[ex.category] || {}).label, (ex.intro || []).map(i => i.html).join(' ')].join(' '));
    if (!fold(filter.q).split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
const visible = () => EXS.filter(matches);
const durBadge = ex => `<span class="crono-duration-badge sg-tag" data-express="${ex.minutes.express} min" data-full="${ex.minutes.full} min"><i class="fa-solid fa-clock"></i> ${minutes(ex)} min</span>`;

// ---------------- lista ----------------
function renderList() {
  const box = document.getElementById('ex-list-body');
  if (!box) return;
  const done = EXS.filter(e => doneToday(e.id)).length;
  const pct = EXS.length ? Math.round(done / EXS.length * 100) : 0;
  const st = streak();
  const totalMin = EXS.reduce((a, e) => a + minutes(e), 0);
  const nextUp = EXS.find(e => !doneToday(e.id));
  const chips = [['all', 'Todos', 'fa-solid fa-layer-group']].concat(Object.entries(CATS).map(([k, c]) => [k, c.label, c.icon])).map(([k, t, ic]) => {
    const n = k === 'all' ? EXS.length : EXS.filter(e => e.category === k).length;
    return `<button type="button" class="sg-chip ${filter.cat === k ? 'active' : ''}" ${act('exFilter', 'cat', k)}><i class="${ic}"></i> ${t} <small>${n}</small></button>`;
  }).join('');

  box.innerHTML = `
    <div class="sg-overview">
      <div class="sg-progress">
        <div class="sg-progress-head">
          <span><i class="fa-solid fa-dumbbell"></i> Treino de hoje: <strong id="ex-today-count">${done} de ${EXS.length}</strong></span>
          <span class="sg-muted">${st ? `🔥 ${st} ${st > 1 ? 'dias seguidos' : 'dia'} · ` : ''}~${totalMin} min no total</span>
        </div>
        <div class="sg-bar green"><span style="width:${pct}%"></span></div>
      </div>
      ${nextUp ? `<button type="button" class="sg-continue" ${act('exOpen', nextUp.id)}>
        <span class="sg-eyebrow">${done ? 'Continue o treino de hoje' : 'Comece o treino de hoje'}</span>
        <strong>${esc(nextUp.title)}</strong><small>${esc((CATS[nextUp.category] || {}).label)} · ${minutes(nextUp)} min</small>
        <i class="fa-solid fa-arrow-right"></i>
      </button>` : `<div class="sg-continue done"><span class="sg-eyebrow">Treino de hoje completo</span><strong>Todos os ${EXS.length} exercícios feitos 🎉</strong><small>Volte amanhã para manter a sequência.</small></div>`}
    </div>
    <div class="sg-filters">
      <div class="sg-chips">${chips}
        <label class="sg-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="search" id="ex-search" placeholder="Buscar exercício…" value="${esc(filter.q)}" ${actOn('input', 'exFilter', 'q', '$value')}></label>
      </div>
    </div>
    <div id="ex-grid"></div>`;
  renderGrid();
}

function renderGrid() {
  const grid = document.getElementById('ex-grid');
  if (!grid) return;
  const list = visible();
  if (!list.length) { grid.innerHTML = '<p class="sg-empty">Nenhum exercício com esse filtro.</p>'; return; }
  grid.innerHTML = Object.entries(CATS).map(([k, c]) => {
    const items = list.filter(e => e.category === k);
    if (!items.length) return '';
    return `<div class="sg-level">
      <h3 class="sg-level-title"><i class="${c.icon}"></i> ${c.label} <small>${items.length}</small></h3>
      <div class="sg-grid">${items.map(exCard).join('')}</div>
    </div>`;
  }).join('');
}

function exCard(ex) {
  const done = doneToday(ex.id);
  const best = state.best[ex.id];
  return `<button type="button" class="sg-card ${done ? 'st-mastered' : ''}" id="ex-card-${esc(ex.id)}" data-level="${ex.level}" ${act('exOpen', ex.id)}>
    <span class="sg-card-top">
      <i class="${esc(ex.icon)} sg-card-ico" style="color:${esc(ex.color)}"></i>
      <span class="sg-status ${done ? 'st-done' : ''}"><i class="${done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i> ${done ? 'Feito hoje' : 'A fazer hoje'}</span>
    </span>
    <strong>${esc(ex.title)}</strong>
    <small>${LEVEL[ex.level]}</small>
    <span class="sg-card-meta">
      <span title="Duração"><i class="fa-solid fa-clock"></i> ${minutes(ex)} min</span>
      <span title="Início → meta"><i class="fa-solid fa-stopwatch"></i> ${ex.bpm}→${ex.goalBpm}</span>
      ${best ? `<span class="sg-best" title="Seu recorde limpo"><i class="fa-solid fa-trophy"></i> ${best}</span>` : ''}
    </span>
  </button>`;
}

// ---------------- exercício ----------------
const lessonsFor = id => (window.GPTabLibrary && window.GPTabLibrary.lessonsFor ? window.GPTabLibrary.lessonsFor('exercise', id) : []);
const parkMetro = () => window.GPMetronome && window.GPMetronome.park();
function mountMetro() {
  const slot = document.getElementById('ex-metro-slot');
  if (slot && window.GPMetronome) window.GPMetronome.mount(slot);
}

function extraBtn(a) {
  if (a.teacher != null) return `<button type="button" class="sg-mini" ${act('exExtra', 'teacher', a.teacher)}><i class="fa-solid fa-chalkboard-user"></i> ${esc(a.label)}</button>`;
  if (a.chord) return `<button type="button" class="sg-mini" ${act('exExtra', 'chord', a.chord)}><i class="fa-solid fa-crosshairs"></i> ${esc(a.label)}</button>`;
  if (a.tab) return `<button type="button" class="sg-mini" ${act('exExtra', 'tab', a.tab)}><i class="fa-solid fa-stopwatch"></i> ${esc(a.label)}</button>`;
  return '';
}

function renderDetail() {
  const ex = EXS.find(x => x.id === current);
  const box = document.getElementById('ex-detail-body');
  if (!ex || !box) return;
  parkMetro();
  const list = visible().some(x => x.id === ex.id) ? visible() : EXS;
  const i = list.findIndex(x => x.id === ex.id);
  const prev = list[i - 1], next = list[i + 1];
  const done = doneToday(ex.id);
  const best = state.best[ex.id];
  const lessons = lessonsFor(ex.id);
  const chordActs = (ex.actions || []).filter(a => a.chord);

  box.innerHTML = `
    <div class="sg-detail-nav">
      <button type="button" class="sg-back" ${act('exBack')}><i class="fa-solid fa-arrow-left"></i> Todos os exercícios</button>
      <span class="sg-pager">
        <button type="button" class="sg-mini" ${prev ? act('exOpen', prev.id) : 'disabled'} title="${prev ? esc(prev.title) : ''}"><i class="fa-solid fa-chevron-left"></i> Anterior</button>
        <button type="button" class="sg-mini" ${next ? act('exOpen', next.id) : 'disabled'} title="${next ? esc(next.title) : ''}">Próximo <i class="fa-solid fa-chevron-right"></i></button>
      </span>
    </div>

    <header class="sg-detail-head">
      <i class="${esc(ex.icon)} sg-detail-ico"></i>
      <div>
        <h2>${esc(ex.title)}</h2>
        <p class="sg-muted">${esc((CATS[ex.category] || {}).label)}</p>
        <div class="sg-tags">
          <span class="sg-lvl ${ex.level}">${LEVEL[ex.level]}</span>
          ${durBadge(ex)}
          <span class="sg-tag"><i class="fa-solid fa-flag-checkered"></i> Meta ${ex.goalBpm} BPM</span>
          ${best ? `<span class="sg-tag best"><i class="fa-solid fa-trophy"></i> Seu recorde ${best} BPM</span>` : ''}
        </div>
      </div>
      <button type="button" class="sg-today ${done ? 'active' : ''}" ${act('exToggleToday', ex.id)}>
        <i class="${done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i> ${done ? 'Feito hoje!' : 'Marcar como feito hoje'}
      </button>
    </header>

    <ol class="sg-steps">
      <li><span class="sg-step-n">1</span><div><strong>Entenda o movimento</strong><small>${ex.tab ? 'Leia o objetivo e a tablatura antes de tocar.' : 'Leia a mecânica e treine o movimento devagar, sem pressa.'}</small></div></li>
      <li><span class="sg-step-n">2</span><div><strong>Devagar com metrônomo</strong><small>Comece a ${ex.bpm} BPM, limpo e relaxado.</small></div>
        <button type="button" class="sg-mini" ${act('exMetro', ex.id, ex.bpm)}><i class="fa-solid fa-play"></i> ${ex.bpm} BPM</button></li>
      <li><span class="sg-step-n">3</span><div><strong>${lessons.length ? 'Treine na pista' : 'Confira no Laboratório'}</strong><small>${lessons.length ? 'A Jornada escuta você tocar e mostra cada acerto.' : 'O microfone confere se cada acorde soa limpo.'}</small></div>
        ${lessons.length ? `<button type="button" class="sg-mini primary" ${act('exTrain', ex.id)}><i class="fa-solid fa-gauge-high"></i> Treinar</button>` : chordActs.map(extraBtn).join('')}</li>
      <li><span class="sg-step-n">4</span><div><strong>Chegue à meta</strong><small>Suba 5 BPM quando sair limpo até ${ex.goalBpm} BPM e anote seu recorde.</small></div>
        <span class="sg-best-form">
          <button type="button" class="sg-mini" ${act('exMetro', ex.id, ex.goalBpm)}><i class="fa-solid fa-play"></i> ${ex.goalBpm}</button>
          <input type="number" id="ex-best-input" min="30" max="300" placeholder="${best || ex.bpm}" aria-label="Seu BPM limpo">
          <button type="button" class="sg-mini" ${act('exSaveBest', ex.id)} title="Salvar o maior BPM em que você tocou limpo"><i class="fa-solid fa-floppy-disk"></i> Salvar</button>
        </span></li>
    </ol>

    <div class="sg-detail-grid">
      <div class="sg-parts">
        ${(ex.intro || []).map(p => `<p class="sg-intro"><strong>${esc(p.label)}:</strong> ${p.html}</p>`).join('')}
        ${ex.rule ? `<p class="sg-rule"><i class="fa-solid fa-triangle-exclamation"></i> <strong>Regra de Ouro:</strong> ${ex.rule}</p>` : ''}
        ${ex.tab ? `<div class="sg-part"><pre class="riff-pre">${esc(TABS[ex.tab] || '')}</pre></div>` : ''}
        ${(ex.modules || []).length ? `<div class="sg-modules">${ex.modules.map(m => `<div><strong>${esc(m.title)}</strong><small>${esc(m.focus)}</small></div>`).join('')}</div>` : ''}
      </div>
      <aside class="sg-side">
        <div id="ex-metro-slot"></div>
        ${(ex.actions || []).filter(a => !a.chord || lessons.length).length ? `<div class="sg-howto"><h3 class="sg-h"><i class="fa-solid fa-link"></i> Pratique também</h3>
          <div class="sg-extra">${(ex.actions || []).filter(a => !a.chord || lessons.length).map(extraBtn).join('')}</div></div>` : ''}
      </aside>
    </div>

    <h3 class="sg-h"><i class="fa-solid fa-chalkboard-user"></i> Os 4 eixos do Professor</h3>
    <div class="riff-tips-grid">
      ${ex.tips.map(t => `<div class="tip-box"><div class="tip-header"><i class="${esc(t.icon)}"></i> ${esc(t.title)}</div><p class="tip-desc">${t.html}</p></div>`).join('')}
    </div>`;
  mountMetro();
}

function show(view) {
  const lv = document.getElementById('ex-list-view'), dv = document.getElementById('ex-detail-view');
  if (lv) lv.hidden = view !== 'list';
  if (dv) dv.hidden = view !== 'detail';
}

function open(id) {
  if (!EXS.some(e => e.id === id)) return;
  current = id;
  state.last = id;
  save();
  const sec = document.getElementById('exercicios');
  if (sec && !sec.classList.contains('active') && typeof window.showTab === 'function') window.showTab('exercicios');
  renderDetail();
  show('detail');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function back() {
  const id = current;
  current = null;
  parkMetro();
  renderList();
  show('list');
  const card = id && document.getElementById('ex-card-' + id);
  if (card) card.scrollIntoView({ block: 'center' });
}

// ---------------- ações ----------------
const ACTIONS = {
  exOpen: open,
  exBack: back,
  exFilter(k, v) {
    filter[k] = v;
    if (k === 'q') { renderGrid(); return; }
    renderList();
  },
  exToggleToday(id) {
    const ex = EXS.find(e => e.id === id);
    if (!ex) return;
    const on = !doneToday(id);
    setDone(id, on);
    if (on) {
      log('exercise-done', ex, { minutes: minutes(ex) });
      const n = today().length;
      toast(n === EXS.length ? 'Treino de hoje completo!' : `Exercício feito! ${n} de ${EXS.length} hoje.`, n === EXS.length ? 'gold' : 'success');
    }
    if (current) renderDetail(); else renderList();
  },
  exMetro(id, bpm) {
    const M = window.GPMetronome;
    if (!M) return;
    M.setBpm(bpm);
    if (!M.isPlaying()) M.start();
    toast(`⏱️ Metrônomo em ${bpm} BPM`, 'info');
  },
  exSaveBest(id) {
    const ex = EXS.find(e => e.id === id);
    const inp = document.getElementById('ex-best-input');
    const v = inp ? parseInt(inp.value, 10) : NaN;
    if (!ex || !(v >= 30 && v <= 300)) { toast('Digite o BPM em que você tocou limpo (30 a 300).', 'info'); return; }
    const old = state.best[id] || 0;
    state.best[id] = Math.max(old, v);
    save();
    log('exercise-bpm', ex, { bpm: v, record: v > old });
    toast(v > old ? `Novo recorde: ${v} BPM!` : `Anotado: ${v} BPM (recorde ${old}).`, v > old ? 'gold' : 'info');
    renderDetail();
  },
  exTrain(id) {
    const l = lessonsFor(id)[0];
    if (!l || typeof window.journeyOpenLibrary !== 'function') return;
    const M = window.GPMetronome;
    if (M && M.isPlaying()) M.stop(); // a pista tem o próprio clique
    window.journeyOpenLibrary(l.id);
  },
  exExtra(kind, arg) {
    if (kind === 'teacher') window.GPActions.call('openRiffInTeacher', arg);
    else if (kind === 'chord') window.GPActions.call('openChordInTrainer', arg);
    else if (kind === 'tab' && typeof window.showTab === 'function') window.showTab(arg);
  }
};

function init() {
  if (!document.getElementById('ex-root')) return;
  load();
  document.addEventListener('gp:tab', e => {
    if (e.detail !== 'exercicios') return;
    if (current) mountMetro(); else renderList(); // o dia pode ter virado
  });
  renderList();
  show('list');
}

window.GPExercises = { open, list: () => EXS, doneToday, best: id => state.best[id] || null, streak };
window.GPActions.register(ACTIONS);
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else init();

})();
