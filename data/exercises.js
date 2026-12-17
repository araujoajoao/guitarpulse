/* ==========================================================================
   GuitarPulse — Exercícios técnicos (aba #exercicios, renderizada por js/exercises.js)
   Campos: id (chave do progresso), title, icon, color (cor do ícone), category
   (palhetada / digitacao / acordes / ritmo), level (easy / normal / hard),
   minutes {express, full} (duração conforme o modo do Cronograma), bpm (andamento inicial),
   goalBpm (meta), tab? (id em data/tabs.js), intro [{label, html}], rule? (Regra de Ouro),
   modules? [{title, focus}] (blocos sem tablatura), actions? [{teacher|chord|tab, label}],
   tips [{icon, title, html}] — os 4 eixos do Professor de Guitarra.
   A tablatura de cada exercício vira lição do Treino de Agilidade (js/tab-library.js).
   ========================================================================== */
window.GP_DATA = window.GP_DATA || {};
window.GP_DATA.exerciseCategories = {
  palhetada: { label: 'Palhetada Alternada', icon: 'fa-solid fa-bolt' },
  digitacao: { label: 'Digitação & Agilidade', icon: 'fa-solid fa-hand' },
  acordes: { label: 'Acordes & Trocas', icon: 'fa-solid fa-guitar' },
  ritmo: { label: 'Ritmo & Palm Muting', icon: 'fa-solid fa-drum' }
};
window.GP_DATA.exercises = [
  {
    id: 'ex-1',
    title: 'A Aranha Cromática (Spider 1-2-3-4)',
    icon: 'fa-solid fa-spider', color: '#38bdf8',
    category: 'digitacao', level: 'easy', minutes: { express: 5, full: 10 },
    bpm: 60, goalBpm: 85,
    tab: '1-a-aranha-cromatica-spider-1-2-3-4',
    intro: [{ label: 'Objetivo', html: 'O exercício mais consagrado do mundo para sincronia e independência (Petrucci / Kiko Loureiro). Cada dedo é responsável por uma casa (Dedo 1 na casa 1, 2 na 2, 3 na 3, 4 na 4).' }],
    rule: 'Nunca retire os dedos anteriores ao colocar o próximo! Pouse o dedo 1; mantenha-o no braço ao colocar o 2; mantenha 1 e 2 ao colocar o 3; e assim por diante.',
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Palhetada <strong>alternada estrita</strong> (↓ ↑ ↓ ↑), uma palhetada por nota, inclusive na troca de corda. Movimento curto do pulso, palheta quase paralela à corda.' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Um dedo por casa: <strong>dedo 1 na casa 1 … dedo 4 na casa 4</strong>. Dedos arqueados, pontas logo atrás do traste, polegar no meio das costas do braço. Na descida (4-3-2-1) os dedos já estão posicionados: só levante o de cima.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'Todas as notas com o mesmo volume e duração, sem trastejar. Uma nota termina exatamente quando a próxima começa (sem sobrepor nem deixar buracos).' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'Comece a <strong>60 BPM</strong> com 2 notas por clique. Três voltas limpas seguidas → suba 5 BPM. Meta: <strong>85 BPM</strong>.' }
    ]
  },
  {
    id: 'ex-2',
    title: 'Palhetada Alternada Estrita em 6 Cordas (Down-Up)',
    icon: 'fa-solid fa-bolt', color: '#f59e0b',
    category: 'palhetada', level: 'easy', minutes: { express: 5, full: 10 },
    bpm: 70, goalBpm: 100,
    tab: '2-palhetada-alternada-estrita-em-6-cordas-down-u',
    intro: [{ label: 'Como executar', html: 'Alterne rigorosamente o sentido da palheta (↓ baixo, ↑ cima) para cada nota tocada. Nunca dê dois toques seguidos para baixo. Mantenha o pulso relaxado.' }],
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Quatro palhetadas por corda (↓ ↑ ↓ ↑) e troca de corda sempre começando para baixo. O movimento vem do <strong>pulso</strong>, não do cotovelo; apoie levemente a lateral da mão na ponte.' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Só cordas soltas: deixe a mão esquerda relaxada e use-a para <strong>abafar</strong> de leve as cordas que já tocou, para não embolar o som.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'As palhetadas para cima costumam sair mais fracas: iguale o volume do ↑ com o ↓. Palheta pegando só a pontinha da corda.' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'Comece a <strong>70 BPM</strong> em colcheias (2 palhetadas por clique). Suba 5 BPM a cada minuto limpo. Meta: <strong>100 BPM</strong>.' }
    ]
  },
  {
    id: 'ex-3',
    title: 'Pulo de Cordas & Precisão Espacial (Come As You Are Intro)',
    icon: 'fa-solid fa-water', color: '#06b6d4',
    category: 'palhetada', level: 'easy', minutes: { express: 5, full: 10 },
    bpm: 80, goalBpm: 120,
    tab: 'come-as-you-are-nirvana',
    intro: [{ label: 'Foco Motor', html: 'Alternar com precisão cirúrgica entre a 6ª e a 5ª cordas sem olhar para a mão da palheta. Domine a localização espacial das cordas.' }],
    actions: [{ teacher: 2, label: 'Praticar no Professor Virtual' }],
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Palhetada alternada; no pulo da 6ª para a 5ª corda desloque o antebraço inteiro, sem “pescar” a corda com o pulso. Olhe para a mão esquerda, não para a palheta.' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Casa 1 com o <strong>dedo 1</strong> e casa 2 com o <strong>dedo 2</strong>; deixe os dedos pairando bem perto das cordas entre uma nota e outra.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'Notas separadas e iguais. A corda solta que já tocou deve parar quando a próxima soa: encoste a palma da mão direita de leve se ela sobrar.' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'Comece a <strong>80 BPM</strong>, uma nota por clique. Meta: <strong>120 BPM</strong>, o andamento original da música.' }
    ]
  },
  {
    id: 'ex-4',
    title: 'Independência dos 4 Dedos (Padrão 1-3-2-4)',
    icon: 'fa-solid fa-hand', color: '#a78bfa',
    category: 'digitacao', level: 'normal', minutes: { express: 5, full: 10 },
    bpm: 65, goalBpm: 90,
    tab: '4-independencia-dos-4-dedos-padrao-1-3-2-4',
    intro: [{ label: 'Mão Esquerda', html: 'Treino clássico de Troy Stetina. Quebra o vício de movimentar os dedos 3 e 4 juntos em bloco, fortalecendo a independência individual de cada tendão.' }],
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Palhetada alternada estrita (↓ ↑ ↓ ↑) em todas as notas, mantendo o mesmo padrão ao trocar de corda.' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Ordem <strong>1-3-2-4</strong>: dedo 1 na casa 1, dedo 3 na casa 3, dedo 2 na casa 2, dedo 4 na casa 4. O dedo 3 não pode puxar o 4 junto: deixe o 4 parado sobre a casa até a vez dele.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'Mais lento que a Aranha: a dificuldade é a ordem, não a velocidade. Se sentir tensão no antebraço, pare e solte a mão.' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'Comece a <strong>65 BPM</strong> com 2 notas por clique. Suba 5 BPM só quando a ordem sair sem pensar. Meta: <strong>90 BPM</strong>.' }
    ]
  },
  {
    id: 'ex-5',
    title: "Ligados Fluidos (Hammer-on 'h' & Pull-off 'p')",
    icon: 'fa-solid fa-link', color: '#ec4899',
    category: 'digitacao', level: 'normal', minutes: { express: 5, full: 10 },
    bpm: 75, goalBpm: 100,
    tab: '5-ligados-fluidos-hammer-on-h-pull-off-p',
    intro: [{ label: 'Técnica', html: 'No <strong>Hammer-on</strong>, bata a ponta do dedo com firmeza como um martelo. No <strong>Pull-off</strong>, dê um leve "beliscão" para baixo ao soltar para fazer a nota soada vibrar sem nova palhetada.' }],
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Só a <strong>primeira nota</strong> de cada ligado é palhetada; as seguintes saem da mão esquerda. Abafe as cordas que não estão em uso.' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Casas 5→7: <strong>dedo 1</strong> na 5 e <strong>dedo 3</strong> na 7. Casas 7→9: mesma fôrma duas casas acima. No pull-off, o dedo 1 já deve estar apertando a casa de baixo antes de o 3 sair.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'A nota ligada precisa soar quase tão forte quanto a palhetada. Hammer-on com a ponta do dedo, rápido e perto do traste; pull-off puxando a corda levemente para baixo.' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'Comece a <strong>75 BPM</strong>, um ligado por clique. Meta: <strong>100 BPM</strong> com volume igual entre as notas.' }
    ]
  },
  {
    id: 'ex-6',
    title: 'Power Chords & Palm Muting Cerrado (Blitzkrieg Bop)',
    icon: 'fa-solid fa-skull', color: '#ef4444',
    category: 'ritmo', level: 'easy', minutes: { express: 5, full: 10 },
    bpm: 95, goalBpm: 130,
    tab: '6-power-chords-palm-muting-cerrado-blitzkrieg-bo',
    intro: [{ label: 'Palm Mute (P.M.)', html: 'Apoie a borda carnuda da palma da mão direita bem em cima dos carrinhos da ponte. A palhetada deve soar percussiva, pesada e abafada:' }],
    actions: [{ chord: 'A5', label: 'Treinar Power Chords no Treinador' }],
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Só <strong>downstrokes</strong> (↓ ↓ ↓ ↓), curtos e firmes, com a borda da palma apoiada nos carrinhos da ponte (palm muting).' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Power chord de 2 dedos: <strong>dedo 1</strong> na tônica (A5: casa 5 da 6ª corda) e <strong>dedo 3</strong> duas casas acima na corda de baixo (para 3 cordas, dedo 4 junto ao 3). Desloque a fôrma inteira sem desmontá-la.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'Mão na ponte demais = som sem nota; longe demais = som aberto. Procure o ponto em que a nota ainda aparece, mas “seca”. Nas trocas, alivie a pressão para não soar a corda arrastando.' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'Comece a <strong>95 BPM</strong> em colcheias. Meta: <strong>130 BPM</strong>; o original passa de 170 BPM, então suba aos poucos sem cansar o antebraço.' }
    ]
  },
  {
    id: 'ex-7',
    title: 'Troca Ágil de Acordes: O Método "Monta e Desmonta"',
    icon: 'fa-solid fa-repeat', color: '#10b981',
    category: 'acordes', level: 'easy', minutes: { express: 5, full: 10 },
    bpm: 60, goalBpm: 80,
    intro: [{ label: 'Mecânica', html: 'Monte o acorde, toque corda a corda para checar clareza, levante a mão do braço abrindo os dedos no ar e monte o próximo acorde pousando todos os dedos <em>simultaneamente</em>.' }],
    modules: [
      { title: 'Módulo 2 (Am ➔ Em)', focus: 'Foco: Dedo 2 e 3 sobem 1 corda' },
      { title: 'Módulo 3 (C ➔ G)', focus: 'Foco: Postura arqueada dos dedos' }
    ],
    actions: [
      { chord: 'Am', label: 'Testar [Am] no Treinador' },
      { chord: 'C', label: 'Testar [C] no Treinador' },
      { tab: 'cronograma', label: 'Ir para o Desafio de 1 Minuto no Cronograma' }
    ],
    tips: [
      { icon: 'fa-solid fa-hand-pointer', title: 'Mão Direita', html: 'Uma batida para baixo por acorde, depois corda a corda (arpejo lento) para conferir se todas soam limpas.' },
      { icon: 'fa-solid fa-hand-back-fist', title: 'Mão Esquerda', html: 'Am → Em: dedos 2 e 3 sobem juntos uma corda, mantendo a mesma fôrma. C → G: dedos arqueados, todos pousando ao mesmo tempo. Procure um <strong>dedo-âncora</strong> que fique no lugar entre os acordes.' },
      { icon: 'fa-solid fa-bolt', title: 'Técnica & Dinâmica', html: 'Corda abafada = dedo deitado: arqueie e encoste só a ponta. Treine a troca no ar (sem tocar) para fixar o movimento.' },
      { icon: 'fa-solid fa-clock', title: 'Metrônomo', html: 'A <strong>60 BPM</strong>, troque de acorde a cada 4 cliques; depois a cada 2. Meta: <strong>80 BPM</strong> trocando a cada 2 cliques sem atraso.' }
    ]
  }
];
