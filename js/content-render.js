/* ==========================================================================
   GuitarPulse — Renderização do conteúdo musical a partir de data/*.js
   - data/tabs.js       → todas as tablaturas do site (fonte única, por id)
   - data/riffs.js      → cards dos Iconic Riffs
   - data/repertoire.js → cards do Repertório (easy / normal / hard)
   Roda antes dos demais scripts (o DOM já está carregado: scripts ficam no fim do <body>),
   então filtros, buscas, maestria e a biblioteca da Jornada encontram tudo pronto.
   `<pre data-tab="id">` em qualquer lugar da página recebe a tablatura correspondente.
   ========================================================================== */
(function () {
'use strict';

const D = window.GP_DATA || {};
const TABS = D.tabs || {};

const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
const tabText = id => {
  if (!(id in TABS)) { console.warn('[GuitarPulse] tablatura inexistente:', id); return ''; }
  return TABS[id];
};

// ---------------- Iconic Riffs ----------------
function riffCard(r) {
  const teacher = r.teacher != null // o índice 0 (Behind Blue Eyes) é válido
    ? `<button class="crono-action-btn btn-teacher" ${act('openRiffInTeacher', Number(r.teacher))} style="padding: 4px 10px; font-size: 11.5px;" title="Praticar nota a nota com feedback no Professor Virtual">
                                <i class="fa-solid fa-chalkboard-user"></i> Professor Virtual
                            </button>`
    : '';
  const tips = r.tips.map(t => `<div class="tip-box">
                                <div class="tip-header"><i class="${attr(t.icon)}"></i> ${esc(t.title)}</div>
                                <p class="tip-desc">${t.html}</p>
                            </div>`).join('\n');
  return `<article class="riff-card" id="card-${attr(r.id)}" data-difficulty="${attr(r.difficulty)}" data-title="${attr(r.title)}" data-artist="${attr(r.artist)}">
                    <header class="riff-card-header">
                        <div class="riff-title-area">
                            <h3><i class="${attr(r.icon || 'fa-solid fa-guitar')}" style="color: var(--primary-color);"></i> ${esc(r.title)}</h3>
                            <span class="riff-artist"><i class="fa-solid fa-user"></i> ${esc(r.artistCredit || r.artist)}</span>
                        </div>
                        <div class="riff-badges">
                            <span class="${attr(r.badge.cls)}">${esc(r.badge.text)}</span>
                            <span class="riff-key-tag"><i class="fa-solid fa-music"></i> ${esc(r.key)}</span>
                            <span class="riff-bpm-tag" ${act('setRiffBpm', Number(r.bpm))} title="Clique para carregar no metrônomo">
                                <i class="fa-solid fa-stopwatch"></i> ${esc(r.bpmLabel)}
                            </span>
                            ${teacher}
                            <button class="riff-mastery-btn" id="btn-master-${attr(r.id)}" ${act('toggleRiffMastery', r.id)} title="Marcar riff como dominado">
                                <i class="fa-regular fa-circle-check"></i> <span>Marcar Dominado</span>
                            </button>
                        </div>
                    </header>
                    <div class="riff-body">
                        <div class="riff-tab-block">
                            <pre class="riff-pre">${esc(tabText(r.tab))}</pre>
                        </div>
                        <div class="riff-tips-grid">
                            ${tips}
                        </div>
                    </div>
                </article>`;
}

// ---------------- Repertório ----------------
function repAction(a) {
  if (a.metro != null) return `<button class="crono-action-btn btn-metro" ${act('startMetronomeAt', Number(a.metro))}><i class="fa-solid fa-stopwatch"></i> ${esc(a.label)}</button>`;
  if (a.teacher != null) return `<button class="crono-action-btn btn-teacher" ${act('openRiffInTeacher', Number(a.teacher))}><i class="fa-solid fa-chalkboard-user"></i> ${esc(a.label)}</button>`;
  return a.html || '';
}

function repBlock(b) {
  if (b.tab) return `<pre${b.style ? ` style="${attr(b.style)}"` : ''}>${esc(tabText(b.tab))}</pre>`;
  if (b.p != null) return `<p${b.style ? ` style="${attr(b.style)}"` : ''}>${b.p}</p>`;
  return b.html || '';
}

function repCard(c) {
  const actions = (c.actions || []).map(bar => `<div class="crono-action-bar">${bar.map(repAction).join('\n')}</div>`).join('\n');
  return `<div class="tab-grid" style="margin-bottom: 1.5rem;">
                    <article class="tab-box">
                        <div class="tab-title-bar" style="justify-content: space-between;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <i class="${attr(c.icon)}"${c.iconStyle ? ` style="${attr(c.iconStyle)}"` : ''}></i>
                                <h3 class="tab-title">${esc(c.title)}</h3>
                            </div>
                            <span class="${attr(c.badge.cls)}">${esc(c.badge.text)}</span>
                        </div>
                        <div class="tab-content">
                            ${c.blocks.map(repBlock).join('\n')}
                        </div>
                        ${actions}
                    </article>
                </div>`;
}

// ---------------- montagem ----------------
function render() {
  const riffBox = document.querySelector('#iconic-riffs .riffs-container');
  if (riffBox && D.riffs) riffBox.innerHTML = D.riffs.map(riffCard).join('\n');
  if (D.repertoire) {
    ['easy', 'normal', 'hard'].forEach(level => {
      const box = document.getElementById('rep-' + level);
      if (box && D.repertoire[level]) box.innerHTML = D.repertoire[level].map(repCard).join('\n');
    });
  }
  document.querySelectorAll('pre[data-tab]').forEach(pre => { pre.textContent = tabText(pre.dataset.tab); });
}

window.GPContent = { render, riffCard, repCard, tabText };
render();

})();
