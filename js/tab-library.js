/* ==========================================================================
   GuitarPulse — Biblioteca de Tablaturas → lições de Agilidade da Jornada
   Lê TODAS as tablaturas ASCII do site: as Músicas (data/songs.js, cada trecho de
   cada música), as da página (Cronograma, Exercícios) e os riffs do Professor
   Virtual, e converte cada trecho em uma lição tocável na pista da Jornada.
   Nível (🟢/🟡/🔴), BPM e dicas vêm do card de origem; o que faltar dos
   4 eixos do Professor (Mão Direita, Mão Esquerda, Técnica, Metrônomo) é
   gerado a partir da própria tablatura.
   ========================================================================== */
(function () {
'use strict';

const BASE_MIDI = [40, 45, 50, 55, 59, 64];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const TAB_LINE = /^\s*([eEbBgGdDaAfFcC])([b#]?)\s*[|:](.*)$/;
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

// Afinação a partir dos rótulos das linhas (de cima p/ baixo). null = afinação padrão.
function tuningFromLabels(labels) {
  const tun = [];
  for (let r = 0; r < 6; r++) {
    const s = 5 - r;
    const [letter, acc] = labels[r];
    const pc = (PC[letter.toLowerCase()] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12) % 12;
    let best = null;
    for (let m = BASE_MIDI[s] - 6; m <= BASE_MIDI[s] + 5; m++) {
      if (m % 12 !== pc) continue;
      if (best == null || Math.abs(m - BASE_MIDI[s]) < Math.abs(best - BASE_MIDI[s])) best = m;
    }
    tun[s] = best == null ? BASE_MIDI[s] : best;
  }
  return tun.join() === BASE_MIDI.join() ? null : tun;
}
const tuningName = tun => tun.map(m => (({ 'A#': 'Bb', 'D#': 'Eb', 'G#': 'Ab' })[NOTE_NAMES[m % 12]] || NOTE_NAMES[m % 12])).join(' ');
const FLAT = { 'A#': 'Bb', 'D#': 'Eb', 'G#': 'Ab' };
const nice = n => FLAT[n] || n;
// afinação citada no texto do card (vale quando a tablatura usa os rótulos padrão E A D G B E)
function tuningFromText(text) {
  const t = text || '';
  if (/drop\s*d\b/i.test(t)) return [38, 45, 50, 55, 59, 64];
  if (/drop\s*c\b/i.test(t)) return [36, 43, 48, 53, 57, 62];
  if (/(1\/2|meio)\s*tom\s*abaixo|half.?step|eb standard/i.test(t)) return BASE_MIDI.map(m => m - 1);
  if (/(um|1)\s*tom\s*abaixo|d standard/i.test(t)) return BASE_MIDI.map(m => m - 2);
  return null;
}
const LABEL_LINE = /^\s*\[(.+?)\]\s*:?\s*$/;
const SOURCES = {
  musicas: 'Músicas', cronograma: 'Cronograma', exercicios: 'Exercícios',
  'guitar-teacher': 'Professor Virtual'
};
const MAX_EVENTS = 40;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
const clean = s => (s || '').replace(/\s+/g, ' ').trim();

// ---------------- parser de tablatura ASCII ----------------
function parseTabText(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const sections = [];
  let cur = { label: null, systems: [], tuning: null };
  for (let i = 0; i < lines.length; i++) {
    const lm = lines[i].match(LABEL_LINE);
    if (lm) {
      if (cur.systems.length) sections.push(cur);
      cur = { label: clean(lm[1]), systems: [], tuning: null };
      continue;
    }
    if (i + 5 < lines.length && [0, 1, 2, 3, 4, 5].every(k => TAB_LINE.test(lines[i + k]))) {
      const ms = lines.slice(i, i + 6).map(l => l.match(TAB_LINE));
      if (!cur.systems.length) cur.tuning = tuningFromLabels(ms.map(m => [m[1], m[2]]));
      cur.systems.push(ms.map(m => m[3]));
      i += 5;
    }
  }
  if (cur.systems.length) sections.push(cur);
  return sections.map(sec => ({ label: sec.label, tuning: sec.tuning, events: systemsToEvents(sec.systems) })).filter(sec => sec.events.length >= 3);
}

function systemsToEvents(systems) {
  const tokens = [];
  let offset = 0;
  systems.forEach(rows => {
    let width = 0;
    rows.forEach((row, r) => {
      const s = 5 - r; // 1ª linha = corda Mi aguda
      width = Math.max(width, row.length);
      for (let j = 0; j < row.length; j++) {
        if (!/[0-9]/.test(row[j])) continue;
        let f = row[j], len = 1;
        if (/[0-9]/.test(row[j + 1] || '') && parseInt(row[j] + row[j + 1], 10) <= 24) { f += row[j + 1]; len = 2; }
        const prev = row[j - 1] || '';
        const next = row[j + len] || '';
        tokens.push({
          col: offset + j, len, s, f: parseInt(f, 10),
          legato: /[hp\/\\s]/i.test(prev),
          tech: { h: /h/i.test(prev), p: /p/i.test(prev), slide: /[\/\\s]/.test(prev), bend: /b/i.test(next), vib: /~/.test(next) }
        });
        j += len - 1;
      }
    });
    offset += width + 4;
  });
  tokens.sort((a, b) => a.col - b.col || a.s - b.s);
  // agrupa notas na mesma coluna (simultâneas); tolera desalinhamento de números de 2 dígitos
  const groups = [];
  tokens.forEach(t => {
    const g = groups[groups.length - 1];
    if (g && (t.col === g.col || (Math.abs(t.col - g.col) === 1 && (t.len === 2 || g.items.some(x => x.len === 2)))) && !g.items.some(x => x.s === t.s)) g.items.push(t);
    else groups.push({ col: t.col, items: [t] });
  });
  if (!groups.length) return [];
  const gaps = groups.slice(1).map((g, i) => g.col - groups[i].col).filter(x => x > 0).sort((a, b) => a - b);
  const unit = Math.max(1, gaps.length ? gaps[Math.floor(gaps.length / 2)] : 2);
  return groups.map((g, i) => {
    const gap = i < groups.length - 1 ? groups[i + 1].col - g.col : unit * 2;
    const dur = Math.max(0.25, Math.min(2, Math.round((gap / unit) * 0.5 / 0.25) * 0.25));
    if (g.items.length === 1) {
      const t = g.items[0];
      return { type: 'note', s: t.s, f: t.f, dur, legato: t.legato, tech: t.tech };
    }
    const frets = [-1, -1, -1, -1, -1, -1];
    g.items.forEach(t => { frets[t.s] = t.f; });
    return { type: 'chord', frets, dur, tech: g.items[0].tech };
  });
}

// ---------------- formas de acorde personalizadas ----------------
function shapeName(frets, tuning) {
  const known = !tuning && (window.CHORDS || []).find(c => c.frets.join(',') === frets.join(','));
  if (known) return known.name.split(' ')[0];
  const tun = tuning || BASE_MIDI;
  const midis = frets.map((f, s) => f >= 0 ? tun[s] + f : null).filter(m => m != null);
  const low = Math.min(...midis);
  const pcs = [...new Set(midis.map(m => (m - low) % 12))].sort((a, b) => a - b);
  const root = nice(NOTE_NAMES[low % 12]);
  if (pcs.join() === '0,7' || pcs.join() === '0') return root + '5';
  if (pcs.join() === '0,5') return nice(NOTE_NAMES[(low + 5) % 12]) + '5/' + root; // quarta (double stop de Smoke…)
  return midis.sort((a, b) => a - b).map(m => nice(NOTE_NAMES[m % 12])).join('·');
}

function makeShape(frets, tuning) {
  const pos = frets.filter(f => f > 0);
  const base = pos.length ? Math.min(...pos) : 1;
  const max = pos.length ? Math.max(...pos) : 0;
  const shift = max > 5 ? base - 1 : 0;
  const fingers = frets.map(f => f > 0 ? Math.max(1, Math.min(4, f - base + 1)) : 0);
  return {
    name: shapeName(frets, tuning), frets, fingers, custom: true, tuning: tuning || null,
    // versão para o diagrama (casas relativas quando a forma está acima da 5ª casa)
    display: { frets: frets.map(f => f > 0 ? f - shift : f), fingers, fretLabel: shift ? `${base}ª` : null, startFret: shift ? base : 1 }
  };
}

// ---------------- metadados do card de origem ----------------
function cardMeta(pre) {
  const section = pre.closest('section.card');
  const source = section ? section.id : 'outros';
  const box = pre.closest('article, .tab-box') || pre.parentElement;
  const titleEl = box.querySelector('.tab-title, .riff-title-area h3, h3, h4');
  let title = clean(titleEl ? titleEl.textContent : 'Tablatura').replace(/^\d+\.\s*/, '');
  const artist = clean(box.dataset && box.dataset.artist || (box.querySelector('.riff-artist') || {}).textContent || '');
  if (artist && !title.includes(artist)) title += ` (${artist})`;

  let level = (box.dataset && box.dataset.difficulty) || null;
  const badge = box.querySelector('.badge.easy, .badge.normal, .badge.medium, .badge.hard');
  if (!level && badge) level = ['easy', 'normal', 'medium', 'hard'].find(c => badge.classList.contains(c));
  if (level === 'medium') level = 'normal';

  const html = box.innerHTML;
  // BPM: botão/etiqueta que carrega o metrônomo (data-action) ou data-bpm
  const bpmEl = box.querySelector('[data-action="startMetronomeAt"]');
  const bpmArg = bpmEl && window.GPActions ? Number(GPActions.firstArg(bpmEl)) : NaN;
  const bm = html.match(/data-bpm="(\d+)"/);
  const bpm = !isNaN(bpmArg) && bpmArg > 0 ? bpmArg : bm ? parseInt(bm[1], 10) : null;
  const om = html.match(/Orig(?:inal)?:?\s*(\d{2,3})/i);
  const origBpm = om ? parseInt(om[1], 10) : null;

  // rótulo do trecho: parágrafo curto imediatamente antes do <pre> (ex.: "Intro - Riff 1 (Tocar 2 vezes)")
  let part = null;
  let prev = pre.previousElementSibling;
  for (let k = 0; prev && k < 2; k++, prev = prev.previousElementSibling) {
    const tx = clean(prev.textContent);
    if (prev.tagName === 'P' && tx.length && tx.length < 90 && !/como tocar|objetivo|regra/i.test(tx)) { part = tx; break; }
    if (prev.tagName === 'PRE') break;
  }

  const tips = {};
  box.querySelectorAll('.tip-box').forEach(tb => {
    const head = clean((tb.querySelector('.tip-header') || {}).textContent).toLowerCase();
    const desc = clean((tb.querySelector('.tip-desc, p') || {}).textContent);
    if (!desc) return;
    if (/palhetada|direita|dedilhado/.test(head)) tips.direita = desc;
    else if (/digita|esquerda|posi/.test(head)) tips.esquerda = desc;
    else if (/técnica|tecnica|articula|timbre|dinâmica/.test(head)) tips.tecnica = desc;
    else if (/metr/.test(head)) tips.metro = desc;
  });
  let howto = null;
  box.querySelectorAll('p').forEach(p => {
    const tx = clean(p.textContent);
    if (!howto && /como tocar|objetivo|regra de ouro/i.test(tx)) howto = tx.replace(/^(como tocar|objetivo)\s*:?\s*/i, '');
  });
  const day = pre.closest('.crono-view');
  const where = [SOURCES[source] || 'GuitarPulse', day ? `Dia ${day.id.replace('crono-', '')}` : null].filter(Boolean).join(' · ');
  return { source, where, title, level, bpm, origBpm, part, tips, howto };
}

// ---------------- dificuldade e dicas geradas (rubrica do Professor) ----------------
function rubricLevel(events, bpm, text) {
  const frets = events.flatMap(e => e.type === 'note' ? [e.f] : e.frets.filter(f => f >= 0));
  const strings = new Set(events.flatMap(e => e.type === 'note' ? [e.s] : e.frets.map((f, s) => f >= 0 ? s : null).filter(x => x != null)));
  const bends = events.some(e => e.tech && e.tech.bend);
  const maxF = Math.max(0, ...frets);
  if (bends || maxF > 12 || (bpm && bpm > 130) || /7\/4|5\/4/.test(text || '')) return 'hard';
  if (strings.size <= 2 && maxF <= 5 && (!bpm || bpm <= 90)) return 'easy';
  return 'normal';
}

function buildTips(events, meta, bpm) {
  const t = Object.assign({}, meta.tips);
  const notes = events.filter(e => e.type === 'note');
  const chords = events.filter(e => e.type === 'chord');
  const strings = new Set(notes.map(e => e.s));
  const pos = events.flatMap(e => e.type === 'note' ? [e.f] : e.frets).filter(f => f > 0);
  const base = pos.length ? Math.min(...pos) : 0;
  const span = pos.length ? Math.max(...pos) - base : 0;
  const has = k => events.some(e => e.tech && e.tech[k]);
  if (!t.direita) {
    t.direita = chords.length && !notes.length ? 'Palhetada para baixo nas notas simultâneas (double stops / power chords), atacando só as cordas indicadas; abafe as demais com a lateral da mão.'
      : strings.size <= 1 ? 'Palhetada alternada (baixo-cima) estrita numa só corda: movimento pequeno do pulso, palheta paralela à corda.'
      : 'Palhetada alternada; nos saltos de corda desloque o antebraço e mantenha o pulso solto. Apoie levemente a mão na ponte para controlar o volume.';
  }
  if (!t.esquerda) {
    t.esquerda = pos.length
      ? `Posição base na casa ${base}: um dedo por casa (dedo 1 na casa ${base}${span >= 1 ? `, dedo 2 na ${base + 1}` : ''}${span >= 2 ? `, dedo 3 na ${base + 2}` : ''}${span >= 3 ? `, dedo 4 na ${base + 3}` : ''}).${span > 3 ? ' Há trechos com abertura maior que 4 casas: desloque a mão sem tirar o polegar de trás do braço.' : ''} Dedos arqueados, logo atrás do traste.`
      : 'Só cordas soltas: mantenha a mão esquerda relaxada e pronta, polegar atrás do braço.';
  }
  if (!t.tecnica) {
    const tech = [];
    if (has('h')) tech.push('hammer-on (h): martele com a ponta do dedo, sem nova palhetada');
    if (has('p')) tech.push('pull-off (p): puxe a corda levemente para baixo ao soltar');
    if (has('slide')) tech.push('slide (/ \\): mantenha a pressão durante o deslize');
    if (has('bend')) tech.push('bend (b): empurre com 2–3 dedos juntos até a nota-alvo');
    if (has('vib')) tech.push('vibrato (~): oscilação regular do dedo');
    t.tecnica = tech.length ? `${tech.join('; ')}. Notas ligadas são reconhecidas pela troca de altura na corda que já está soando.` : 'Ataque limpo e uniforme em todas as notas; corte o som de cada nota ao tocar a próxima para o riff ficar definido.';
  }
  if (!t.metro) {
    const orig = meta.origBpm || bpm;
    t.metro = `BPM original ${orig}. Treino em ${Math.round(orig * 0.6)}–${Math.round(orig * 0.7)} BPM; no modo Ritmo, cada execução com ≥ 90% de acerto sobe 5% a velocidade até chegar ao original.`;
  }
  return t;
}

function lessonFrom(events, meta, partLabel, idx, total, tuning) {
  const bpm = meta.bpm || ({ easy: 80, normal: 90, hard: 100 }[meta.level] || 85);
  const level = meta.level || rubricLevel(events, bpm, partLabel);
  const evs = events.map(e => e.type === 'chord' ? Object.assign({}, e, { chord: makeShape(e.frets, tuning) }) : e);
  const sub = [partLabel, total > 1 ? `Parte ${idx + 1}/${total}` : null].filter(Boolean).join(' · ');
  const sig = evs.map(e => e.type === 'note' ? `${e.s}:${e.f}` : e.frets.join('.')).join(' ');
  return {
    id: 'tab-' + hash(meta.source + '|' + meta.title + '|' + sig),
    kind: 'tab', title: meta.title, subtitle: sub || meta.where, where: meta.where, source: meta.source,
    level, bpm, origBpm: meta.origBpm || bpm,
    intro: meta.howto || `Trecho de ${meta.title}${sub ? ` (${sub})` : ''} — ${meta.where}. Toque nota a nota; a pista espera você (modo Espera) ou segue o metrônomo (modo Ritmo / Agilidade).`,
    tips: buildTips(evs, meta, bpm), events: evs, sig,
    tuning: tuning || null, tuningName: tuning ? tuningName(tuning) : null
  };
}

// ---------------- construção da biblioteca ----------------
let cache = null;
const plain = html => clean(String(html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"'));

// dicas dos 4 eixos de um item de dados → {direita, esquerda, tecnica, metro}
function tipsFrom(list) {
  const tips = {};
  (list || []).forEach(t => {
    const head = String(t.title || '').toLowerCase(), desc = plain(t.html);
    if (/palhetada|direita|dedilhado/.test(head)) tips.direita = desc;
    else if (/digita|esquerda|posi/.test(head)) tips.esquerda = desc;
    else if (/técnica|tecnica|articula|timbre|dinâmica/.test(head)) tips.tecnica = desc;
    else if (/metr/.test(head)) tips.metro = desc;
  });
  return tips;
}

// metadados de uma música de data/songs.js (mesmo formato de cardMeta)
function songMeta(song, part) {
  return {
    source: 'musicas', where: 'Músicas', title: `${song.title} (${song.artist})`,
    level: song.level, bpm: song.practiceBpm, origBpm: song.bpm, part: part.label === 'Riff principal' ? null : part.label,
    tips: tipsFrom(song.tips), howto: plain((song.howto || []).join(' • ')) || null,
    // afinação citada no tom (ex.: "Afinação D Standard")
    tuningHint: song.key
  };
}

// metadados de um exercício de data/exercises.js (o título é o mesmo de quando o card ficava
// no HTML, então o id da lição — e o progresso salvo na Jornada — não muda)
function exerciseMeta(ex) {
  return {
    source: 'exercicios', where: 'Exercícios', title: ex.title,
    level: ex.level, bpm: ex.bpm, origBpm: ex.goalBpm || ex.bpm, part: null,
    tips: tipsFrom(ex.tips), howto: plain((ex.intro || []).map(i => i.html).join(' ')) || null, tuningHint: ''
  };
}

function build(force) {
  if (cache && !force) return cache;
  const out = [];
  const seen = new Map();
  // refs: de onde a lição vem nos dados ({kind: 'song'|'exercise', id, part}) — a mesma
  // tablatura pode estar numa música e num exercício (ex.: Come As You Are)
  const add = (lesson, where, ref) => {
    if (seen.has(lesson.sig)) { // mesma tablatura em outro lugar: registra só a origem extra
      const first = seen.get(lesson.sig);
      if (where !== first.where && !first.alsoIn.includes(where)) first.alsoIn.push(where);
      if (ref) first.refs.push(ref);
      if (lesson.id !== first.id) first.legacyIds = (first.legacyIds || []).concat(lesson.id, lesson.legacyIds || []);
      return false;
    }
    lesson.alsoIn = [];
    lesson.refs = ref ? [ref] : [];
    seen.set(lesson.sig, lesson);
    out.push(lesson);
    return true;
  };
  const TABS = (window.GP_DATA && window.GP_DATA.tabs) || {};
  const fromData = (tabText, meta, ref, legacySources) => {
    parseTabText(tabText || '').forEach(sec => {
      const label = [meta.part, sec.label].filter(Boolean).join(' — ') || null;
      let tuning = sec.tuning || tuningFromText([label, meta.howto, meta.tuningHint].join(' '));
      if (tuning && tuning.join() === BASE_MIDI.join()) tuning = null;
      const chunks = [];
      for (let i = 0; i < sec.events.length; i += MAX_EVENTS) chunks.push(sec.events.slice(i, i + MAX_EVENTS));
      chunks.forEach((evs, k) => {
        if (evs.length < 3) return;
        const lesson = lessonFrom(evs, meta, label, k, chunks.length, tuning);
        lesson.legacyIds = (legacySources || []).map(src => 'tab-' + hash(src + '|' + meta.title + '|' + lesson.sig));
        add(lesson, meta.where, ref);
      });
    });
  };

  // 1) Músicas: cada trecho de cada música (ids antigos: quando ficavam em Repertório / Iconic Riffs)
  ((window.GP_DATA && window.GP_DATA.songs) || []).forEach(song => {
    song.parts.forEach((part, k) => fromData(TABS[part.tab], songMeta(song, part), { kind: 'song', id: song.id, part: k }, ['iconic-riffs', 'repertorio']));
  });
  // 2) Exercícios
  ((window.GP_DATA && window.GP_DATA.exercises) || []).forEach(ex => {
    if (ex.tab) fromData(TABS[ex.tab], exerciseMeta(ex), { kind: 'exercise', id: ex.id, part: 0 });
  });

  // 3) tablaturas da página (Cronograma)
  document.querySelectorAll('pre').forEach(pre => {
    if (pre.closest('#treinador, #jornada, #musicas, #exercicios')) return;
    const sections = parseTabText(pre.textContent);
    if (!sections.length) return;
    const meta = cardMeta(pre);
    sections.forEach(sec => {
      const label = [meta.part, sec.label].filter(Boolean).join(' — ') || null;
      const chunks = [];
      for (let i = 0; i < sec.events.length; i += MAX_EVENTS) chunks.push(sec.events.slice(i, i + MAX_EVENTS));
      // afinação: rótulos fora do padrão na tablatura (ex.: D A D G B E) valem primeiro;
      // senão, menção no card ("Drop D", "meio tom abaixo")
      let tuning = sec.tuning || tuningFromText([label, meta.howto, meta.part].join(' '));
      if (tuning && tuning.join() === BASE_MIDI.join()) tuning = null;
      chunks.forEach((evs, k) => {
        if (evs.length < 3) return;
        add(lessonFrom(evs, meta, label, k, chunks.length, tuning), meta.where);
      });
    });
  });

  // riffs do Professor Virtual (dados estruturados: corda 1 = Mi aguda … 6 = Mi grave)
  const teacher = window.guitarTeacher && window.guitarTeacher.practiceRiffs;
  (teacher || []).forEach(r => {
    const events = r.notes.map(n => ({ type: 'note', s: 6 - n.string, f: n.fret, dur: 1, hint: n.text }));
    const meta = {
      source: 'guitar-teacher', where: 'Professor Virtual', title: `${r.title} (${r.artist})`,
      level: r.difficulty === 'medium' ? 'normal' : r.difficulty, bpm: r.bpm, origBpm: r.bpm, tips: {}, howto: null
    };
    const lesson = lessonFrom(events, meta, null, 0, 1);
    lesson.id = 'teacher-' + r.id;
    lesson.intro = `Riff do Professor Virtual, nota a nota: ${r.title} — ${r.artist} (tom ${r.key}).`;
    add(lesson, meta.where, null);
  });
  cache = out;
  return out;
}

// lições de uma música ou exercício, para as abas abrirem na pista:
// [{id, part, tuningName, lesson}] na ordem dos trechos
function lessonsFor(kind, id) {
  const out = [];
  build().forEach(l => (l.refs || []).forEach(r => {
    if (r.kind === kind && r.id === id) out.push({ id: l.id, part: r.part, tuningName: l.tuningName, lesson: l });
  }));
  return out;
}

window.GPTabLibrary = { build, lessonsFor, parseTabText, SOURCES };

})();
