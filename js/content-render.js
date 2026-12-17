/* ==========================================================================
   GuitarPulse — Tablaturas da página a partir de data/tabs.js (fonte única, por id)
   `<pre data-tab="id">` em qualquer lugar da página (Cronograma, Exercícios…) recebe a
   tablatura correspondente. As músicas (data/songs.js) são montadas por js/songs.js.
   Roda antes dos demais scripts (o DOM já está carregado: scripts ficam no fim do <body>),
   então a biblioteca da Jornada encontra tudo pronto.
   ========================================================================== */
(function () {
'use strict';

const TABS = (window.GP_DATA || {}).tabs || {};

const tabText = id => {
  if (!(id in TABS)) { console.warn('[GuitarPulse] tablatura inexistente:', id); return ''; }
  return TABS[id];
};

function render() {
  document.querySelectorAll('pre[data-tab]').forEach(pre => { pre.textContent = tabText(pre.dataset.tab); });
}

window.GPContent = { render, tabText };
render();

})();
