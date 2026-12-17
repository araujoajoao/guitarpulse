/* ==========================================================================
   GuitarPulse — Músicas (aba #musicas)
   Junta o antigo Repertório e os Iconic Riffs: uma entrada por música em data/songs.js.
   - Lista: progresso, "continue de onde parou", filtros por nível/status e busca.
   - Música: roteiro de estudo no seu ritmo (ler → devagar com metrônomo → pista da
     Jornada → BPM original), tablaturas por trecho, "Como tocar" e os 4 eixos.
   Progresso local: localStorage gp_songs_v1 = { status: {id: 'learning'|'mastered'}, last }.
   Marcações antigas de "riff dominado" (guitarpulse_riffs_mastery_v1) são importadas.
   ========================================================================== */
(function () {
'use strict';

const SONGS = (window.GP_DATA && window.GP_DATA.songs) || [];
const TABS = (window.GP_DATA && window.GP_DATA.tabs) || {};
const STORE = 'gp_songs_v1';
const OLD_MASTERY = 'guitarpulse_riffs_mastery_v1';
// o nível aparece com um ponto de cor (css: .lvl-dot)
const LEVELS = [['easy', '<i class="lvl-dot easy"></i>Iniciante'], ['normal', '<i class="lvl-dot normal"></i>Intermediário'], ['hard', '<i class="lvl-dot hard"></i>Avançado']];
const LEVEL_NAME = { easy: 'Iniciante', normal: 'Intermediário', hard: 'Avançado' };
const STATUS = {
  none: { label: 'Para aprender', icon: 'fa-regular fa-circle' },
  learning: { label: 'Praticando', icon: 'fa-solid fa-circle-half-stroke' },
  mastered: { label: 'Dominada', icon: 'fa-solid fa-trophy' }
};

const act = (name, ...args) => window.GPActions.attrs(name, ...args);
const actOn = (ev, name, ...args) => window.GPActions.attrsOn(ev, name, ...args);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const toast = (msg, type) => { if (typeof window.showCronoToast === 'function') window.showCronoToast(msg, type || 'info'); };

// ---------------- estado ----------------
let state = { status: {}, last: null };
function load() {
  try { Object.assign(state, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { /* ignore */ }
  state.status = state.status || {};
  if (!localStorage.getItem(STORE)) { // primeira vez: importa os "riffs dominados" da aba antiga
    try {
      const old = JSON.parse(localStorage.getItem(OLD_MASTERY) || '{}');
      Object.keys(old).forEach(id => { if (old[id]) state.status[id] = 'mastered'; });
    } catch (e) { /* ignore */ }
    save();
  }
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } }
const statusOf = id => state.status[id] || 'none';
function setStatus(id, st, quiet) {
  if (statusOf(id) === st) return;
  if (st === 'none') delete state.status[id]; else state.status[id] = st;
  save();
  const s = SONGS.find(x => x.id === id);
  if (window.GPHistory && s) window.GPHistory.log('song-status', { id, title: `${s.title} (${s.artist})`, status: st });
  if (!quiet && st === 'mastered') toast('Música dominada! Parabéns pela dedicação!', 'gold');
}
// qualquer ação de estudo marca a música como "Praticando"
function touch(id) {
  const s = SONGS.find(x => x.id === id);
  if (window.GPHistory && s) window.GPHistory.once('song-practice', { id, title: `${s.title} (${s.artist})` });
  if (statusOf(id) === 'none') { setStatus(id, 'learning', true); refreshStatus(); }
}

// ---------------- filtros ----------------
let filter = { level: 'all', status: 'all', q: '' };
let current = null; // id da música aberta

const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function matches(s) {
  if (filter.level !== 'all' && s.level !== filter.level) return false;
  if (filter.status !== 'all' && statusOf(s.id) !== filter.status) return false;
  if (filter.q) {
    const hay = fold([s.title, s.artist, s.artistCredit, s.key].join(' '));
    if (!fold(filter.q).split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
const visible = () => SONGS.filter(matches);

const root = () => document.getElementById('songs-root');
const listView = () => document.getElementById('songs-list-view');
const detailView = () => document.getElementById('songs-detail-view');

// ---------------- lista ----------------
function renderList() {
  const box = document.getElementById('songs-list-body');
  if (!box) return;
  const counts = { learning: 0, mastered: 0 };
  SONGS.forEach(s => { const st = statusOf(s.id); if (counts[st] != null) counts[st]++; });
  const pct = SONGS.length ? Math.round(counts.mastered / SONGS.length * 100) : 0;
  const last = state.last && SONGS.find(s => s.id === state.last && statusOf(s.id) !== 'mastered');
  const nextUp = last || SONGS.find(s => statusOf(s.id) === 'learning') || SONGS.find(s => statusOf(s.id) === 'none');

  const levelChips = [['all', 'Todos os níveis']].concat(LEVELS).map(([k, t]) => {
    const n = k === 'all' ? SONGS.length : SONGS.filter(s => s.level === k).length;
    return `<button type="button" class="sg-chip ${filter.level === k ? 'active' : ''}" ${act('songsFilter', 'level', k)}>${t} <small>${n}</small></button>`;
  }).join('');
  const statusChips = [['all', 'Todas'], ['none', 'Para aprender'], ['learning', 'Praticando'], ['mastered', 'Dominadas']].map(([k, t]) => {
    const n = k === 'all' ? SONGS.length : SONGS.filter(s => statusOf(s.id) === k).length;
    return `<button type="button" class="sg-chip ${filter.status === k ? 'active' : ''}" ${act('songsFilter', 'status', k)}>${t} <small>${n}</small></button>`;
  }).join('');

  box.innerHTML = `
    <div class="sg-overview">
      <div class="sg-progress">
        <div class="sg-progress-head">
          <span><i class="fa-solid fa-trophy"></i> <strong id="songs-mastered-count">${counts.mastered} de ${SONGS.length}</strong> dominadas</span>
          <span class="sg-muted">${counts.learning} praticando · ${pct}%</span>
        </div>
        <div class="sg-bar"><span style="width:${pct}%"></span></div>
      </div>
      ${nextUp ? `<button type="button" class="sg-continue" ${act('songsOpen', nextUp.id)}>
        <span class="sg-eyebrow">${last ? 'Continue de onde parou' : statusOf(nextUp.id) === 'learning' ? 'Continue praticando' : 'Sugestão para começar'}</span>
        <strong>${esc(nextUp.title)}</strong><small>${esc(nextUp.artist)} · ${LEVEL_NAME[nextUp.level]}</small>
        <i class="fa-solid fa-arrow-right"></i>
      </button>` : ''}
    </div>
    <div class="sg-filters">
      <div class="sg-chips">${levelChips}</div>
      <div class="sg-chips">${statusChips}
        <label class="sg-search"><i class="fa-solid fa-magnifying-glass"></i>
          <input type="search" id="songs-search" placeholder="Buscar música, artista ou tom…" value="${esc(filter.q)}" ${actOn('input', 'songsFilter', 'q', '$value')}></label>
      </div>
    </div>
    <div id="songs-grid"></div>`;
  renderGrid();
}

function renderGrid() {
  const grid = document.getElementById('songs-grid');
  if (!grid) return;
  const list = visible();
  if (!list.length) { grid.innerHTML = '<p class="sg-empty">Nenhuma música com esse filtro.</p>'; return; }
  grid.innerHTML = LEVELS.map(([lvl, name]) => {
    const items = list.filter(s => s.level === lvl);
    if (!items.length) return '';
    return `<div class="sg-level">
      <h3 class="sg-level-title">${name} <small>${items.length}</small></h3>
      <div class="sg-grid">${items.map(songCard).join('')}</div>
    </div>`;
  }).join('');
}

function songCard(s) {
  const st = statusOf(s.id);
  return `<button type="button" class="sg-card st-${st}" id="song-card-${esc(s.id)}" data-level="${s.level}" ${act('songsOpen', s.id)}>
    <span class="sg-card-top">
      <i class="${esc(s.icon || 'fa-solid fa-music')} sg-card-ico"></i>
      <span class="sg-status st-${st}"><i class="${STATUS[st].icon}"></i> ${STATUS[st].label}</span>
    </span>
    <strong>${esc(s.title)}</strong>
    <small>${esc(s.artist)}</small>
    <span class="sg-card-meta">
      <span title="Tom"><i class="fa-solid fa-music"></i> ${esc(shortKey(s.key))}</span>
      <span title="Estudo → original"><i class="fa-solid fa-stopwatch"></i> ${s.practiceBpm}→${s.bpm}</span>
      <span title="Trechos com tablatura"><i class="fa-solid fa-layer-group"></i> ${s.parts.length}</span>
      ${s.teacher != null ? '<span title="Tem treino nota a nota no Professor Virtual"><i class="fa-solid fa-chalkboard-user"></i></span>' : ''}
    </span>
  </button>`;
}
const shortKey = k => String(k || '').split(/\s*[\/(]/)[0].trim() || k;

// ---------------- música ----------------
// o metrônomo da página fica dentro da música aberta (GPMetronome.mount); antes de redesenhar
// ou sair, ele volta para a casa dele, senão o innerHTML o apagaria
const parkMetro = () => window.GPMetronome && window.GPMetronome.park();

function lessonsFor(id) {
  const lib = window.GPTabLibrary;
  return lib && lib.lessonsFor ? lib.lessonsFor('song', id) : [];
}

function renderDetail() {
  const s = SONGS.find(x => x.id === current);
  const box = document.getElementById('songs-detail-body');
  if (!s || !box) return;
  parkMetro();
  const list = visible().some(x => x.id === s.id) ? visible() : SONGS;
  const i = list.findIndex(x => x.id === s.id);
  const prev = list[i - 1], next = list[i + 1];
  const st = statusOf(s.id);
  const lessons = lessonsFor(s.id);
  const tuning = (lessons.find(l => l.tuningName) || {}).tuningName;

  const parts = s.parts.map((p, k) => {
    const lesson = lessons.find(l => l.part === k);
    return `<details class="sg-part" ${k === 0 ? 'open' : ''}>
      <summary><span><i class="fa-solid fa-chevron-right"></i> ${esc(p.label)}</span>
        ${lesson ? `<button type="button" class="sg-mini" ${act('songsTrain', s.id, k)} title="Tocar este trecho na pista da Jornada (microfone, MIDI ou teclado)"><i class="fa-solid fa-gauge-high"></i> Treinar este trecho</button>` : ''}</summary>
      <pre class="riff-pre">${esc(TABS[p.tab] || '')}</pre>
    </details>`;
  }).join('');

  box.innerHTML = `
    <div class="sg-detail-nav">
      <button type="button" class="sg-back" ${act('songsBack')}><i class="fa-solid fa-arrow-left"></i> Todas as músicas</button>
      <span class="sg-pager">
        <button type="button" class="sg-mini" ${prev ? act('songsOpen', prev.id) : 'disabled'} title="${prev ? esc(prev.title) : ''}"><i class="fa-solid fa-chevron-left"></i> Anterior</button>
        <button type="button" class="sg-mini" ${next ? act('songsOpen', next.id) : 'disabled'} title="${next ? esc(next.title) : ''}">Próxima <i class="fa-solid fa-chevron-right"></i></button>
      </span>
    </div>

    <header class="sg-detail-head">
      <i class="${esc(s.icon || 'fa-solid fa-music')} sg-detail-ico"></i>
      <div>
        <h2>${esc(s.title)}</h2>
        <p class="sg-muted">${esc(s.artistCredit || s.artist)}</p>
        <div class="sg-tags">
          <span class="sg-lvl ${s.level}">${LEVELS.find(l => l[0] === s.level)[1]}</span>
          <span class="sg-tag"><i class="fa-solid fa-music"></i> ${esc(s.key)}</span>
          <span class="sg-tag"><i class="fa-solid fa-stopwatch"></i> Original ${s.bpm} BPM</span>
          ${tuning ? `<span class="sg-tag tun" title="Afinação alternativa">Afinação ${esc(tuning)}</span>` : ''}
        </div>
      </div>
      <div class="sg-status-pick" role="group" aria-label="Seu progresso nesta música">
        ${['none', 'learning', 'mastered'].map(k => `<button type="button" class="${st === k ? 'active' : ''} st-${k}" ${act('songsSetStatus', s.id, k)}><i class="${STATUS[k].icon}"></i> ${STATUS[k].label}</button>`).join('')}
      </div>
    </header>

    <ol class="sg-steps">
      <li><span class="sg-step-n">1</span><div><strong>Leia o riff</strong><small>Comece pelo riff principal; os outros trechos ficam abaixo.</small></div></li>
      <li><span class="sg-step-n">2</span><div><strong>Devagar com metrônomo</strong><small>Toque limpo a ${s.practiceBpm} BPM antes de acelerar.</small></div>
        <button type="button" class="sg-mini" ${act('songsMetro', s.id, s.practiceBpm)}><i class="fa-solid fa-play"></i> ${s.practiceBpm} BPM</button></li>
      <li><span class="sg-step-n">3</span><div><strong>Treine na pista</strong><small>A Jornada escuta você tocar e mostra cada acerto.</small></div>
        ${lessons.length ? `<button type="button" class="sg-mini primary" ${act('songsTrain', s.id, 0)}><i class="fa-solid fa-gauge-high"></i> Treinar</button>` : ''}
        ${s.teacher != null ? `<button type="button" class="sg-mini" ${act('songsTeacher', s.id)} title="Treino nota a nota com dicas por nota"><i class="fa-solid fa-chalkboard-user"></i> Professor</button>` : ''}</li>
      <li><span class="sg-step-n">4</span><div><strong>Chegue ao original</strong><small>Suba 5 BPM quando sair limpo até ${s.bpm} BPM e marque como dominada.</small></div>
        <button type="button" class="sg-mini" ${act('songsMetro', s.id, s.bpm)}><i class="fa-solid fa-play"></i> ${s.bpm} BPM</button></li>
    </ol>

    <div class="sg-detail-grid">
      <div class="sg-parts">
        <h3 class="sg-h"><i class="fa-solid fa-file-lines"></i> Tablaturas <small>${s.parts.length} ${s.parts.length > 1 ? 'trechos' : 'trecho'}</small></h3>
        ${parts}
      </div>
      <aside class="sg-side">
        <div id="songs-metro-slot"></div>
        ${s.howto.length ? `<div class="sg-howto"><h3 class="sg-h"><i class="fa-solid fa-lightbulb"></i> Como tocar</h3>
          <ul>${s.howto.map(h => `<li>${h}</li>`).join('')}</ul></div>` : ''}
      </aside>
    </div>

    <h3 class="sg-h"><i class="fa-solid fa-chalkboard-user"></i> Os 4 eixos do Professor</h3>
    <div class="riff-tips-grid">
      ${s.tips.map(t => `<div class="tip-box"><div class="tip-header"><i class="${esc(t.icon)}"></i> ${esc(t.title)}</div><p class="tip-desc">${t.html}</p></div>`).join('')}
    </div>`;

  mountMetro();
}

function mountMetro() {
  const slot = document.getElementById('songs-metro-slot');
  if (slot && window.GPMetronome) window.GPMetronome.mount(slot);
}

function refreshStatus() {
  if (current) renderDetail();
  else renderList();
}

function show(view) {
  const lv = listView(), dv = detailView();
  if (lv) lv.hidden = view !== 'list';
  if (dv) dv.hidden = view !== 'detail';
}

function open(id) {
  if (!SONGS.some(s => s.id === id)) return;
  current = id;
  state.last = id;
  save();
  if (typeof window.showTab === 'function' && !(document.getElementById('musicas') || {}).classList?.contains('active')) window.showTab('musicas');
  renderDetail();
  show('detail');
  const sec = document.getElementById('musicas');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function back() {
  const id = current;
  current = null;
  parkMetro();
  renderList();
  show('list');
  const card = id && document.getElementById('song-card-' + id);
  if (card) card.scrollIntoView({ block: 'center' });
}

// ---------------- ações ----------------
const ACTIONS = {
  songsOpen: open,
  songsBack: back,
  songsFilter(k, v) {
    filter[k] = v;
    if (k === 'q') { renderGrid(); return; } // mantém o foco no campo de busca
    renderList();
  },
  songsSetStatus(id, st) { setStatus(id, st); renderDetail(); },
  songsMetro(id, bpm) {
    touch(id);
    const M = window.GPMetronome;
    if (!M) return;
    M.setBpm(bpm);
    if (!M.isPlaying()) M.start();
    toast(`⏱️ Metrônomo em ${bpm} BPM`, 'info');
  },
  songsTrain(id, part) {
    const lessons = lessonsFor(id);
    const l = lessons.find(x => x.part === Number(part)) || lessons[0];
    if (!l || typeof window.journeyOpenLibrary !== 'function') return;
    touch(id);
    const M = window.GPMetronome;
    if (M && M.isPlaying()) M.stop(); // a pista tem o próprio clique
    window.journeyOpenLibrary(l.id);
  },
  songsTeacher(id) {
    const s = SONGS.find(x => x.id === id);
    if (!s || s.teacher == null) return;
    touch(id);
    window.GPActions.call('openRiffInTeacher', s.teacher);
  }
};

function init() {
  if (!root()) return;
  // ao voltar para a aba com uma música aberta, o metrônomo volta para ela
  document.addEventListener('gp:tab', e => { if (e.detail === 'musicas' && current) mountMetro(); });
  load();
  renderList();
  show('list');
}

window.GPSongs = { open, list: () => SONGS, statusOf };
window.GPActions.register(ACTIONS);
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else init();

})();
