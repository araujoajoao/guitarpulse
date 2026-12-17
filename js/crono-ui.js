/* ==========================================================================
   GuitarPulse — Cronograma (aba #cronograma), no mesmo modelo das abas de estudo
   - Lista: progresso das 25 etapas, modo Express/Completo, "continue de onde parou"
     e um cartão por dia.
   - Dia aberto: navegação entre dias, roteiro das 5 etapas (clique leva à etapa) e o
     conteúdo do dia (os blocos .crono-view do index.html, com as etapas e o Desafio).
   O progresso continua no js/crono-engine.js (window.GPCrono + evento 'gp:crono').
   ========================================================================== */
(function () {
'use strict';

const DAYS = {
  1: { title: 'Fundamentos & Mi', icon: 'fa-solid fa-fire', focus: 'Postura, regra do sustenido, Em e E, aranha cromática e o primeiro riff.' },
  2: { title: 'Pulo de Cordas & Acordes de Lá', icon: 'fa-solid fa-arrow-up-right-dots', focus: 'Tom e semitom, Am e A, palhetada alternada e pulo de cordas.' },
  3: { title: '4 Dedos & Acordes de Ré', icon: 'fa-solid fa-hand', focus: 'Intervalos, D e Dm, independência dos 4 dedos e arpejo.' },
  4: { title: 'Dó, Sol & Salto', icon: 'fa-solid fa-star', focus: 'Campo harmônico, C e G, ligados e clássicos com acordes abertos.' },
  5: { title: 'Blues & Groove', icon: 'fa-solid fa-guitar', focus: 'Blues em Mi, power chords com palm mute e a trilha completa.' }
};
const LABEL = { along: 'Aquecimento', teoria: 'Teoria', acorde: 'Acordes', ex1: 'Técnica', ex2: 'Técnica', ex3: 'Técnica', ex4: 'Técnica', ex5: 'Técnica', rep: 'Repertório' };
const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const C = () => window.GPCrono;
let current = null;

const stepsOf = d => (C() && C().steps[d]) || [];
const doneOf = d => stepsOf(d).filter(s => C().done(s)).length;
function stepInfo(id) {
  const card = document.getElementById('card-' + id);
  const t = card && card.querySelector('.tab-title');
  const badge = card && card.querySelector('.crono-duration-badge');
  const mode = C() ? C().mode() : 'full';
  const dur = badge ? badge.getAttribute(mode === 'express' ? 'data-express' : 'data-full') : '';
  // "Aquecimento: Alongamentos…" → "Alongamentos…" (o tipo da etapa já aparece no roteiro)
  const full = t ? t.textContent.trim().replace(/^\d+\.\s*/, '') : id;
  return { title: full.includes(':') ? full.slice(full.indexOf(':') + 1).trim() : full, min: parseInt(dur, 10) || 0, kind: LABEL[id.split('_')[1]] || '' };
}
const dayMinutes = d => stepsOf(d).reduce((a, s) => a + stepInfo(s).min, 0);

// ---------------- lista ----------------
function renderList() {
  const box = document.getElementById('crono-list-body');
  if (!box || !C()) return;
  const days = Object.keys(DAYS);
  const total = days.reduce((a, d) => a + stepsOf(d).length, 0);
  const done = days.reduce((a, d) => a + doneOf(d), 0);
  const daysDone = days.filter(d => doneOf(d) === stepsOf(d).length).length;
  const pct = total ? Math.round(done / total * 100) : 0;
  const next = days.find(d => doneOf(d) < stepsOf(d).length);
  const mode = C().mode();
  box.innerHTML = `
    <div class="sg-overview">
      <div class="sg-progress">
        <div class="sg-progress-head">
          <span><i class="fa-solid fa-calendar-check"></i> <strong id="crono-done-count">${done} de ${total}</strong> etapas · <span>${daysDone} de 5 dias</span></span>
          <span class="sg-muted">${pct}%</span>
        </div>
        <div class="sg-bar"><span style="width:${pct}%"></span></div>
        <div class="crono-mode-row">
          <span class="sg-muted">Rotina:</span>
          <button type="button" class="sg-chip crono-mode-btn ${mode === 'express' ? 'active' : ''}" data-mode="express" ${act('setCronoMode', 'express')} title="Rotina rápida para dias corridos"><i class="fa-solid fa-bolt"></i> Express <small>15–20 min</small></button>
          <button type="button" class="sg-chip crono-mode-btn ${mode === 'full' ? 'active' : ''}" data-mode="full" ${act('setCronoMode', 'full')} title="Rotina completa"><i class="fa-solid fa-bullseye"></i> Completa <small>40–50 min</small></button>
        </div>
      </div>
      ${next ? `<button type="button" class="sg-continue" ${act('cronoOpen', next)}>
        <span class="sg-eyebrow">${done ? 'Continue de onde parou' : 'Comece por aqui'}</span>
        <strong>Dia ${next}: ${esc(DAYS[next].title)}</strong><small>${doneOf(next)} de ${stepsOf(next).length} etapas · ~${dayMinutes(next)} min</small>
        <i class="fa-solid fa-arrow-right"></i>
      </button>` : `<div class="sg-continue done"><span class="sg-eyebrow">Cronograma completo</span><strong>Os 5 dias concluídos 🎉</strong><small>Siga na Jornada, nas Músicas e nos Exercícios.</small></div>`}
    </div>
    <div class="sg-grid crono-days">${days.map(dayCard).join('')}</div>`;
}

function dayCard(d) {
  const n = doneOf(d), tot = stepsOf(d).length;
  const st = n === tot ? 'done' : n ? 'learning' : 'none';
  const rec = C().record(d);
  return `<button type="button" class="sg-card ${st === 'done' ? 'st-mastered' : ''}" id="crono-card-${d}" data-level="easy" ${act('cronoOpen', d)}>
    <span class="sg-card-top">
      <span class="crono-day-n">Dia ${d}</span>
      <span class="sg-status ${st === 'done' ? 'st-done' : st === 'learning' ? 'st-learning' : ''}"><i class="${st === 'done' ? 'fa-solid fa-circle-check' : st === 'learning' ? 'fa-solid fa-circle-half-stroke' : 'fa-regular fa-circle'}"></i> ${n}/${tot}</span>
    </span>
    <strong>${esc(DAYS[d].title)}</strong>
    <small>${esc(DAYS[d].focus)}</small>
    <span class="sg-card-meta">
      <span title="Duração no modo atual"><i class="fa-solid fa-clock"></i> ~${dayMinutes(d)} min</span>
      ${rec ? `<span class="sg-best" title="Recorde do Desafio de 1 Minuto"><i class="fa-solid fa-trophy"></i> ${rec} trocas/min</span>` : ''}
    </span>
  </button>`;
}

// ---------------- dia aberto ----------------
function renderHead() {
  const head = document.getElementById('crono-detail-head');
  const d = current;
  if (!head || !d || !C()) return;
  const n = doneOf(d), tot = stepsOf(d).length;
  const rec = C().record(d);
  const prev = DAYS[d - 1] ? d - 1 : null, next = DAYS[+d + 1] ? +d + 1 : null;
  head.innerHTML = `
    <div class="sg-detail-nav">
      <button type="button" class="sg-back" ${act('cronoBack')}><i class="fa-solid fa-arrow-left"></i> Todos os dias</button>
      <span class="sg-pager">
        <button type="button" class="sg-mini" ${prev ? act('cronoOpen', prev) : 'disabled'}><i class="fa-solid fa-chevron-left"></i> Dia anterior</button>
        <button type="button" class="sg-mini" ${next ? act('cronoOpen', next) : 'disabled'}>Próximo dia <i class="fa-solid fa-chevron-right"></i></button>
      </span>
    </div>
    <header class="sg-detail-head">
      <i class="${DAYS[d].icon} sg-detail-ico"></i>
      <div>
        <span class="sg-eyebrow">Dia ${d} de 5</span>
        <h2>${esc(DAYS[d].title)}</h2>
        <p class="sg-muted">${esc(DAYS[d].focus)}</p>
        <div class="sg-tags">
          <span class="sg-tag"><i class="fa-solid fa-list-check"></i> ${n} de ${tot} etapas</span>
          <span class="sg-tag"><i class="fa-solid fa-clock"></i> ~${dayMinutes(d)} min (${C().mode() === 'express' ? 'Express' : 'Completa'})</span>
          ${rec ? `<span class="sg-tag best"><i class="fa-solid fa-trophy"></i> Desafio: ${rec} trocas/min</span>` : ''}
        </div>
      </div>
    </header>
    <ol class="sg-steps crono-route">
      ${stepsOf(d).map((s, i) => {
        const info = stepInfo(s), ok = C().done(s);
        return `<li class="${ok ? 'is-done' : ''}"><span class="sg-step-n">${ok ? '<i class="fa-solid fa-check"></i>' : i + 1}</span><div><strong>${esc(info.kind || 'Etapa ' + (i + 1))}</strong><small>${esc(info.title)}</small></div>
          <button type="button" class="sg-mini" ${act('cronoGoStep', s)}><i class="fa-solid fa-arrow-down"></i> ${info.min} min</button></li>`;
      }).join('')}
    </ol>`;
}

function showDayView(d) {
  document.querySelectorAll('#cronograma .crono-view').forEach(v => { v.style.display = v.id === 'crono-' + d ? 'block' : 'none'; });
}

function show(view) {
  const lv = document.getElementById('crono-list-view'), dv = document.getElementById('crono-detail-view');
  if (lv) lv.hidden = view !== 'list';
  if (dv) dv.hidden = view !== 'detail';
}

function open(d) {
  d = String(d);
  if (!DAYS[d]) return;
  current = d;
  const sec = document.getElementById('cronograma');
  if (sec && !sec.classList.contains('active') && typeof window.showTab === 'function') window.showTab('cronograma');
  showDayView(d);
  renderHead();
  show('detail');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function back() {
  const d = current;
  current = null;
  renderList();
  show('list');
  const card = d && document.getElementById('crono-card-' + d);
  if (card) card.scrollIntoView({ block: 'center' });
}

window.GPActions.register({
  cronoOpen: open,
  cronoBack: back,
  cronoGoStep(id) {
    const el = document.getElementById('card-' + id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});
window.GPCronoUI = { open, back, current: () => current };

function init() {
  if (!document.getElementById('crono-root')) return;
  renderList();
  show('list');
  document.addEventListener('gp:crono', () => { if (current) renderHead(); else renderList(); });
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else init();

})();
