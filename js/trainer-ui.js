/* ==========================================================================
   GuitarPulse — Laboratório de Acordes (aba #treinador), no mesmo modelo de Músicas, Exercícios,
   Professor e Cronograma.
   - Lista: acordes tocados, "continue de onde parou", Modo Desafio, filtros por família e busca,
     um cartão por acorde (diagrama, fórmula, nível) agrupado por família.
   - Acorde aberto: roteiro (ouvir → montar a fôrma → ligar a escuta → tocar e conferir), diagrama,
     tabela das cordas e o que a escuta ouve. A escuta e o som ficam em js/trainer-engine.js, que
     avisa este módulo pelos ganchos chordChanged / completed / quizChanged / quizScore.
   Progresso local: localStorage gp_lab_v1 = { done: {chordId: {times, modes: {strum, single, midi}, last}}, last, quizBest }.
   ========================================================================== */
(function () {
'use strict';

const STORE = 'gp_lab_v1';
const CHORDS = () => (window.GP_DATA && window.GP_DATA.chords) || [];
const FAMILIES = [
  ['Maiores', 'Maiores', 'A base de quase toda música.'],
  ['Menores', 'Menores', 'O som mais escuro: mesma fôrma com a terça menor.'],
  ['Com 7ª', 'Com 7ª', 'Tensão que pede resolução: blues e MPB.'],
  ['Power Chords', 'Power chords', 'Tônica e quinta: o som do rock com distorção.'],
  ['Aumentados', 'Aumentados (#5)', 'Quinta aumentada: passagem e suspense.']
];
const MODE_NAME = { strum: 'batida', single: 'corda a corda', midi: 'MIDI' };
const LEVEL = { easy: '<i class="lvl-dot easy"></i>Iniciante', normal: '<i class="lvl-dot normal"></i>Intermediário', hard: '<i class="lvl-dot hard"></i>Avançado' };
const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const actOn = (evt, name, ...args) => window.GPActions.attrsOn(evt, name, ...args);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

let state = { done: {}, last: null, quizBest: 0 };
try { Object.assign(state, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { /* ignore */ }
state.done = state.done && typeof state.done === 'object' ? state.done : {};
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } };

let filter = { family: 'all', q: '' };
let current = null; // id do acorde aberto (null = lista)
let opening = false; // o desafio está abrindo o acorde (não encerra o desafio)

// nível didático da fôrma (regras do Professor: pestana = avançado; power chord/aumentado/fora da 1ª posição = intermediário)
function levelOf(c) {
  if (c.barre) return 'hard';
  if (c.family === 'power' || c.family === 'aumentado' || c.fretLabel || (c.startFret || 1) > 1) return 'normal';
  return 'easy';
}
const strings = c => c.frets.filter(f => f >= 0).length;

// ordem da lista: família, depois a ordem de data/chords.js
function ordered() {
  const all = CHORDS();
  const known = FAMILIES.map(f => f[0]);
  return FAMILIES.flatMap(([fam]) => all.filter(c => c.category === fam)).concat(all.filter(c => !known.includes(c.category)));
}
function visible() {
  const q = norm(filter.q);
  return ordered().filter(c => (filter.family === 'all' || c.category === filter.family) &&
    (!q || norm(c.name).includes(q) || norm(c.id).includes(q) || norm(c.notes.join(' ')).includes(q)));
}

// ---------------- lista ----------------
function renderList() {
  const box = document.getElementById('lab-list-body');
  if (!box) return;
  const all = ordered();
  const done = all.filter(c => state.done[c.id]);
  const pct = all.length ? Math.round(done.length / all.length * 100) : 0;
  const byMode = m => all.filter(c => state.done[c.id] && state.done[c.id].modes && state.done[c.id].modes[m]).length;
  const last = state.last && all.find(c => c.id === state.last && !state.done[c.id]);
  const next = last || all.find(c => !state.done[c.id] && levelOf(c) === 'easy') || all.find(c => !state.done[c.id]);

  const chips = [['all', 'Todos']].concat(FAMILIES.map(f => [f[0], f[1]])).map(([k, t]) => {
    const n = k === 'all' ? all.length : all.filter(c => c.category === k).length;
    return `<button type="button" class="sg-chip ${filter.family === k ? 'active' : ''}" ${act('labFilter', 'family', k)}>${esc(t)} <small>${n}</small></button>`;
  }).join('');

  box.innerHTML = `
    <div class="sg-overview">
      <div class="sg-progress">
        <div class="sg-progress-head">
          <span><i class="fa-solid fa-guitar"></i> <strong id="lab-done-count">${done.length} de ${all.length}</strong> acordes tocados</span>
          <span class="sg-muted">${byMode('strum')} na batida · ${byMode('single')} corda a corda · ${pct}%</span>
        </div>
        <div class="sg-bar green"><span style="width:${pct}%"></span></div>
      </div>
      ${next ? `<button type="button" class="sg-continue" id="lab-continue" ${act('labOpen', next.id)}>
        <span class="sg-eyebrow">${last ? 'Continue de onde parou' : done.length ? 'Próximo acorde' : 'Comece por aqui'}</span>
        <strong>${esc(next.name)}</strong><small>${esc(next.category)} · ${strings(next)} cordas · ${LEVEL[levelOf(next)]}</small>
        <i class="fa-solid fa-arrow-right"></i>
      </button>` : `<div class="sg-continue done"><span class="sg-eyebrow">Todos tocados</span><strong>Você tocou os ${all.length} acordes 🎉</strong><small>Agora teste a troca rápida no Modo Desafio.</small></div>`}
    </div>
    <button type="button" class="lab-quiz-card" id="lab-quiz-start" ${act('labQuiz')}>
      <i class="fa-solid fa-bullseye"></i>
      <span><strong>Modo Desafio</strong><small>O site sorteia acordes ${filter.family === 'all' ? 'de todas as famílias' : `da família <b>${esc(filter.family)}</b>`} e confere cada um pela escuta.${state.quizBest ? ` Seu recorde: <b>${state.quizBest}</b> seguidos.` : ''}</small></span>
      <i class="fa-solid fa-arrow-right"></i>
    </button>
    <div class="sg-filters">
      <div class="sg-chips">${chips}
        <label class="sg-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="search" id="lab-search" placeholder="Buscar acorde ou nota (ex.: C, F#m, G5)…" value="${esc(filter.q)}" ${actOn('input', 'labFilter', 'q', '$value')} aria-label="Buscar acorde"></label>
      </div>
    </div>
    <div id="lab-grid"></div>`;
  renderGrid();
}

function renderGrid() {
  const grid = document.getElementById('lab-grid');
  if (!grid) return;
  const list = visible();
  if (!list.length) { grid.innerHTML = '<p class="sg-empty">Nenhum acorde com esse filtro.</p>'; return; }
  grid.innerHTML = FAMILIES.map(([fam, title, hint]) => {
    const items = list.filter(c => c.category === fam);
    if (!items.length) return '';
    const nDone = items.filter(c => state.done[c.id]).length;
    return `<div class="sg-level">
      <h3 class="sg-level-title">${esc(title)} <small>${nDone ? `${nDone} de ${items.length} tocados` : items.length}</small></h3>
      <p class="lab-family-hint">${esc(hint)}</p>
      <div class="sg-grid lab-grid">${items.map(chordCard).join('')}</div>
    </div>`;
  }).join('');
}

function chordCard(c) {
  const d = state.done[c.id];
  const lvl = levelOf(c);
  const svg = window.GPAudio && window.GPAudio.chordSVG ? window.GPAudio.chordSVG(c) : '';
  return `<button type="button" class="sg-card lab-card ${d ? 'st-mastered' : ''}" id="lab-card-${esc(c.id)}" data-level="${lvl}" ${act('labOpen', c.id)} aria-label="Acorde ${esc(c.name)}">
    <span class="sg-card-top">
      <strong class="lab-card-name">${esc(c.name)}</strong>
      <span class="sg-status ${d ? 'st-done' : ''}"><i class="${d ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i> ${d ? `Tocado${d.times > 1 ? ` ${d.times}×` : ''}` : 'A tocar'}</span>
    </span>
    <span class="lab-card-svg" aria-hidden="true">${svg}</span>
    <small>${LEVEL[lvl]} · ${strings(c)} cordas${c.barre ? ' · pestana' : ''}</small>
  </button>`;
}

// ---------------- acorde aberto ----------------
function renderHead() {
  const head = document.getElementById('lab-detail-head');
  const c = CHORDS().find(x => x.id === current);
  if (!head || !c) return;
  const quiz = window.GPLab && window.GPLab.quizActive();
  const list = visible();
  const i = list.findIndex(x => x.id === c.id);
  const prev = i > 0 ? list[i - 1] : null, next = i >= 0 ? list[i + 1] : null;
  const d = state.done[c.id];
  const lvl = levelOf(c);
  const modes = d && d.modes ? Object.keys(MODE_NAME).filter(m => d.modes[m]).map(m => MODE_NAME[m]) : [];
  const barreTxt = c.barre ? `Pestana na ${c.barre.fret}ª casa` : '';
  head.innerHTML = `
    <div class="sg-detail-nav">
      <button type="button" class="sg-back" ${act('labBack')}><i class="fa-solid fa-arrow-left"></i> Todos os acordes</button>
      ${quiz ? '' : `<span class="sg-pager">
        <button type="button" class="sg-mini" ${prev ? act('labOpen', prev.id) : 'disabled'} title="${prev ? esc(prev.name) : ''}"><i class="fa-solid fa-chevron-left"></i> Anterior</button>
        <button type="button" class="sg-mini" ${next ? act('labOpen', next.id) : 'disabled'} title="${next ? esc(next.name) : ''}">Próximo <i class="fa-solid fa-chevron-right"></i></button>
      </span>`}
    </div>
    <header class="sg-detail-head">
      <span class="sg-detail-ico lab-detail-name" aria-hidden="true">${esc(c.name.split(' ')[0])}</span>
      <div>
        <h2 id="view-name">${esc(c.name)}</h2>
        <p class="sg-muted" id="view-formula">Fórmula: ${esc(c.formula)} · notas ${esc([...new Set(c.notes.filter(n => n !== '-'))].join(', '))}</p>
        <div class="sg-tags">
          <span class="sg-tag" id="view-category">${esc(c.category)}</span>
          <span class="sg-lvl ${lvl}">${LEVEL[lvl]}</span>
          <span class="sg-tag"><i class="fa-solid fa-grip-lines-vertical"></i> ${strings(c)} cordas</span>
          ${barreTxt ? `<span class="sg-tag"><i class="fa-solid fa-hand"></i> ${barreTxt}</span>` : ''}
          ${d ? `<span class="sg-tag best"><i class="fa-solid fa-trophy"></i> Tocado ${d.times}×${modes.length ? ` · ${modes.join(', ')}` : ''}</span>` : ''}
        </div>
      </div>
    </header>`;
}

function show(view) {
  const lv = document.getElementById('lab-list-view'), dv = document.getElementById('lab-detail-view');
  if (lv) lv.hidden = view !== 'list';
  if (dv) dv.hidden = view !== 'detail';
}

function open(id) {
  const c = CHORDS().find(x => x.id === id);
  if (!c) return;
  const sec = document.getElementById('treinador');
  if (sec && !sec.classList.contains('active') && typeof window.showTab === 'function') window.showTab('treinador');
  // abrir um acorde pela lista ou pelo Cronograma encerra o desafio
  if (window.GPLab && window.GPLab.quizActive() && !opening) window.GPLab.toggleQuizMode(false);
  current = c.id;
  state.last = c.id;
  save();
  show('detail');
  if (typeof window.selectChord === 'function') window.selectChord(c.id); // dispara chordChanged → cabeçalho
  else renderHead();
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function back() {
  const id = current;
  if (window.GPLab && window.GPLab.quizActive()) window.GPLab.toggleQuizMode(false);
  current = null;
  renderList();
  show('list');
  const card = id && document.getElementById('lab-card-' + id);
  if (card) card.scrollIntoView({ block: 'center' });
}

function startQuiz() {
  const pool = visible().length ? visible() : ordered();
  opening = true;
  open(pool[0].id);
  opening = false;
  if (window.GPLab) window.GPLab.toggleQuizMode(true);
}

// ---------------- ganchos do motor ----------------
function chordChanged(chord) {
  if (current == null) return; // a lista continua na tela (ex.: o motor escolhe o 1º acorde ao carregar)
  current = chord.id;
  renderHead();
}

function completed(chord, mode) {
  const d = state.done[chord.id] || { times: 0, modes: {} };
  d.times++;
  d.modes = d.modes || {};
  d.modes[mode] = (d.modes[mode] || 0) + 1;
  d.last = Date.now();
  state.done[chord.id] = d;
  save();
  if (window.GPHistory) window.GPHistory.once('chord', { id: chord.id, title: chord.name, mode });
  if (current === chord.id) renderHead();
}

function quizChanged(active) {
  const panel = document.getElementById('quiz-panel');
  if (panel) panel.classList.toggle('active', active);
  if (current != null) renderHead();
}

function quizScore(score) {
  if (score > (state.quizBest || 0)) {
    state.quizBest = score;
    save();
    if (window.GPHistory) window.GPHistory.log('lab-quiz', { id: 'quiz', title: 'Modo Desafio', score });
  }
}

window.GPActions.register({
  labOpen: open,
  labBack: back,
  labQuiz: startQuiz,
  labFilter(key, value) {
    if (key === 'family') { filter.family = value; renderList(); return; }
    filter.q = value || '';
    renderGrid();
  }
});
window.GPTrainerUI = {
  open, back, chordChanged, completed, quizChanged, quizScore,
  pool: () => visible(),
  current: () => current
};

function init() {
  if (!document.getElementById('lab-list-body')) return;
  renderList();
  show('list');
  document.addEventListener('gp:tab', e => { if (e.detail === 'treinador' && current == null) renderList(); });
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else init();

})();
