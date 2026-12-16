/* ==========================================================================
   GuitarPulse — Jornada (aulas guiadas com feedback em tempo real)
   Trilha de lições → pista de notas que espera o aluno tocar (microfone,
   MIDI ou toque na tela) → estrelas, XP, sequência diária.
   Depende de window.GPAudio e window.CHORDS (js/trainer-engine.js).
   ========================================================================== */
(function () {
'use strict';

const STORE_KEY = 'gp_journey_v1';
const DAILY_GOAL = 3;
const BASE_MIDI = [40, 45, 50, 55, 59, 64];
const STRING_SHORT = ['E', 'A', 'D', 'G', 'B', 'e'];
const STRING_FULL = ['6ª corda (Mi grave)', '5ª corda (Lá)', '4ª corda (Ré)', '3ª corda (Sol)', '2ª corda (Si)', '1ª corda (Mi aguda)'];
const STRING_COLORS = ['#ff453a', '#ff9500', '#ffd60a', '#30d158', '#00c6ff', '#bf5af2'];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_PT = { C: 'Dó', 'C#': 'Dó#', D: 'Ré', 'D#': 'Ré#', E: 'Mi', F: 'Fá', 'F#': 'Fá#', G: 'Sol', 'G#': 'Sol#', A: 'Lá', 'A#': 'Lá#', B: 'Si' };
const FINGER_NAMES = ['', 'indicador', 'médio', 'anelar', 'mínimo'];
const LEVEL_BADGE = { easy: 'Iniciante 🟢', normal: 'Intermediário 🟡', hard: 'Avançado 🔴' };

// ---------- helpers de conteúdo ----------
const n = (s, f, finger = 0, dur = 1) => ({ type: 'note', s, f, finger, dur });
const c = (id, dur = 4) => ({ type: 'chord', id, dur });
const rep = (arr, times) => Array.from({ length: times }, () => arr.map(e => Object.assign({}, e))).flat();

// ---------- currículo ----------
const UNITS = [
  {
    id: 'u1', title: 'Primeiros Passos', icon: 'fa-seedling',
    desc: 'Conheça as seis cordas soltas e a palhetada para baixo.',
    lessons: [
      {
        id: 'u1-l1', title: 'Cordas graves', subtitle: 'Mi, Lá e Ré soltas', level: 'easy', bpm: 60,
        intro: 'Toque apenas a corda indicada, sem apertar nenhuma casa. A nota avança assim que o GuitarPulse ouvir você.',
        tips: {
          direita: 'Palhetada para baixo (downstroke) com movimento curto do pulso; apoie levemente a mão na ponte.',
          esquerda: 'Mão esquerda relaxada segurando o braço, sem encostar nas cordas.',
          tecnica: 'Deixe cada corda soar (let ring) até a próxima nota aparecer.',
          metro: 'Original 60 BPM. Comece no modo Espera; depois Ritmo a 60 BPM (100%).'
        },
        events: [n(0, 0), n(0, 0), n(1, 0), n(1, 0), n(2, 0), n(2, 0), n(1, 0), n(1, 0), n(0, 0, 0, 2), n(2, 0, 0, 2)]
      },
      {
        id: 'u1-l2', title: 'Cordas agudas', subtitle: 'Sol, Si e Mi soltas', level: 'easy', bpm: 60,
        intro: 'Agora as três cordas finas. Mire a palheta com precisão para não esbarrar na corda vizinha.',
        tips: {
          direita: 'Downstroke curto; a palheta passa pela corda e para na corda seguinte (rest stroke).',
          esquerda: 'Sem digitação: mantenha o polegar atrás do braço, mão pronta para as próximas lições.',
          tecnica: 'Som limpo e sustentado; evite raspar a palheta nas cordas graves.',
          metro: '60 BPM original; treine em Espera e depois Ritmo de 70% até 100%.'
        },
        events: [n(3, 0), n(3, 0), n(4, 0), n(4, 0), n(5, 0), n(5, 0), n(4, 0), n(4, 0), n(3, 0, 0, 2), n(5, 0, 0, 2)]
      },
      {
        id: 'u1-l3', title: 'Passeio pelas 6 cordas', subtitle: 'Da 6ª à 1ª e de volta', level: 'easy', bpm: 66,
        intro: 'Percorra todas as cordas soltas. Olhe a cor de cada corda na pista para se orientar rápido.',
        tips: {
          direita: 'Downstrokes; o antebraço desloca a mão de corda em corda, o pulso faz o ataque.',
          esquerda: 'Livre; aproveite para checar a postura (ombros soltos, guitarra apoiada).',
          tecnica: 'Uniformize o volume: graves e agudos com a mesma intensidade.',
          metro: '66 BPM original; treino a 45–50 BPM (Ritmo 70%), suba 4 BPM por vez.'
        },
        events: [n(0, 0), n(1, 0), n(2, 0), n(3, 0), n(4, 0), n(5, 0, 0, 2), n(4, 0), n(3, 0), n(2, 0), n(1, 0), n(0, 0, 0, 2)]
      }
    ]
  },
  {
    id: 'u2', title: 'Primeiras Notas', icon: 'fa-hand',
    desc: 'Aperte as primeiras casas e toque suas primeiras melodias.',
    lessons: [
      {
        id: 'u2-l1', title: 'Dó e Ré na corda Si', subtitle: 'Casas 1 e 3 da 2ª corda', level: 'easy', bpm: 60,
        intro: 'Primeiras notas presas! Casa 1 com o dedo 1 (indicador) e casa 3 com o dedo 3 (anelar).',
        tips: {
          direita: 'Downstrokes só na 2ª corda (Si).',
          esquerda: 'Ponta do dedo logo atrás do traste, dedo arqueado; dedo 1 na casa 1, dedo 3 na casa 3.',
          tecnica: 'Pressão mínima suficiente para não trastejar; solte a pressão entre as notas.',
          metro: '60 BPM; Espera até soar limpo, depois Ritmo a 70%.'
        },
        events: [n(4, 0), n(4, 1, 1), n(4, 3, 3), n(4, 1, 1), n(4, 0), n(4, 1, 1), n(4, 3, 3, 2), n(4, 1, 1), n(4, 3, 3), n(4, 1, 1, 2)]
      },
      {
        id: 'u2-l2', title: 'Mi, Fá e Sol', subtitle: 'Casas 0, 1 e 3 da 1ª corda', level: 'easy', bpm: 60,
        intro: 'Mesma digitação da lição anterior, agora na corda mais fina (Mi aguda).',
        tips: {
          direita: 'Downstrokes na 1ª corda; cuidado para não tocar a 2ª.',
          esquerda: 'Dedo 1 na casa 1, dedo 3 na casa 3; mantenha o dedo 1 pousado enquanto o 3 toca (dedo-âncora).',
          tecnica: 'Notas ligadas: troque o dedo só no último instante.',
          metro: '60 BPM original; treino a 42 BPM (70%).'
        },
        events: [n(5, 0), n(5, 1, 1), n(5, 3, 3), n(5, 1, 1), n(5, 0, 0, 2), n(5, 3, 3), n(5, 1, 1), n(5, 0), n(5, 1, 1), n(5, 3, 3, 2)]
      },
      {
        id: 'u2-l3', title: 'Brilha, Brilha Estrelinha', subtitle: 'Melodia tradicional em Sol', level: 'easy', bpm: 72,
        intro: 'Sua primeira música completa (domínio público)! Usa as cordas Sol, Si e Mi aguda na 1ª posição.',
        tips: {
          direita: 'Downstrokes; pule de corda com o antebraço, não com o pulso.',
          esquerda: 'Posição fixa: dedo 1 casa 1, dedo 2 casa 2, dedo 3 casa 3. Polegar atrás do braço.',
          tecnica: 'Let ring nas notas longas (fim de cada frase).',
          metro: '72 BPM original; treino 50 BPM (70%), +5 BPM a cada 3 execuções limpas.'
        },
        events: [
          n(3, 0), n(3, 0), n(4, 3, 3), n(4, 3, 3), n(5, 0), n(5, 0), n(4, 3, 3, 2),
          n(4, 1, 1), n(4, 1, 1), n(4, 0), n(4, 0), n(3, 2, 2), n(3, 2, 2), n(3, 0, 0, 2)
        ]
      },
      {
        id: 'u2-l4', title: 'Ode à Alegria', subtitle: 'Beethoven — 9ª Sinfonia', level: 'easy', bpm: 76,
        intro: 'Tema clássico (domínio público) inteiro nas cordas Si e Mi aguda. Tudo que você aprendeu até aqui!',
        tips: {
          direita: 'Downstrokes; alternada (para baixo/para cima) opcional nas notas repetidas.',
          esquerda: 'Dedo 1 = casa 1, dedo 3 = casa 3, nas cordas Si e Mi. A mão não se desloca.',
          tecnica: 'Frases cantadas: mantenha cada nota até a seguinte (legato).',
          metro: '76 BPM original; treino 50 BPM (≈65%), progressão de +4 BPM.'
        },
        events: [
          n(5, 0), n(5, 0), n(5, 1, 1), n(5, 3, 3), n(5, 3, 3), n(5, 1, 1), n(5, 0), n(4, 3, 3),
          n(4, 1, 1), n(4, 1, 1), n(4, 3, 3), n(5, 0), n(5, 0, 0, 1.5), n(4, 3, 3, 0.5), n(4, 3, 3, 2)
        ]
      }
    ]
  },
  {
    id: 'u3', title: 'Primeiros Acordes', icon: 'fa-guitar',
    desc: 'Monte os acordes abertos essenciais e faça as primeiras trocas.',
    lessons: [
      {
        id: 'u3-l1', title: 'Mi menor (Em)', subtitle: 'O acorde mais fácil do violão', level: 'easy', bpm: 60,
        intro: 'Dedo 1 na casa 2 da 5ª corda e dedo 2 na casa 2 da 4ª corda. Toque as 6 cordas numa batida só.',
        tips: {
          direita: 'Uma batida para baixo atravessando as 6 cordas, do grave ao agudo.',
          esquerda: 'Dedos 1 e 2 arqueados na casa 2 (cordas Lá e Ré); polegar atrás do braço.',
          tecnica: 'Confira as cordas soltas soando: nenhum dedo pode encostar nelas.',
          metro: '60 BPM, 1 batida por compasso; em Ritmo, prepare o acorde no tempo 4.'
        },
        events: rep([c('e_min', 4)], 5)
      },
      {
        id: 'u3-l2', title: 'Lá menor (Am)', subtitle: 'Três dedos, cinco cordas', level: 'easy', bpm: 60,
        intro: 'Dedo 1 casa 1 (2ª corda), dedo 2 casa 2 (4ª corda), dedo 3 casa 2 (3ª corda). Não toque a 6ª corda.',
        tips: {
          direita: 'Batida para baixo começando na 5ª corda (Lá).',
          esquerda: 'Forma em "escadinha"; dedos perpendiculares à escala para não abafar a 1ª corda.',
          tecnica: 'Teste corda a corda antes de bater o acorde inteiro.',
          metro: '60 BPM, 1 batida por compasso.'
        },
        events: rep([c('a_min', 4)], 5)
      },
      {
        id: 'u3-l3', title: 'Troca Em ↔ Am', subtitle: 'Sua primeira troca de acordes', level: 'easy', bpm: 60,
        intro: 'Os dedos 1 e 2 do Em viram os dedos 2 e 3 do Am descendo uma corda. Pense na forma inteira se movendo junto.',
        tips: {
          direita: 'Uma batida para baixo por acorde; no Am evite a 6ª corda.',
          esquerda: 'Mova os dedos 2 e 3 como um bloco; o dedo 1 cai na casa 1 da 2ª corda.',
          tecnica: 'Troque no último tempo do compasso para não deixar buraco no som.',
          metro: '60 BPM original; treino 42 BPM (70%) até 10 trocas limpas seguidas.'
        },
        events: rep([c('e_min', 4), c('a_min', 4)], 3)
      },
      {
        id: 'u3-l4', title: 'Mi maior (E)', subtitle: 'O Em com um dedo a mais', level: 'easy', bpm: 60,
        intro: 'Igual ao Em, mais o dedo 1 na casa 1 da 3ª corda (Sol). Compare o som maior e menor!',
        tips: {
          direita: 'Batida para baixo nas 6 cordas.',
          esquerda: 'Dedo 1 casa 1 (3ª corda), dedo 2 casa 2 (5ª), dedo 3 casa 2 (4ª).',
          tecnica: 'Ouça a diferença: só a nota da 3ª corda muda (Sol → Sol#).',
          metro: '60 BPM, alternando E e Em para treinar o ouvido.'
        },
        events: rep([c('e_maj', 4), c('e_min', 4)], 3)
      },
      {
        id: 'u3-l5', title: 'Ré maior (D)', subtitle: 'Triângulo nas cordas agudas', level: 'easy', bpm: 60,
        intro: 'Dedo 1 casa 2 (3ª corda), dedo 3 casa 3 (2ª), dedo 2 casa 2 (1ª). Toque só as 4 cordas finas.',
        tips: {
          direita: 'Comece a batida na 4ª corda (Ré); evite as cordas 6 e 5.',
          esquerda: 'Forma de triângulo; dedo 3 bem arqueado para a 1ª corda soar.',
          tecnica: 'Batida curta e precisa, foco nas cordas agudas.',
          metro: '60 BPM, 1 batida por compasso.'
        },
        events: rep([c('d_maj', 4)], 5)
      }
    ]
  },
  {
    id: 'u4', title: 'Progressões', icon: 'fa-shuffle',
    desc: 'Encadeie acordes como nas músicas de verdade.',
    lessons: [
      {
        id: 'u4-l1', title: 'Sol (G) e Dó (C)', subtitle: 'Dois pilares do pop', level: 'easy', bpm: 60,
        intro: 'G: dedo 2 casa 3 (6ª), dedo 1 casa 2 (5ª), dedos 3 e 4 casa 3 (2ª e 1ª). C: dedo 3 casa 3 (5ª), dedo 2 casa 2 (4ª), dedo 1 casa 1 (2ª).',
        tips: {
          direita: 'G: batida nas 6 cordas. C: comece na 5ª corda.',
          esquerda: 'G → C: dedo 3 para a casa 3 da 5ª corda, dedo 2 para a casa 2 da 4ª e dedo 1 para a casa 1 da 2ª. Polegar atrás do braço.',
          tecnica: 'Na troca, levante todos os dedos ao mesmo tempo, aterrissando a forma inteira.',
          metro: '60 BPM original; treino 42 BPM (70%).'
        },
        events: rep([c('g_maj', 4), c('c_maj', 4)], 3)
      },
      {
        id: 'u4-l2', title: 'G – C – D', subtitle: 'A progressão I–IV–V', level: 'normal', bpm: 66,
        intro: 'A base de centenas de músicas. Três acordes, duas batidas cada.',
        tips: {
          direita: 'Duas batidas para baixo por acorde (tempos 1 e 3).',
          esquerda: 'C → D: o dedo 3 sai da 5ª corda para a casa 3 da 2ª; dedos 1 e 2 completam o triângulo na casa 2 (3ª e 1ª cordas).',
          tecnica: 'Mantenha o ritmo mesmo que a troca não fique perfeita: o tempo é prioridade.',
          metro: '66 BPM original; treino 46 BPM (70%), +4 BPM por dia.'
        },
        events: rep([c('g_maj', 2), c('g_maj', 2), c('c_maj', 2), c('c_maj', 2), c('d_maj', 2), c('d_maj', 2), c('g_maj', 4)], 2)
      },
      {
        id: 'u4-l3', title: 'Am – Dm – E', subtitle: 'Cadência menor', level: 'normal', bpm: 66,
        intro: 'Som dramático típico de músicas latinas e flamencas. Dm: dedo 1 casa 1 (1ª), dedo 2 casa 2 (3ª), dedo 3 casa 3 (2ª).',
        tips: {
          direita: 'Am a partir da 5ª corda, Dm a partir da 4ª, E nas 6 cordas.',
          esquerda: 'Am → E: a forma inteira sobe uma corda (dedos 2 e 3 viram 2 e 3, dedo 1 vai para a 3ª corda).',
          tecnica: 'Respeite as cordas que não tocam em cada acorde.',
          metro: '66 BPM original; treino 46 BPM.'
        },
        events: rep([c('a_min', 4), c('d_min', 4), c('e_maj', 4), c('a_min', 4)], 2)
      },
      {
        id: 'u4-l4', title: 'Em – C – G – D', subtitle: 'A progressão mais tocada do pop', level: 'normal', bpm: 72,
        intro: 'Quatro acordes que formam a base de inúmeros sucessos. Feche a jornada com ela!',
        tips: {
          direita: 'Duas batidas para baixo por acorde; depois experimente baixo–cima–baixo.',
          esquerda: 'Em → C e G → D são as trocas mais longas: treine-as isoladas no Laboratório.',
          tecnica: 'Antecipe mentalmente o próximo acorde no último tempo.',
          metro: '72 BPM original; treino 50 BPM (70%) → 60 → 72.'
        },
        events: rep([c('e_min', 2), c('e_min', 2), c('c_maj', 2), c('c_maj', 2), c('g_maj', 2), c('g_maj', 2), c('d_maj', 2), c('d_maj', 2)], 2)
      }
    ]
  }
];
const ALL_LESSONS = UNITS.flatMap(u => u.lessons.map(l => Object.assign(l, { unitId: u.id })));

// Biblioteca de Agilidade: todas as tablaturas do site (js/tab-library.js)
let LIB = null;
function library() { if (!LIB && window.GPTabLibrary) LIB = window.GPTabLibrary.build(); return LIB || []; }
function findLesson(id) { return ALL_LESSONS.find(x => x.id === id) || library().find(x => x.id === id); }
const isLib = l => !!(l && l.kind === 'tab');

// ---------- progresso (localStorage) ----------
function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return Object.assign({ stars: {}, lib: {}, xp: 0, streak: 0, lastDay: null, daily: { day: null, count: 0 } }, p);
  } catch (e) {
    return { stars: {}, lib: {}, xp: 0, streak: 0, lastDay: null, daily: { day: null, count: 0 } };
  }
}
function saveProgress() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* storage indisponível */ }
}
let progress = loadProgress();

