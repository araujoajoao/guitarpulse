/* ==========================================================================
   GuitarPulse — currículo da Jornada (dados)
   4 unidades × 4 lições. Cada evento: n(corda, casa, dedo, duração) ou c(acorde, duração);
   corda 0 = 6ª (Mi grave) … 5 = 1ª (Mi agudo). Usado por js/journey-engine.js.
   Ao criar ou editar uma lição, siga a regra do Professor de Guitarra (AGENTS.md):
   nível pela rubrica e os 4 eixos em tips (direita, esquerda, tecnica, metro).
   ========================================================================== */
(function () {
'use strict';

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

window.GP_DATA = window.GP_DATA || {};
window.GP_DATA.journeyUnits = UNITS;
})();
