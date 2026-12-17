/* ==========================================================================
   GuitarPulse — Professor Virtual (aba #guitar-teacher), no mesmo modelo de Músicas e Exercícios
   - Lista: riffs concluídos, "continue de onde parou" e um cartão por riff.
   - Riff aberto: roteiro (ligar a escuta → nota a nota → pista da Jornada → a música completa),
     o treino nota a nota (js/guitar-teacher-engine.js), o que o professor ouve e os 4 eixos
     da música (data/songs.js).
   Progresso local: localStorage gp_teacher_v1 = { done: {riffId: {times, best, bestCombo, last}}, last }.
   ========================================================================== */
(function () {
'use strict';

const STORE = 'gp_teacher_v1';
const LEVEL = { easy: '<i class="lvl-dot easy"></i>Iniciante', normal: '<i class="lvl-dot normal"></i>Intermediário', medium: '<i class="lvl-dot normal"></i>Intermediário', hard: '<i class="lvl-dot hard"></i>Avançado' };
const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const engine = () => window.guitarTeacher;
const riffs = () => (engine() && engine().practiceRiffs) || [];
const songOf = r => ((window.GP_DATA && window.GP_DATA.songs) || []).find(s => s.id === r.song) || {};

let state = { done: {}, last: null };
try { Object.assign(state, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { /* ignore */ }
state.done = state.done || {};
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } };

let current = null; // índice do riff aberto

// ---------------- lista ----------------
function renderList() {
  const box = document.getElementById('teacher-list-body');
  if (!box) return;
  const R = riffs();
  const done = R.filter(r => state.done[r.id]).length;
  const pct = R.length ? Math.round(done / R.length * 100) : 0;
  const lastIdx = R.findIndex(r => r.id === state.last);
  const nextIdx = lastIdx >= 0 && !state.done[R[lastIdx].id] ? lastIdx : R.findIndex(r => !state.done[r.id]);
  const next = R[nextIdx];
  box.innerHTML = `
    <div class="sg-overview">
      <div class="sg-progress">
        <div class="sg-progress-head">
          <span><i class="fa-solid fa-chalkboard-user"></i> <strong id="teacher-done-count">${done} de ${R.length}</strong> riffs concluídos</span>
          <span class="sg-muted">${pct}%</span>
        </div>
        <div class="sg-bar"><span style="width:${pct}%"></span></div>
      </div>
      ${next ? `<button type="button" class="sg-continue" ${act('teacherOpen', nextIdx)}>
        <span class="sg-eyebrow">${nextIdx === lastIdx ? 'Continue de onde parou' : done ? 'Próximo riff' : 'Comece por aqui'}</span>
        <strong>${esc(next.title)}</strong><small>${esc(next.artist)} · ${next.notes.length} notas</small>
        <i class="fa-solid fa-arrow-right"></i>
      </button>` : `<div class="sg-continue done"><span class="sg-eyebrow">Todos concluídos</span><strong>Você tocou os ${R.length} riffs 🎉</strong><small>Repita para melhorar a precisão ou treine na pista da Jornada.</small></div>`}
    </div>
    <div class="sg-grid">${R.map(riffCard).join('')}</div>`;
}

function riffCard(r, i) {
  const s = songOf(r);
  const d = state.done[r.id];
  const lvl = s.level || r.difficulty;
  return `<button type="button" class="sg-card ${d ? 'st-mastered' : ''}" id="teacher-card-${esc(r.id)}" data-level="${lvl === 'medium' ? 'normal' : lvl}" ${act('teacherOpen', i)}>
    <span class="sg-card-top">
      <i class="${esc(s.icon || 'fa-solid fa-guitar')} sg-card-ico"></i>
      <span class="sg-status ${d ? 'st-done' : ''}"><i class="${d ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i> ${d ? `Concluído${d.times > 1 ? ` ${d.times}×` : ''}` : 'A tocar'}</span>
    </span>
    <strong>${esc(r.title)}</strong>
    <small>${esc(r.artist)} · ${LEVEL[lvl] || ''}</small>
    <span class="sg-card-meta">
      <span title="Notas"><i class="fa-solid fa-music"></i> ${r.notes.length} notas</span>
      <span title="Andamento"><i class="fa-solid fa-stopwatch"></i> ${r.bpm}</span>
      ${d && d.best != null ? `<span class="sg-best" title="Sua melhor precisão"><i class="fa-solid fa-bullseye"></i> ${d.best}%</span>` : ''}
    </span>
  </button>`;
}

// ---------------- riff aberto ----------------
function renderHead() {
  const R = riffs(), r = R[current];
  const head = document.getElementById('teacher-detail-head');
  if (!r || !head) return;
  const s = songOf(r);
  const d = state.done[r.id];
  const lvl = s.level || r.difficulty;
  const prev = R[current - 1], next = R[current + 1];
  head.innerHTML = `
    <div class="sg-detail-nav">
      <button type="button" class="sg-back" ${act('teacherBack')}><i class="fa-solid fa-arrow-left"></i> Todos os riffs</button>
      <span class="sg-pager">
        <button type="button" class="sg-mini" ${prev ? act('teacherOpen', current - 1) : 'disabled'} title="${prev ? esc(prev.title) : ''}"><i class="fa-solid fa-chevron-left"></i> Anterior</button>
        <button type="button" class="sg-mini" ${next ? act('teacherOpen', current + 1) : 'disabled'} title="${next ? esc(next.title) : ''}">Próximo <i class="fa-solid fa-chevron-right"></i></button>
      </span>
    </div>
    <header class="sg-detail-head">
      <i class="${esc(s.icon || 'fa-solid fa-guitar')} sg-detail-ico"></i>
      <div>
        <h2 id="active-riff-title">${esc(r.title)}</h2>
        <p class="sg-muted" id="active-riff-artist">${esc(r.artist)}</p>
        <div class="sg-tags">
          <span class="sg-lvl ${lvl === 'medium' ? 'normal' : lvl}">${LEVEL[lvl] || ''}</span>
          ${r.key ? `<span class="sg-tag"><i class="fa-solid fa-music"></i> ${esc(r.key)}</span>` : ''}
          <span class="sg-tag"><i class="fa-solid fa-list-ol"></i> ${r.notes.length} notas</span>
          <span class="sg-tag" id="active-riff-bpm"><i class="fa-solid fa-stopwatch"></i> ${r.bpm} BPM</span>
          ${d ? `<span class="sg-tag best"><i class="fa-solid fa-trophy"></i> Concluído ${d.times}× · melhor ${d.best}%</span>` : ''}
        </div>
      </div>
    </header>`;
  const tips = document.getElementById('teacher-tips');
  if (tips) tips.innerHTML = (s.tips || []).map(t => `<div class="tip-box"><div class="tip-header"><i class="${esc(t.icon)}"></i> ${esc(t.title)}</div><p class="tip-desc">${t.html}</p></div>`).join('');
}

function show(view) {
  const lv = document.getElementById('teacher-list-view'), dv = document.getElementById('teacher-detail-view');
  if (lv) lv.hidden = view !== 'list';
  if (dv) dv.hidden = view !== 'detail';
}

function open(index) {
  const R = riffs();
  index = Number(index);
  if (!R[index]) return;
  current = index;
  state.last = R[index].id;
  save();
  const sec = document.getElementById('guitar-teacher');
  if (sec && !sec.classList.contains('active') && typeof window.showTab === 'function') window.showTab('guitar-teacher');
  if (engine()) engine().selectPracticeRiff(index);
  renderHead();
  show('detail');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function back() {
  const r = riffs()[current];
  current = null;
  renderList();
  show('list');
  const card = r && document.getElementById('teacher-card-' + r.id);
  if (card) card.scrollIntoView({ block: 'center' });
}

// chamado pelo motor ao terminar o riff (precisão = notas certas / tentativas)
function completed(riff, info) {
  const d = state.done[riff.id] || { times: 0, best: 0, bestCombo: 0 };
  d.times++;
  d.best = Math.max(d.best || 0, info.acc);
  d.bestCombo = Math.max(d.bestCombo || 0, info.maxCombo);
  d.last = Date.now();
  state.done[riff.id] = d;
  save();
  if (window.GPHistory) window.GPHistory.log('teacher-riff', { id: riff.id, title: `${riff.title} (${riff.artist})`, acc: info.acc, combo: info.maxCombo });
  if (current != null) renderHead();
}

window.GPActions.register({
  teacherOpen: open,
  teacherBack: back,
  teacherOpenSong() {
    const r = riffs()[current];
    if (r && r.song && window.GPSongs) window.GPSongs.open(r.song);
  }
});
window.GPTeacherUI = { open, back, completed, current: () => current };

function init() {
  if (!document.getElementById('teacher-root')) return;
  renderList();
  show('list');
  document.addEventListener('gp:tab', e => { if (e.detail === 'guitar-teacher' && current == null) renderList(); });
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else init();

})();