function currentStreak() {
  if (!progress.lastDay) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  return (progress.lastDay === todayKey() || progress.lastDay === todayKey(y)) ? progress.streak : 0;
}
function dailyCount() {
  return progress.daily && progress.daily.day === todayKey() ? progress.daily.count : 0;
}
function registerPractice() {
  const today = todayKey();
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (progress.lastDay !== today) {
    progress.streak = progress.lastDay === todayKey(y) ? progress.streak + 1 : 1;
    progress.lastDay = today;
  }
  if (!progress.daily || progress.daily.day !== today) progress.daily = { day: today, count: 0 };
  progress.daily.count++;
}
function libRec(l) { progress.lib = progress.lib || {}; return progress.lib[l.id] || (progress.lib[l.id] = { stars: 0, bestBpm: 0, speed: 70 }); }
function lessonStars(l) { return isLib(l) ? ((progress.lib || {})[l.id] || {}).stars || 0 : progress.stars[l.id] || 0; }
function lessonSpeed(l) { return isLib(l) ? libRec(l).speed : settings.speed; }
function isUnlocked(lesson) {
  if (isLib(lesson)) return true;
  const i = ALL_LESSONS.indexOf(lesson);
  return i <= 0 || (progress.stars[ALL_LESSONS[i - 1].id] || 0) > 0;
}
function nextLesson() {
  return ALL_LESSONS.find(l => isUnlocked(l) && !(progress.stars[l.id] > 0)) ||
    ALL_LESSONS.find(l => (progress.stars[l.id] || 0) < 3) || ALL_LESSONS[0];
}

// ---------- utilidades ----------
const $ = sel => document.querySelector(sel);
const root = () => document.getElementById('journey-root');
const chordById = id => (window.CHORDS || []).find(ch => ch.id === id);
const tuningOf = () => (currentLesson && currentLesson.tuning) || BASE_MIDI;
const midiOf = ev => tuningOf()[ev.s] + ev.f;
const evChord = ev => ev.chord || chordById(ev.id);
const chordName = ch => (ch ? ch.name : '?').split(' ')[0];
function stringShort(s) {
  const tun = currentLesson && currentLesson.tuning;
  return tun ? NOTE_NAMES[tun[s] % 12].replace('#', '♯') : STRING_SHORT[s];
}
function stringLabel(s) {
  const tun = currentLesson && currentLesson.tuning;
  return tun ? `${6 - s}ª corda (${NOTE_PT[NOTE_NAMES[tun[s] % 12]]})` : STRING_FULL[s];
}
function playMidiNote(m, dur) { const A = window.GPAudio; if (A && A.playMidi) A.playMidi(m, dur); }
function playShape(ch) {
  if (!ch) return;
  const tun = ch.tuning || BASE_MIDI;
  if (!ch.custom && !ch.tuning && window.GPAudio) { window.GPAudio.playChord(ch); return; }
  let k = 0;
  ch.frets.forEach((f, s) => { if (f >= 0) { const m = tun[s] + f; setTimeout(() => playMidiNote(m, 1.6), (k++) * 30); } });
}
const noteLabel = midi => `${NOTE_PT[NOTE_NAMES[midi % 12]]} (${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1})`;
const chordPCs = ch => ch.pitchClasses || [];
function esc(s) { return String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
function starsHTML(k, max = 3) {
  let h = '';
  for (let i = 0; i < max; i++) h += `<i class="fa-${i < k ? 'solid' : 'regular'} fa-star"></i>`;
  return h;
}
function totalStars() { return Object.values(progress.stars).reduce((a, b) => a + b, 0); }

// ==========================================================================
// TELA 1: Mapa da Jornada
// ==========================================================================
function renderHome() {
  stopPlayer();
  const r = root();
  if (!r) return;
  const nl = nextLesson();
  const daily = Math.min(dailyCount(), DAILY_GOAL);
  const streak = currentStreak();

  let html = `
  <div class="jr-stats">
    <div class="jr-stat"><span class="jr-stat-ico fire"><i class="fa-solid fa-fire"></i></span><div><strong>${streak}</strong><small>${streak === 1 ? 'dia seguido' : 'dias seguidos'}</small></div></div>
    <div class="jr-stat"><span class="jr-stat-ico star"><i class="fa-solid fa-star"></i></span><div><strong>${totalStars()}<em>/${ALL_LESSONS.length * 3}</em></strong><small>estrelas</small></div></div>
    <div class="jr-stat"><span class="jr-stat-ico xp"><i class="fa-solid fa-bolt"></i></span><div><strong>${progress.xp}</strong><small>XP</small></div></div>
    <div class="jr-stat jr-goal"><div class="jr-goal-top"><span>Meta diária</span><b>${daily}/${DAILY_GOAL} lições</b></div><div class="jr-goal-bar"><div style="width:${(daily / DAILY_GOAL) * 100}%"></div></div></div>
  </div>

  <div class="jr-hero">
    <div class="jr-hero-text">
      <span class="jr-eyebrow">${(progress.stars[nl.id] || 0) > 0 ? 'Melhore sua nota' : 'Próxima lição'}</span>
      <h2>${esc(nl.title)}</h2>
      <p>${esc(nl.subtitle)} · ${LEVEL_BADGE[nl.level]} · ${nl.bpm} BPM</p>
    </div>
    <button type="button" class="jr-btn-big" onclick="journeyOpenLesson('${nl.id}')"><i class="fa-solid fa-play"></i> Continuar</button>
  </div>`;

  UNITS.forEach((u, ui) => {
    const earned = u.lessons.reduce((a, l) => a + (progress.stars[l.id] || 0), 0);
    html += `
    <div class="jr-unit">
      <div class="jr-unit-head">
        <span class="jr-unit-ico"><i class="fa-solid ${u.icon}"></i></span>
        <div><span class="jr-eyebrow">Unidade ${ui + 1}</span><h3>${esc(u.title)}</h3><p>${esc(u.desc)}</p></div>
        <span class="jr-unit-stars"><i class="fa-solid fa-star"></i> ${earned}/${u.lessons.length * 3}</span>
      </div>
      <div class="jr-path">`;
    u.lessons.forEach((l, li) => {
      const st = progress.stars[l.id] || 0;
      const unlocked = isUnlocked(l);
      const isNext = l.id === nl.id;
      const offset = [0, 1, 2, 1][li % 4];
      html += `
        <button type="button" class="jr-node ${unlocked ? '' : 'locked'} ${st > 0 ? 'done' : ''} ${isNext ? 'next' : ''}" style="--off:${offset}"
          ${unlocked ? `onclick="journeyOpenLesson('${l.id}')"` : 'disabled'} title="${esc(l.title)}">
          <span class="jr-node-circle">${unlocked ? (st > 0 ? '<i class="fa-solid fa-check"></i>' : `<span>${li + 1}</span>`) : '<i class="fa-solid fa-lock"></i>'}</span>
          <span class="jr-node-info"><strong>${esc(l.title)}</strong><small>${esc(l.subtitle)}</small><span class="jr-stars">${starsHTML(st)}</span></span>
        </button>`;
    });
    html += `</div></div>`;
  });

  html += `<div class="jr-footnote"><i class="fa-solid fa-circle-info"></i> Modo <b>Espera</b> vale até 2 estrelas; toque no modo <b>Ritmo</b> (com metrônomo) para conquistar a 3ª. <button type="button" class="jr-link" onclick="journeyResetProgress()">Zerar progresso</button></div>`;
  html += `<div class="jr-unit jr-lib" id="jr-lib-section"></div>`;
  r.innerHTML = html;
  renderLibrary();
}

// ---------- Treino de Agilidade: todas as tablaturas do GuitarPulse ----------
const LIB_SOURCES = [['all', 'Todas'], ['cronograma', 'Cronograma'], ['exercicios', 'Exercícios'], ['repertorio', 'Repertório'], ['iconic-riffs', 'Iconic Riffs'], ['guitar-teacher', 'Professor Virtual']];
const LIB_LEVELS = [['all', 'Todos os níveis'], ['easy', '🟢 Iniciante'], ['normal', '🟡 Intermediário'], ['hard', '🔴 Avançado']];
let libFilter = { source: 'all', level: 'all', q: '', limit: 24 };

function renderLibrary() {
  const box = document.getElementById('jr-lib-section');
  if (!box) return;
  const all = library();
  const q = libFilter.q.toLowerCase();
  const list = all.filter(l => (libFilter.source === 'all' || l.source === libFilter.source)
    && (libFilter.level === 'all' || l.level === libFilter.level)
    && (!q || (l.title + ' ' + l.subtitle + ' ' + l.where).toLowerCase().includes(q)));
  const shown = list.slice(0, libFilter.limit);
  const count = k => k === 'all' ? all.length : all.filter(l => l.source === k).length;
  box.innerHTML = `
    <div class="jr-unit-head">
      <span class="jr-unit-ico alt"><i class="fa-solid fa-gauge-high"></i></span>
      <div><span class="jr-eyebrow">Treino de Agilidade</span><h3>Todas as tablaturas do GuitarPulse</h3>
      <p>${all.length} trechos do Cronograma, Exercícios, Repertório, Iconic Riffs e Professor Virtual. No modo Ritmo, cada execução com ≥ 90% de acerto sobe a velocidade em 5%.</p></div>
    </div>
    <div class="jr-lib-filters">
      <div class="jr-chips">${LIB_SOURCES.map(([k, t]) => `<button type="button" class="jr-chip ${libFilter.source === k ? 'active' : ''}" onclick="journeyLibFilter('source','${k}')">${t} <small>${count(k)}</small></button>`).join('')}</div>
      <div class="jr-chips">${LIB_LEVELS.map(([k, t]) => `<button type="button" class="jr-chip ${libFilter.level === k ? 'active' : ''}" onclick="journeyLibFilter('level','${k}')">${t}</button>`).join('')}
        <input type="search" class="jr-lib-search" placeholder="Buscar música, exercício…" value="${esc(libFilter.q)}" oninput="journeyLibFilter('q', this.value)"></div>
    </div>
    <div class="jr-lib-grid">
      ${shown.map(l => {
        const rec = (progress.lib || {})[l.id] || {};
        const nNotes = l.events.length;
        return `<button type="button" class="jr-lib-card" onclick="journeyOpenLesson('${l.id}')">
          <span class="jr-lib-top"><span class="jr-lvl ${l.level}">${LEVEL_BADGE[l.level]}</span>${l.tuning ? `<span class="jr-tun" title="Afinação alternativa">${esc(l.tuningName)}</span>` : ''}</span>
          <strong>${esc(l.title)}</strong>
          <small>${esc(l.subtitle)}</small>
          <span class="jr-lib-meta"><span><i class="fa-solid fa-music"></i> ${nNotes}</span><span><i class="fa-solid fa-stopwatch"></i> ${l.bpm}</span>${rec.bestBpm ? `<span class="jr-rec"><i class="fa-solid fa-trophy"></i> ${rec.bestBpm} BPM</span>` : ''}<span class="jr-stars">${starsHTML(rec.stars || 0)}</span></span>
        </button>`;
      }).join('') || '<p class="jr-empty">Nenhuma tablatura com esse filtro.</p>'}
    </div>
    ${list.length > shown.length ? `<button type="button" class="jr-btn-ghost full" onclick="journeyLibMore()"><i class="fa-solid fa-chevron-down"></i> Mostrar mais (${list.length - shown.length})</button>` : ''}`;
}

// ==========================================================================
// TELA 2: Introdução da lição
// ==========================================================================
let settings = { input: 'tap', speed: 100 };
try { Object.assign(settings, JSON.parse(localStorage.getItem(STORE_KEY + '_settings') || '{}')); } catch (e) { /* ignore */ }
function saveSettings() { try { localStorage.setItem(STORE_KEY + '_settings', JSON.stringify(settings)); } catch (e) { /* ignore */ } }

let currentLesson = null;

function openLesson(id) {
  const l = findLesson(id);
  if (!l || !isUnlocked(l)) return;
  currentLesson = l;
  stopPlayer();
  renderIntro();
}

function renderIntro() {
  const l = currentLesson;
  const r = root();
  if (!r || !l) return;
  introShapes = [];
  l.events.filter(e => e.type === 'chord').forEach(e => {
    const ch = evChord(e);
    if (ch && !introShapes.find(x => x.frets.join() === ch.frets.join())) introShapes.push(ch);
  });
  const chordIds = introShapes;
  const notes = [];
  l.events.filter(e => e.type === 'note').forEach(e => { if (!notes.find(x => x.s === e.s && x.f === e.f)) notes.push(e); });

  let visual = '';
  if (introShapes.length) {
    visual += introShapes.slice(0, 8).map((ch, i) => `<div class="jr-chord-card"><b>${esc(chordName(ch))}</b>${window.GPAudio ? window.GPAudio.chordSVG(ch.display || ch) : ''}<button type="button" class="jr-mini" onclick="journeyPreviewShape(${i})"><i class="fa-solid fa-volume-high"></i> Ouvir</button></div>`).join('');
  }
  if (notes.length) {
    visual += `<div class="jr-fretmap">${fretMapSVG(notes)}</div>
      <div class="jr-note-legend">${notes.slice(0, 16).map(e => `<button type="button" class="jr-note-chip" style="--sc:${STRING_COLORS[e.s]}" onclick="journeyPreviewMidi(${midiOf(e)})"><b>${NOTE_PT[NOTE_NAMES[midiOf(e) % 12]]}</b><small>${stringShort(e.s)} · ${e.f === 0 ? 'solta' : 'casa ' + e.f}${e.finger ? ' · dedo ' + e.finger : ''}</small></button>`).join('')}</div>`;
  }
  const lib = isLib(l);
  const speed = lessonSpeed(l);
  const rec = lib ? libRec(l) : null;
  const tuningWarn = l.tuning ? `<div class="jr-tuning-warn"><i class="fa-solid fa-triangle-exclamation"></i> Afinação desta tablatura: <b>${esc(l.tuningName)}</b> (da 6ª para a 1ª corda). Afine o instrumento assim antes de tocar — a escuta já espera as notas nessa afinação.</div>` : '';
  const origin = lib ? `<p class="jr-origin"><i class="fa-solid fa-link"></i> ${esc(l.where)}${l.alsoIn && l.alsoIn.length ? ` · também em ${esc(l.alsoIn.join(', '))}` : ''}</p>` : '';

  const inputs = [
    ['mic', 'fa-microphone', 'Microfone', 'Toque no violão/guitarra'],
    ['midi', 'fa-plug', 'MIDI', 'Guitarra MIDI / interface'],
    ['tap', 'fa-hand-pointer', 'Sem instrumento', 'Espaço ou toque na tela']
  ];

  r.innerHTML = `
  <div class="jr-topbar">
    <button type="button" class="jr-back" onclick="journeyHome()"><i class="fa-solid fa-arrow-left"></i> Jornada</button>
    <span class="jr-stars big">${starsHTML(lessonStars(l))}</span>
  </div>
  <div class="jr-intro">
    <div class="jr-intro-main">
      <span class="jr-eyebrow">${lib ? 'Agilidade · ' : ''}${LEVEL_BADGE[l.level]} · ${l.bpm} BPM${l.origBpm && l.origBpm !== l.bpm ? ` (original ${l.origBpm})` : ''} · ${l.events.length} ${notes.length ? 'notas' : 'batidas'}</span>
      <h2>${esc(l.title)}</h2>
      ${lib && l.subtitle ? `<p class="jr-sub">${esc(l.subtitle)}</p>` : ''}
      ${origin}
      ${tuningWarn}
      <p class="jr-intro-text">${esc(l.intro)}</p>
      <div class="jr-visual">${visual}</div>
      <div class="jr-pillars">
        <div><i class="fa-solid fa-hand-back-fist"></i><b>Mão Direita</b><p>${esc(l.tips.direita)}</p></div>
        <div><i class="fa-solid fa-hand"></i><b>Mão Esquerda</b><p>${esc(l.tips.esquerda)}</p></div>
        <div><i class="fa-solid fa-wand-magic-sparkles"></i><b>Técnica & Dinâmica</b><p>${esc(l.tips.tecnica)}</p></div>
        <div><i class="fa-solid fa-stopwatch"></i><b>Metrônomo</b><p>${esc(l.tips.metro)}</p></div>
      </div>
    </div>
    <aside class="jr-intro-side">
      <h4>Como você vai tocar?</h4>
      <div class="jr-inputs">
        ${inputs.map(([k, ico, t, d]) => `<button type="button" class="jr-input ${settings.input === k ? 'active' : ''}" onclick="journeySetInput('${k}')"><i class="fa-solid ${ico}"></i><span><b>${t}</b><small>${d}</small></span></button>`).join('')}
      </div>
      <div class="jr-mic-box ${settings.input === 'mic' ? '' : 'hidden'}">
        <button type="button" class="jr-btn-ghost full" onclick="journeyOpenTuner()"><i class="fa-solid fa-sliders"></i> Afinar e testar microfone ${settings.calibrated ? '<span class="jr-ok-tag">✓ testado</span>' : ''}</button>
        <div class="jr-mic-tip"><i class="fa-brands fa-apple"></i> No Mac, deixe o "Modo do Microfone" em <b>Padrão</b> (não "Isolamento de Voz"). Use fones: assim o microfone só ouve o violão.</div>
      </div>
      <h4>Velocidade <span id="jr-speed-val">${speed}% · ${Math.round(l.bpm * speed / 100)} BPM</span></h4>
      <input type="range" class="jr-range" min="50" max="${lib ? 150 : 100}" step="5" value="${speed}" oninput="journeySetSpeed(this.value)">
      ${rec && rec.bestBpm ? `<p class="jr-rec-line"><i class="fa-solid fa-trophy"></i> Recorde limpo: <b>${rec.bestBpm} BPM</b></p>` : ''}
      <button type="button" class="jr-btn-big full" onclick="journeyStart('wait')"><i class="fa-solid fa-hourglass-half"></i> Modo Espera<small>A pista espera você acertar · até 2★</small></button>
      <button type="button" class="jr-btn-big full alt" onclick="journeyStart('tempo')"><i class="fa-solid fa-${lib ? 'gauge-high' : 'drum'}"></i> ${lib ? 'Modo Agilidade' : 'Modo Ritmo'}<small>${lib ? 'Metrônomo · ≥ 90% sobe +5% de velocidade' : 'Com metrônomo, no tempo · até 3★'}</small></button>
      <button type="button" class="jr-btn-ghost full" onclick="journeyStart('demo')"><i class="fa-solid fa-eye"></i> Ver demonstração</button>
    </aside>
  </div>`;
}

let introShapes = [];
function fretMapSVG(notes) {
  const maxF = Math.max(0, ...notes.map(e => e.f));
  const frets = Math.min(17, Math.max(5, maxF + 1));
  const W = Math.max(420, 70 * frets), H = 150, padL = 48, padT = 16;
  const fw = (W - padL - 10) / frets, sg = (H - padT * 2) / 5;
  const y = s => padT + (5 - s) * sg;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect x="${padL}" y="${padT - 6}" width="${W - padL - 10}" height="${H - padT * 2 + 12}" rx="6" fill="rgba(255,255,255,0.03)"/>`;
  s += `<line x1="${padL}" y1="${padT - 6}" x2="${padL}" y2="${H - padT + 6}" stroke="#f0f0f5" stroke-width="5"/>`;
  for (let f = 1; f <= frets; f++) {
    const x = padL + f * fw;
    s += `<line x1="${x}" y1="${padT - 6}" x2="${x}" y2="${H - padT + 6}" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>`;
    s += `<text x="${x - fw / 2}" y="${H - 1}" fill="#8e8e99" font-size="10" text-anchor="middle">${f}</text>`;
  }
  [3, 5, 7, 9, 12, 15].filter(f => f <= frets).forEach(f => { s += `<circle cx="${padL + (f - 0.5) * fw}" cy="${H / 2}" r="4" fill="rgba(255,255,255,0.12)"/>`; });
  for (let i = 0; i < 6; i++) {
    s += `<line x1="${padL}" y1="${y(i)}" x2="${W - 10}" y2="${y(i)}" stroke="${STRING_COLORS[i]}" stroke-opacity="0.55" stroke-width="${1 + (5 - i) * 0.35}"/>`;
    s += `<text x="12" y="${y(i) + 4}" fill="${STRING_COLORS[i]}" font-size="12" font-weight="700" text-anchor="middle">${stringShort(i)}</text>`;
  }
  notes.forEach(e => {
    const cx = e.f === 0 ? padL - 18 : padL + (e.f - 0.5) * fw;
    if (e.f === 0) {
      s += `<circle cx="${cx}" cy="${y(e.s)}" r="9" fill="none" stroke="${STRING_COLORS[e.s]}" stroke-width="2.5"/>`;
    } else {
      s += `<circle cx="${cx}" cy="${y(e.s)}" r="11" fill="${STRING_COLORS[e.s]}"/>`;
      s += `<text x="${cx}" y="${y(e.s) + 4}" fill="#0d0d0f" font-size="11" font-weight="800" text-anchor="middle">${e.finger || ''}</text>`;
    }
  });
  return s + '</svg>';
}

// ==========================================================================
// TELA 3: Player (pista de notas)
// ==========================================================================
const LEAD_IN = 4; // batidas de contagem
let P = null; // estado do player

function startLesson(mode) {
  const l = currentLesson;
  if (!l) return;
  stopPlayer();
  let t = 0;
  const events = l.events.map(e => { const ev = Object.assign({}, e, { t, state: null }); t += e.dur; return ev; });
  P = {
    mode, lesson: l, events, idx: 0, beat: -LEAD_IN, lastTs: null, raf: null,
    bpm: Math.round(l.bpm * (mode === 'demo' ? 100 : lessonSpeed(l)) / 100),
    endBeat: t + 1, mistakes: 0, hits: 0, paused: false, lastClickBeat: -LEAD_IN - 1,
    flash: null, detected: '', level: 0,
    midiRecent: []
  };
  renderPlayerShell();
  prepareInput().then(ok => {
    if (!P) return;
    if (!ok && P.mode !== 'demo') { settings.input = 'tap'; saveSettings(); updateInputBadge(); }
    P.raf = requestAnimationFrame(tick);
  });
}

async function prepareInput() {
  if (!P || P.mode === 'demo') return true;
  const A = window.GPAudio;
  if (!A) return false;
  A.getContext();
  if (settings.input === 'mic') {
    return window.GPListener ? await window.GPListener.start('journey') : false;
  }
  if (settings.input === 'midi') {
    return await A.connectMidi();
  }
  return true;
}

function renderPlayerShell() {
  const r = root();
  const l = P.lesson;
  const modeName = { wait: 'Modo Espera', tempo: 'Modo Ritmo', demo: 'Demonstração' }[P.mode];
  r.innerHTML = `
  <div class="jr-topbar">
    <button type="button" class="jr-back" onclick="journeyExitPlayer()"><i class="fa-solid fa-xmark"></i> Sair</button>
    <div class="jr-progress"><div id="jr-prog-fill"></div></div>
    <span class="jr-mode-tag">${modeName} · ${P.bpm} BPM</span>
  </div>
  <div class="jr-player">
    <div class="jr-highway-wrap" id="jr-highway-wrap">
      <canvas id="jr-highway"></canvas>
      <div class="jr-flash" id="jr-flash"></div>
    </div>
    <div class="jr-target" id="jr-target"></div>
  </div>
  <div class="jr-controls">
    <span class="jr-input-badge" id="jr-input-badge"></span>
    <div class="jr-meter" title="Nível do sinal"><div id="jr-meter-fill"></div></div>
    <span class="jr-detected" id="jr-detected">—</span>
    <div class="jr-controls-right">
      <button type="button" class="jr-btn-ghost" id="jr-tap-btn" onclick="journeyTap()"><i class="fa-solid fa-hand-pointer"></i> Toquei! <kbd>Espaço</kbd></button>
      <button type="button" class="jr-btn-ghost" onclick="journeyTogglePause()" id="jr-pause-btn"><i class="fa-solid fa-pause"></i> Pausar</button>
      <button type="button" class="jr-btn-ghost" onclick="journeyStart('${P.mode}')"><i class="fa-solid fa-rotate-right"></i> Reiniciar</button>
    </div>
  </div>
  ${settings.input === 'mic' && P.mode !== 'demo' ? '<div id="jr-diag"></div>' : ''}`;
  if (window.GPListener) window.GPListener.mountDiagPanel(document.getElementById('jr-diag'), 'journey', 4);
  updateInputBadge();
  renderTarget();
}

function updateInputBadge() {
  const b = document.getElementById('jr-input-badge');
  if (!b || !P) return;
  const map = { mic: '<i class="fa-solid fa-microphone"></i> Microfone', midi: '<i class="fa-solid fa-plug"></i> MIDI', tap: '<i class="fa-solid fa-hand-pointer"></i> Toque' };
  b.innerHTML = P.mode === 'demo' ? '<i class="fa-solid fa-eye"></i> Demonstração' : map[settings.input];
  const tapBtn = document.getElementById('jr-tap-btn');
  if (tapBtn) tapBtn.style.display = (P.mode !== 'demo' && settings.input === 'tap') ? '' : 'none';
}

function currentEvent() { return P && P.idx < P.events.length ? P.events[P.idx] : null; }

function renderTarget() {
  if (P && P.mode !== 'demo') syncExpectation();
  const el = document.getElementById('jr-target');
  if (!el || !P) return;
  const ev = currentEvent();
  if (!ev) { el.innerHTML = ''; return; }
  const following = P.events[P.idx + 1];
  const nextTxt = following ? (following.type === 'chord' ? chordName(evChord(following)) : NOTE_PT[NOTE_NAMES[midiOf(following) % 12]]) : 'fim';
  if (ev.type === 'chord') {
    const ch = evChord(ev);
    const nStr = ch ? ch.frets.filter(f => f >= 0).length : 0;
    el.innerHTML = `<span class="jr-eyebrow">${nStr <= 3 ? 'Toque as notas juntas' : 'Toque o acorde'}</span><h3>${esc(chordName(ch))}</h3>
      <div class="jr-target-diagram">${ch && window.GPAudio ? window.GPAudio.chordSVG(ch.display || ch) : ''}</div>
      <small class="jr-next">Depois: <b>${esc(nextTxt)}</b></small>`;
  } else {
    const midi = midiOf(ev);
    el.innerHTML = `<span class="jr-eyebrow">Toque a nota</span><h3 style="color:${STRING_COLORS[ev.s]}">${NOTE_PT[NOTE_NAMES[midi % 12]]}</h3>
      <ul class="jr-target-list">
        <li><i class="fa-solid fa-grip-lines"></i> ${stringLabel(ev.s)}</li>
        <li><i class="fa-solid fa-hashtag"></i> ${ev.f === 0 ? 'Corda solta' : 'Casa ' + ev.f}</li>
        ${ev.finger ? `<li><i class="fa-solid fa-hand"></i> Dedo ${ev.finger} (${FINGER_NAMES[ev.finger]})</li>` : ''}
        ${ev.legato ? `<li class="jr-legato"><i class="fa-solid fa-link"></i> Ligado: ${ev.tech && ev.tech.p ? 'pull-off' : ev.tech && ev.tech.slide ? 'slide' : 'hammer-on'}, sem palhetar</li>` : ''}
        ${ev.hint ? `<li class="jr-hint-li"><i class="fa-solid fa-lightbulb"></i> ${esc(ev.hint)}</li>` : ''}
      </ul>
      <small class="jr-next">Depois: <b>${esc(nextTxt)}</b></small>`;
  }
}

// ---------- loop principal ----------
function tick(ts) {
  if (!P) return;
  const sec = document.getElementById('jornada');
  if (sec && !sec.classList.contains('active')) { P.paused = true; updatePauseBtn(); }
  const dt = P.lastTs == null ? 0 : Math.min(0.1, (ts - P.lastTs) / 1000);
  P.lastTs = ts;

  if (!P.paused) {
    const prevBeat = P.beat;
    P.beat += dt * P.bpm / 60;
    const ev = currentEvent();

    if (P.mode === 'wait' && ev && P.beat > ev.t) P.beat = ev.t; // a pista espera o aluno

    if (P.mode === 'demo' && ev && P.beat >= ev.t) { playEventSound(ev); registerHit(); }

    if (P.mode === 'tempo') {
      while (currentEvent() && P.beat > currentEvent().t + hitWindow()) {
        currentEvent().state = 'miss';
        showFlash('miss', 'Passou!');
        P.idx++;
        renderTarget();
      }
    }

    // metrônomo (contagem + modo ritmo)
    if (P.mode !== 'wait' || P.beat < 0) {
      const b = Math.floor(P.beat);
      if (b > Math.floor(prevBeat) && b !== P.lastClickBeat && P.beat < P.endBeat - 1) {
        P.lastClickBeat = b;
        if (P.mode !== 'demo' || b < 0) window.GPAudio && window.GPAudio.click(((b % 4) + 4) % 4 === 0);
      }
    }

    if (!currentEvent() && P.beat >= (P.events[P.events.length - 1].t + 1)) {
      draw();
      finishLesson();
      return;
    }
  }

  draw();
  P.raf = requestAnimationFrame(tick);
}

function hitWindow() { return 0.5; }

// Aceita a entrada se a nota-alvo está "chegando" na linha
// atBeat = batida em que o ATAQUE da corda aconteceu (não quando a análise terminou)
function canJudge(ev, atBeat) {
  const b = atBeat == null ? P.beat : atBeat;
  if (!ev || P.paused || b < -0.5) return false;
  if (P.mode === 'tempo') return Math.abs(b - ev.t) <= hitWindow();
  return b >= ev.t - 1.5;
}

// converte o instante do ataque (relógio de áudio) para a batida da pista
function beatAt(t0) {
  const ctx = window.GPAudio && window.GPAudio.getContext();
  if (!P || !ctx || P.mode !== 'tempo' || t0 == null) return P ? P.beat : 0;
  return P.beat - Math.max(0, ctx.currentTime - t0) * P.bpm / 60;
}

function registerHit() {
  const ev = currentEvent();
  if (!ev) return;
  ev.state = 'hit';
  ev.hitAt = performance.now();
  P.hits++;
  P.idx++;
  showFlash('hit', ['Boa!', 'Isso!', 'Perfeito!', 'Mandou bem!'][P.hits % 4]);
  renderTarget();
  const fill = document.getElementById('jr-prog-fill');
  if (fill) fill.style.width = `${(P.idx / P.events.length) * 100}%`;
}

function registerWrong(label) {
  if (P.mode === 'wait') P.mistakes++;
  const ev = currentEvent();
  if (ev) ev.wrongAt = performance.now();
  showFlash('miss', label);
}

function showFlash(kind, text) {
  const el = document.getElementById('jr-flash');
  if (!el) return;
  el.className = `jr-flash ${kind}`;
  el.textContent = text;
  void el.offsetWidth;
  el.classList.add('show');
}

function playEventSound(ev) {
  const A = window.GPAudio;
  if (!A) return;
  if (ev.type === 'chord') playShape(evChord(ev));
  else playMidiNote(midiOf(ev), Math.max(0.6, ev.dur * 60 / P.bpm + 0.3));
}

// ---------- entradas ----------
function setDetected(html, kind) {
  const det = document.getElementById('jr-detected');
  if (!det) return;
  det.innerHTML = html;
  det.className = `jr-detected ${kind || ''}`;
}

function onNoteInput(midi, atBeat) {
  const ev = currentEvent();
  if (!P) return;
  if (settings.input !== 'mic') setDetected(`<i class="fa-solid fa-music"></i> ${noteLabel(midi)}`, 'ok');
  if (!ev || ev.type !== 'note' || !canJudge(ev, atBeat)) return;
  const target = midiOf(ev);
  const ok = window.GPListener ? window.GPListener.matches(midi, target) : midi === target;
  if (ok) registerHit();
  else {
    const heard = NOTE_PT[NOTE_NAMES[midi % 12]];
    const near = [target, target + 12].some(t => Math.abs(midi - t) === 1);
    if (ev.f === 0 && near) {
      registerWrong(`Ouvi ${heard} — corda desafinada?`);
      setDetected(`<i class="fa-solid fa-triangle-exclamation"></i> Ouvi ${heard}. Se você tocou a ${stringLabel(ev.s)} solta, ela está ~1 semitom fora: use <b>Afinar e testar microfone</b> e clique na corda.`, 'warn');
    } else registerWrong(`Ouvi ${heard}`);
  }
}

function onChordInput(ok, atBeat) {
  const ev = currentEvent();
  if (!ev || ev.type !== 'chord' || !canJudge(ev, atBeat)) return;
  if (ok) registerHit();
  else registerWrong('Confira os dedos');
}

function tap() {
  if (!P || P.mode === 'demo' || settings.input !== 'tap') return;
  const ev = currentEvent();
  if (!ev || !canJudge(ev)) return;
  playEventSound(ev);
  registerHit();
}

window.addEventListener('keydown', e => {
  if (!P) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.code === 'Space') { e.preventDefault(); tap(); }
  if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
});

window.addEventListener('gp:midi', e => {
  if (!P || P.mode === 'demo' || settings.input !== 'midi' || !e.detail.on) return;
  const ev = currentEvent();
  const now = performance.now();
  P.midiRecent = P.midiRecent.filter(x => now - x.t < 450);
  P.midiRecent.push({ note: e.detail.note, t: now });
  if (ev && ev.type === 'chord') {
    const ch = evChord(ev);
    const pcs = new Set(P.midiRecent.map(x => x.note % 12));
    const tun = (ch && ch.tuning) || tuningOf();
    const need = ch ? [...new Set(ch.frets.map((f, s) => f >= 0 ? (tun[s] + f) % 12 : null).filter(x => x != null))] : [];
    if (need.every(pc => pcs.has(pc))) { P.midiRecent = []; onChordInput(true); }
  } else {
    onNoteInput(e.detail.note);
  }
});

// ---------- microfone: eventos do StringListener (js/string-listener.js) ----------
function syncExpectation() {
  const GL = window.GPListener;
  if (!GL) return;
  const ev = P && currentEvent();
  if (!ev) GL.clearExpectation();
  else if (ev.type === 'chord') GL.expectChord(evChord(ev));
  else GL.expectNote(midiOf(ev), { legato: !!ev.legato });
}

function micActive() { return P && P.mode !== 'demo' && settings.input === 'mic'; }

function initListenerHooks() {
  const GL = window.GPListener;
  if (!GL) return;
  const mine = d => !d || !d.owner || d.owner === 'journey';
  GL.on('level', d => {
    if (!mine(d)) return;
    const pct = Math.min(100, Math.round(d.rms * 900));
    const m = document.getElementById('jr-meter-fill');
    if (m) m.style.width = `${pct}%`;
    if (T) tunerLevel(d);
  });
  GL.on('note', d => {
    if (!mine(d)) return;
    if (T) tunerNote(d);
    if (!micActive()) return;
    const c = Math.round(d.cents);
    const tune = Math.abs(c) > 25 ? ` · desafinada: ${c > 0 ? 'afrouxe' : 'aperte'} a tarraxa` : '';
    setDetected(`<i class="fa-solid fa-guitar"></i> ${noteLabel(d.midi)} <small>${c > 0 ? '+' : ''}${c}¢${tune}</small>`, tune ? 'warn' : 'ok');
    onNoteInput(d.midi, beatAt(d.t0));
    if (tune && P) showFlash('hit', `Certo! Mas a corda está ${c > 0 ? '+' : ''}${c}¢ — ${c > 0 ? 'afrouxe' : 'aperte'} a tarraxa`);
  });
  GL.on('chord', d => {
    if (!mine(d) || !micActive()) return;
    setDetected(d.match ? '<i class="fa-solid fa-guitar"></i> acorde reconhecido' : `<i class="fa-solid fa-guitar"></i> acorde diferente${d.heard ? ` (parece ${esc(d.heard)})` : ''}`, d.match ? 'ok' : 'warn');
    onChordInput(d.match, beatAt(d.t0));
  });
  GL.on('reject', d => {
    if (!mine(d)) return;
    if (T) tunerReject(d);
    if (micActive()) setDetected(`<i class="fa-solid fa-ban"></i> ignorado: ${esc(d.reason)}`, 'muted');
  });
  GL.on('pitch', d => { if (mine(d) && T) tunerPitch(d); });
}

// ---------- desenho da pista ----------
function draw() {
  const cv = document.getElementById('jr-highway');
  if (!cv || !P) return;
  const dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (W < 40 || H < 40) return; // aba oculta (ex.: aluno foi para outra aba com a lição pausada)
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);

  const padT = P.events.some(e => e.type === 'chord') ? 48 : 34, padB = 26;
  const gap = (H - padT - padB) / 5;
  const yOf = s => padT + (5 - s) * gap;
  const hitX = Math.max(90, W * 0.2);
  const ppb = Math.max(70, Math.min(130, W / 7)); // pixels por batida
  const xOf = t => hitX + (t - P.beat) * ppb;
  const now = performance.now();

  // compassos
  const firstBeat = Math.floor(P.beat - hitX / ppb);
  const lastBeat = Math.ceil(P.beat + (W - hitX) / ppb);
  for (let b = firstBeat; b <= lastBeat; b++) {
    const x = xOf(b);
    const bar = ((b % 4) + 4) % 4 === 0;
    g.strokeStyle = bar ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)';
    g.lineWidth = bar ? 1.5 : 1;
    g.beginPath(); g.moveTo(x, padT - 14); g.lineTo(x, H - padB + 14); g.stroke();
  }

  // cordas
  for (let s = 0; s < 6; s++) {
    g.strokeStyle = STRING_COLORS[s];
    g.globalAlpha = 0.45;
    g.lineWidth = 1 + (5 - s) * 0.35;
    g.beginPath(); g.moveTo(0, yOf(s)); g.lineTo(W, yOf(s)); g.stroke();
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(13,13,15,0.85)';
    g.fillRect(4, yOf(s) - 9, 22, 18);
    g.fillStyle = STRING_COLORS[s];
    g.font = '700 12px Inter, -apple-system, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(stringShort(s), 15, yOf(s));
  }

  // linha de ataque
  const cur = currentEvent();
  const waiting = P.mode === 'wait' && cur && P.beat >= cur.t - 0.001;
  const pulse = waiting ? 0.5 + 0.5 * Math.sin(now / 180) : 0;
  const grad = g.createLinearGradient(hitX - 30, 0, hitX + 30, 0);
  grad.addColorStop(0, 'rgba(0,198,255,0)');
  grad.addColorStop(0.5, `rgba(0,198,255,${0.18 + pulse * 0.2})`);
  grad.addColorStop(1, 'rgba(0,198,255,0)');
  g.fillStyle = grad;
  g.fillRect(hitX - 30, padT - 18, 60, H - padT - padB + 36);
  g.strokeStyle = '#00c6ff';
  g.lineWidth = 3;
  g.shadowColor = 'rgba(0,198,255,0.9)'; g.shadowBlur = 12;
  g.beginPath(); g.moveTo(hitX, padT - 18); g.lineTo(hitX, H - padB + 18); g.stroke();
  g.shadowBlur = 0;

  // eventos
  P.events.forEach((ev, i) => {
    const x = xOf(ev.t);
    const w = ev.dur * ppb;
    if (x + w < -40 || x > W + 60) return;
    const isCur = i === P.idx;
    const wrongShake = ev.wrongAt && now - ev.wrongAt < 350 ? Math.sin((now - ev.wrongAt) / 25) * 4 : 0;

    if (ev.type === 'note') {
      const y = yOf(ev.s);
      const col = ev.state === 'hit' ? '#30d158' : ev.state === 'miss' ? '#5a5a66' : STRING_COLORS[ev.s];
      // cauda de duração
      g.fillStyle = col; g.globalAlpha = 0.22;
      roundRect(g, x, y - 5, Math.max(0, w - 22), 10, 5); g.fill();
      g.globalAlpha = 1;
      if (isCur) { g.shadowColor = col; g.shadowBlur = 18; }
      g.fillStyle = col;
      g.beginPath(); g.arc(x + wrongShake, y, 16, 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0;
      g.fillStyle = '#0d0d0f';
      g.font = '800 15px Inter, -apple-system, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ev.state === 'hit' ? '✓' : String(ev.f), x + wrongShake, y + 1);
      if (ev.finger && ev.state !== 'hit') {
        g.fillStyle = 'rgba(240,240,245,0.75)';
        g.font = '600 10px Inter, -apple-system, sans-serif';
        g.fillText(`d${ev.finger}`, x + wrongShake, y + 26 > H - 6 ? y - 26 : y + 26);
      }
      if (ev.state === 'hit' && ev.hitAt && now - ev.hitAt < 400) {
        const k = (now - ev.hitAt) / 400;
        g.strokeStyle = `rgba(48,209,88,${1 - k})`; g.lineWidth = 3;
        g.beginPath(); g.arc(x, y, 16 + k * 22, 0, Math.PI * 2); g.stroke();
      }
    } else {
      const ch = evChord(ev);
      const top = padT - 14, bot = H - padB + 14;
      const col = ev.state === 'hit' ? '#30d158' : ev.state === 'miss' ? '#5a5a66' : '#007aff';
      g.fillStyle = col; g.globalAlpha = 0.14;
      const pw = Math.max(24, Math.min(40, w - 4)), half = pw / 2; // formas próximas (semicolcheias) ficam mais estreitas
      roundRect(g, x - half + wrongShake, top, Math.max(pw, w - 6), bot - top, 12); g.fill();
      g.globalAlpha = 1;
      if (isCur) { g.shadowColor = col; g.shadowBlur = 18; }
      g.strokeStyle = col; g.lineWidth = 2.5;
      roundRect(g, x - half + wrongShake, top, pw, bot - top, 12); g.stroke();
      g.shadowBlur = 0;
      if (ch) {
        ch.frets.forEach((f, s) => {
          const y = yOf(s);
          g.textAlign = 'center'; g.textBaseline = 'middle';
          if (f < 0) {
            g.fillStyle = 'rgba(255,255,255,0.35)'; g.font = '700 12px Inter, sans-serif';
            g.fillText('×', x + wrongShake, y);
          } else {
            g.fillStyle = ev.state === 'hit' ? '#30d158' : STRING_COLORS[s];
            g.beginPath(); g.arc(x + wrongShake, y, Math.min(10, half - 1), 0, Math.PI * 2); g.fill();
            g.fillStyle = '#0d0d0f'; g.font = '800 11px Inter, sans-serif';
            g.fillText(String(f), x + wrongShake, y + 0.5);
          }
        });
        g.fillStyle = '#f0f0f5';
        const narrow = w < 50;
        g.font = `800 ${narrow ? 11 : 14}px Inter, -apple-system, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        // rótulos de formas muito próximas alternam de altura para não se sobreporem
        const lift = narrow && i % 2 ? 13 : 0;
        g.fillText(chordName(ch), x + wrongShake, Math.max(11, top - 4 - lift));
      }
    }
  });

  // contagem regressiva
  if (P.beat < 0) {
    const k = Math.ceil(-P.beat);
    g.fillStyle = 'rgba(13,13,15,0.55)';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#f0f0f5';
    g.font = '800 64px Inter, -apple-system, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(k), W / 2, H / 2);
    g.font = '600 14px Inter, -apple-system, sans-serif';
    g.fillStyle = '#8e8e99';
    g.fillText(P.mode === 'wait' ? 'A pista para e espera você em cada nota' : 'Prepare-se…', W / 2, H / 2 + 46);
  }
  if (P.paused && P.beat >= 0) {
    g.fillStyle = 'rgba(13,13,15,0.6)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f0f0f5'; g.font = '800 28px Inter, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Pausado', W / 2, H / 2);
  }
}

function roundRect(g, x, y, w, h, r) {
  w = Math.max(0, w); h = Math.max(0, h);
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// ---------- controles ----------
function togglePause() {
  if (!P) return;
  P.paused = !P.paused;
  P.lastTs = null;
  updatePauseBtn();
}
function updatePauseBtn() {
  const b = document.getElementById('jr-pause-btn');
  if (b && P) b.innerHTML = P.paused ? '<i class="fa-solid fa-play"></i> Continuar' : '<i class="fa-solid fa-pause"></i> Pausar';
}
function stopPlayer() {
  if (P && P.raf) cancelAnimationFrame(P.raf);
  if (P && window.GPListener && !T && window.GPListener.getOwner() === 'journey') { window.GPListener.stop('journey'); window.GPListener.clearExpectation(); }
  P = null;
}

// ==========================================================================
// TELA: Afinador & teste do microfone (calibração)
// ==========================================================================
const OPEN_NAMES = ['Mi (E2)', 'Lá (A2)', 'Ré (D3)', 'Sol (G3)', 'Si (B3)', 'Mi (E4)'];
let T = null; // estado do afinador

async function openTuner(after) {
  stopPlayer();
  T = { after: after || null, strings: [null, null, null, null, null, null], accepted: 0, rejected: 0, log: [], startedAt: performance.now(), loud: 0, smooth: null };
  renderTuner();
  if (window.GPListener) window.GPListener.mountDiagPanel(document.getElementById('tn-diag'), 'journey', 4);
  const GL = window.GPListener;
  const ok = GL ? await GL.start('journey') : false;
  if (!T) return;
  if (!ok) {
    const n = document.getElementById('tn-note');
    if (n) n.textContent = 'Sem microfone';
    const st = document.getElementById('tn-status');
    if (st) st.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Não foi possível acessar o microfone. Verifique a permissão do navegador (ícone de cadeado na barra de endereço).';
    return;
  }
  GL.clearExpectation();
  GL.setTuningCents(0);
  GL.setAdaptTuning(false);
  GL.setTunerMode(true);
  GL.setContinuousPitch(true);
}

function closeTuner(done) {
  const GL = window.GPListener;
  if (GL) { GL.setContinuousPitch(false); GL.setAdaptTuning(true); GL.setTunerMode(false); GL.stop('journey'); }
  const after = T ? T.after : null;
  T = null;
  if (done) { settings.calibrated = true; saveSettings(); }
  if (after && done) startLesson(after);
  else if (currentLesson) renderIntro();
  else renderHome();
}

function renderTuner() {
  const r = root();
  if (!r) return;
  r.innerHTML = `
  <div class="jr-topbar">
    <button type="button" class="jr-back" onclick="journeyCloseTuner(false)"><i class="fa-solid fa-arrow-left"></i> Voltar</button>
  </div>
  <div class="jr-intro jr-tuner">
    <div class="jr-intro-main">
      <span class="jr-eyebrow">Microfone · Afinação</span>
      <h2>Afine e teste o microfone</h2>
      <p class="jr-intro-text">Toque cada <b>corda solta</b>, uma de cada vez, e deixe soar. O marcador fica verde quando a corda está afinada. <b>Corda muito desafinada?</b> Clique nela abaixo para afiná-la sozinha: o afinador mostra o desvio mesmo que ela esteja soando como outra nota.</p>
      <div class="tn-display">
        <div class="tn-note" id="tn-note">—</div>
        <div class="tn-cents" id="tn-cents">toque uma corda</div>
        <div class="tn-scale">
          <span class="tn-zone"></span>
          <span class="tn-center"></span>
          <span class="tn-marker" id="tn-marker"></span>
          <div class="tn-labels"><span>−50¢ · grave (aperte)</span><span>0</span><span>agudo (afrouxe) · +50¢</span></div>
        </div>
      </div>
      <div class="tn-strings">
        ${OPEN_NAMES.map((nm, s) => `<button type="button" class="tn-string" id="tn-s${s}" style="--sc:${STRING_COLORS[s]}" onclick="journeyTunerPick(${s})" title="Afinar só esta corda (mostra o desvio mesmo se estiver muito desafinada)"><b>${STRING_SHORT[s]}</b><small>${nm}</small><span class="tn-st">—</span></button>`).join('')}
      </div>
      <p class="jr-tuner-note" id="tn-status"></p>
    </div>
    <aside class="jr-intro-side">
      <h4>Ruído do ambiente</h4>
      <div class="tn-env"><div class="tn-env-bar"><div id="tn-env-fill"></div></div><span id="tn-env-label">medindo…</span></div>
      <h4>Teste do filtro</h4>
      <p class="tn-help">Fale, cante ou bata palmas perto do microfone: o GuitarPulse deve marcar esses sons como <b>ignorados</b>. Só as cordas contam.</p>
      <div class="tn-counters">
        <div><strong id="tn-acc">0</strong><small>cordas reconhecidas</small></div>
        <div><strong id="tn-rej">0</strong><small>sons ignorados</small></div>
      </div>
      <ul class="tn-log" id="tn-log"></ul>
      <div id="tn-diag"></div>
      <div class="jr-mic-tip hidden" id="tn-mac"><i class="fa-brands fa-apple"></i> <b>Captando som mas nenhuma corda?</b> No Mac, clique no ícone laranja do microfone na barra de menus e mude o "Modo do Microfone" para <b>Padrão</b>. O "Isolamento de Voz" apaga o som do violão.</div>
      <button type="button" class="jr-btn-big full" onclick="journeyCloseTuner(true)" data-x=""><i class="fa-solid fa-check"></i> ${T && T.after ? 'Concluir e começar a lição' : 'Concluir'}<small id="tn-done-hint">recomendado: as 6 cordas verdes</small></button>
    </aside>
  </div>`;
}

function nearestOpenString(freq) {
  const mf = 69 + 12 * Math.log2(freq / 440);
  let best = 0;
  for (let s = 1; s < 6; s++) if (Math.abs(mf - BASE_MIDI[s]) < Math.abs(mf - BASE_MIDI[best])) best = s;
  return { s: best, cents: (mf - BASE_MIDI[best]) * 100, mf };
}

function tunerPitch(d) {
  if (!T) return;
  const noteEl = document.getElementById('tn-note');
  const centsEl = document.getElementById('tn-cents');
  const marker = document.getElementById('tn-marker');
  if (!noteEl || !d) return;
  // o ponteiro só segue o som de uma corda já validada (voz/ruído não movem o afinador)
  if (!T.lock || performance.now() > T.lock.until) return;
  const mfNow = 69 + 12 * Math.log2(d.freq / 440);
  if (Math.abs(mfNow - T.lock.mf) > 0.6) return;
  T.lock.until = performance.now() + 1500;
  const ns = nearestOpenString(d.freq);
  let label, cents;
  if (T.target != null) {
    // corda escolhida: desvio em relação a ela (inclusive leitura uma oitava acima, comum em microfone pequeno)
    cents = devFromString(ns.mf, T.target);
    label = `${STRING_SHORT[T.target]} · ${OPEN_NAMES[T.target]}`;
  } else if (Math.abs(ns.cents) <= 150) { label = `${STRING_SHORT[ns.s]} · ${OPEN_NAMES[ns.s]}`; cents = ns.cents; }
  else { const m = Math.round(ns.mf); label = noteLabel(m); cents = (ns.mf - m) * 100; }
  T.smooth = T.smooth == null ? cents : T.smooth * 0.7 + cents * 0.3;
  const c = Math.max(-50, Math.min(50, T.smooth));
  const inTune = Math.abs(T.smooth) <= 5;
  noteEl.textContent = label;
  noteEl.className = `tn-note ${inTune ? 'ok' : ''}`;
  const sm = Math.round(T.smooth);
  const far = Math.abs(sm) > 50 ? ` (≈ ${(Math.abs(sm) / 100).toFixed(1).replace('.', ',')} semitom) — ${sm > 0 ? 'afrouxe' : 'aperte'} bastante, devagar` : '';
  centsEl.textContent = T.target == null && Math.abs(cents) > 150 ? `${noteLabel(Math.round(ns.mf))}: clique na corda que você está tocando para ver quanto ajustar`
    : `${sm > 0 ? '+' : ''}${sm} cents ${inTune ? '· afinada ✓' : far || (T.smooth < 0 ? '· aperte a tarraxa' : '· afrouxe a tarraxa')}`;
  if (marker) { marker.style.left = `${50 + c}%`; marker.classList.toggle('ok', inTune); }
}

function tunerNote(d) {
  if (!T) return;
  T.accepted++;
  T.lock = { mf: 69 + 12 * Math.log2(d.freq / 440), until: performance.now() + 1500 };
  T.smooth = null;
  tunerPitch({ freq: d.freq });
  const mfNote = 69 + 12 * Math.log2(d.freq / 440);
  let s, c;
  if (T.target != null) { s = T.target; c = Math.round(devFromString(mfNote, s)); }
  else {
    s = BASE_MIDI.indexOf(d.midi);
    if (s < 0) s = BASE_MIDI.indexOf(d.midi - 12);
    if (s < 0) s = BASE_MIDI.indexOf(d.midi + 12); // erro de oitava comum em microfones pequenos
    c = Math.round(d.cents);
  }
  if (s >= 0) {
    T.strings[s] = Math.abs(c) <= 12 ? 'ok' : c < 0 ? 'flat' : 'sharp';
    const el = document.getElementById(`tn-s${s}`);
    if (el) {
      el.className = `tn-string ${T.strings[s]}`;
      el.querySelector('.tn-st').textContent = T.strings[s] === 'ok' ? '✓ afinada' : T.strings[s] === 'flat' ? `${c}¢ ↑ aperte` : `+${c}¢ ↓ afrouxe`;
    }
  }
  tunerLog(`<i class="fa-solid fa-guitar"></i> ${noteLabel(d.midi)} <small>${c > 0 ? '+' : ''}${c}¢</small>`, 'ok');
  const okCount = T.strings.filter(x => x === 'ok').length;
  const hint = document.getElementById('tn-done-hint');
  if (hint) hint.textContent = okCount === 6 ? 'tudo afinado! 🎉' : `${okCount}/6 cordas afinadas`;
}

// desvio (cents) em relação à corda s, considerando leitura uma oitava acima/abaixo
function devFromString(mf, s) {
  const opts = [BASE_MIDI[s], BASE_MIDI[s] + 12, BASE_MIDI[s] - 12];
  const best = opts.reduce((a, b) => Math.abs(mf - b) < Math.abs(mf - a) ? b : a);
  return (mf - best) * 100;
}

function tunerReject(d) {
  if (!T) return;
  T.rejected++;
  tunerLog(`<i class="fa-solid fa-ban"></i> ignorado: ${esc(d.reason)}`, 'muted');
}

function tunerLog(html, kind) {
  T.log.unshift({ html, kind });
  T.log = T.log.slice(0, 6);
  const ul = document.getElementById('tn-log');
  if (ul) ul.innerHTML = T.log.map(x => `<li class="${x.kind}">${x.html}</li>`).join('');
  const a = document.getElementById('tn-acc'); if (a) a.textContent = T.accepted;
  const rj = document.getElementById('tn-rej'); if (rj) rj.textContent = T.rejected;
}

function tunerLevel(d) {
  if (!T) return;
  const fill = document.getElementById('tn-env-fill');
  const label = document.getElementById('tn-env-label');
  const nPct = Math.min(100, Math.round(d.noise * 2500));
  if (fill) { fill.style.width = `${nPct}%`; fill.style.background = d.noise < 0.003 ? '#30d158' : d.noise < 0.01 ? '#ffd60a' : '#ff453a'; }
  if (label && performance.now() - T.startedAt > 1200) label.textContent = d.noise < 0.003 ? 'silencioso ✓' : d.noise < 0.01 ? 'algum ruído' : 'barulhento: afaste-se de ventiladores/TV';
  if (d.rms > d.noise * 8 && d.rms > 0.004) T.loud++;
  if (T.accepted === 0 && T.loud > 90 && performance.now() - T.startedAt > 8000) {
    const mac = document.getElementById('tn-mac');
    if (mac) mac.classList.remove('hidden');
  }
}

// ==========================================================================
// TELA 4: Resultado
// ==========================================================================
function finishLesson() {
  const l = P.lesson;
  const total = P.events.length;
  let acc, stars;
  if (P.mode === 'wait') {
    acc = total / (total + P.mistakes);
    stars = acc >= 0.85 ? 2 : 1;
  } else if (P.mode === 'tempo') {
    acc = P.hits / total;
    stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.5 ? 1 : 0;
  } else {
    acc = 1; stars = 0;
  }
  const mode = P.mode;
  const bpm = P.bpm;
  stopPlayer();

  let gained = 0;
  const lib = isLib(l);
  const rec = lib ? libRec(l) : null;
  const prev = lessonStars(l);
  let speedMsg = '', newRecord = false;
  if (lib && mode === 'tempo') {
    if (acc >= 0.9) {
      if (bpm > rec.bestBpm) { rec.bestBpm = bpm; newRecord = true; }
      if (rec.speed < 150) { rec.speed = Math.min(150, rec.speed + 5); speedMsg = `Velocidade sobe para <b>${rec.speed}%</b> (${Math.round(l.bpm * rec.speed / 100)} BPM).`; }
    } else if (acc < 0.7 && rec.speed > 50) {
      rec.speed = Math.max(50, rec.speed - 5);
      speedMsg = `Vamos consolidar: velocidade ajustada para <b>${rec.speed}%</b> (${Math.round(l.bpm * rec.speed / 100)} BPM).`;
    }
    saveProgress();
  }
  if (mode !== 'demo' && stars > 0) {
    if (stars > prev) {
      gained += (stars - prev) * (lib ? 5 : 10);
      if (lib) rec.stars = stars; else progress.stars[l.id] = stars;
    }
    if (newRecord) gained += 5;
    gained += 5;
    progress.xp += gained;
    registerPractice();
    saveProgress();
    if (window.GPAudio) window.GPAudio.success();
  }
  const idx = ALL_LESSONS.indexOf(l);
  const nxt = lib ? null : ALL_LESSONS[idx + 1];
  const canNext = nxt && isUnlocked(nxt);
  const msg = mode === 'demo' ? 'Agora é sua vez!' :
    stars === 3 ? 'Impecável! 🎉' : stars === 2 ? 'Muito bem!' : stars === 1 ? 'Lição concluída!' : 'Quase lá — tente de novo';
  const hint = speedMsg || (mode === 'wait' && stars >= 1 ? `Toque no <b>${lib ? 'Modo Agilidade' : 'Modo Ritmo'}</b> para conquistar a 3ª estrela.` :
    mode === 'tempo' && stars < 3 ? 'Dica: reduza a velocidade para 70% e suba aos poucos.' : '');

  root().innerHTML = `
  <div class="jr-result">
    <div class="jr-result-stars ${mode === 'demo' ? 'hidden' : ''}">${[0, 1, 2].map(i => `<i class="fa-${i < stars ? 'solid' : 'regular'} fa-star" style="animation-delay:${i * 0.18}s"></i>`).join('')}</div>
    <h2>${msg}</h2>
    <p>${esc(l.title)} · ${mode === 'wait' ? 'Modo Espera' : mode === 'tempo' ? (lib ? 'Modo Agilidade' : 'Modo Ritmo') : 'Demonstração'} · ${bpm} BPM</p>
    ${newRecord ? `<p class="jr-record"><i class="fa-solid fa-trophy"></i> Novo recorde limpo: ${bpm} BPM!</p>` : ''}
    ${mode !== 'demo' ? `<div class="jr-result-grid">
      <div><strong>${Math.round(acc * 100)}%</strong><small>precisão</small></div>
      <div><strong>+${gained}</strong><small>XP</small></div>
      <div><strong>${currentStreak()}</strong><small>${currentStreak() === 1 ? 'dia seguido' : 'dias seguidos'}</small></div>
    </div>` : ''}
    ${hint ? `<p class="jr-hint">${hint}</p>` : ''}
    <div class="jr-result-actions">
      <button type="button" class="jr-btn-ghost" onclick="journeyHome(${lib ? 'true' : ''})"><i class="fa-solid fa-${lib ? 'gauge-high' : 'route'}"></i> ${lib ? 'Agilidade' : 'Jornada'}</button>
      <button type="button" class="jr-btn-ghost" onclick="journeyOpenLesson('${l.id}')"><i class="fa-solid fa-rotate-right"></i> Repetir</button>
      ${lib && mode === 'tempo' ? `<button type="button" class="jr-btn-big" onclick="journeyStart('tempo')"><i class="fa-solid fa-gauge-high"></i> De novo a ${Math.round(l.bpm * rec.speed / 100)} BPM</button>` : ''}
      ${canNext ? `<button type="button" class="jr-btn-big" onclick="journeyOpenLesson('${nxt.id}')">Próxima lição <i class="fa-solid fa-arrow-right"></i></button>` : ''}
    </div>
  </div>`;
}

// ==========================================================================
// Navegação de modos do Treinador
// ==========================================================================
// Compatibilidade: a Jornada virou aba própria (#jornada); o Treinador é só o Laboratório.
function showTrainerView(view) {
  if (typeof window.showTab === 'function') window.showTab(view === 'journey' ? 'jornada' : 'treinador');
}

// Ao voltar para a aba, a Jornada reassume o microfone (Laboratório/Professor podem tê-lo usado)
async function onShow() {
  if (!P || P.mode === 'demo' || settings.input !== 'mic' || !window.GPListener) return;
  await window.GPListener.start('journey');
  syncExpectation();
}

function init() {
  if (!root()) return;
  initListenerHooks();
  renderHome();
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
else init();

// ---------- exportações para handlers inline ----------
window.showTrainerView = showTrainerView;
window.journeyOnShow = onShow;
window.journeyHome = toLib => { if (T) { const GL = window.GPListener; T = null; if (GL) { GL.setContinuousPitch(false); GL.setAdaptTuning(true); GL.setTunerMode(false); GL.stop('journey'); } } currentLesson = null; renderHome();
  if (toLib === true) { const el = document.getElementById('jr-lib-section'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
window.journeyOpenLesson = openLesson;
window.journeyStart = mode => {
  if (mode !== 'demo' && settings.input === 'mic' && !settings.calibrated) openTuner(mode);
  else startLesson(mode);
};
window.journeyOpenTuner = () => openTuner(null);
window.journeyTunerPick = s => {
  if (!T) return;
  T.target = T.target === s ? null : s;
  T.smooth = null;
  document.querySelectorAll('#journey-root .tn-string').forEach((el, i) => el.classList.toggle('picked', i === T.target));
  if (window.GPListener) { if (T.target != null) window.GPListener.expectNote(BASE_MIDI[T.target]); else window.GPListener.clearExpectation(); }
  const st = document.getElementById('tn-status');
  if (st) { st.style.color = '#00c6ff'; st.textContent = T.target != null ? `Afinando só a ${STRING_FULL[T.target]}: toque essa corda solta. Clique de novo para voltar ao modo automático.` : ''; }
};
window.journeyCloseTuner = closeTuner;
window.journeyTap = tap;
window.journeyTogglePause = togglePause;
window.journeyExitPlayer = () => { stopPlayer(); renderIntro(); };
window.journeySetInput = k => { settings.input = k; saveSettings(); renderIntro(); };
window.journeySetSpeed = v => {
  const val = parseInt(v, 10);
  if (currentLesson && isLib(currentLesson)) { libRec(currentLesson).speed = val; saveProgress(); }
  else { settings.speed = val; saveSettings(); }
  const el = document.getElementById('jr-speed-val');
  if (el && currentLesson) el.textContent = `${val}% · ${Math.round(currentLesson.bpm * val / 100)} BPM`;
};
window.journeyPreviewChord = id => playShape(chordById(id));
window.journeyPreviewShape = i => playShape(introShapes[i]);
window.journeyPreviewMidi = m => playMidiNote(m, 1.4);
window.journeyLibFilter = (k, v) => {
  libFilter[k] = v;
  libFilter.limit = 24;
  renderLibrary();
  if (k === 'q') { const inp = document.querySelector('.jr-lib-search'); if (inp) { inp.focus(); inp.setSelectionRange(v.length, v.length); } }
};
window.journeyCopyDiag = async btn => {
  const GL = window.GPListener;
  if (!GL) return;
  const txt = GL.getDiagnostics();
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e2) { /* sem clipboard */ }
    ta.remove();
  }
  if (btn) { const old = btn.innerHTML; btn.innerHTML = ok ? '<i class="fa-solid fa-check"></i> Copiado!' : 'Não foi possível copiar'; setTimeout(() => { btn.innerHTML = old; }, 1800); }
};
window.journeyLibMore = () => { libFilter.limit += 24; renderLibrary(); };
// abre uma lição da biblioteca a partir de qualquer parte do site (ex.: Professor Virtual)
window.journeyOpenLibrary = id => {
  if (typeof window.showTab === 'function') window.showTab('jornada');
  openLesson(id);
  const sec = document.getElementById('jornada');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
window.journeyResetProgress = () => {
  if (!confirm('Zerar todo o progresso da Jornada (estrelas, XP e sequência)?')) return;
  progress = { stars: {}, lib: {}, xp: 0, streak: 0, lastDay: null, daily: { day: null, count: 0 } };
  saveProgress();
  renderHome();
};

})();
