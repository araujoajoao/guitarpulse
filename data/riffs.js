/* ==========================================================================
   GuitarPulse — Iconic Riffs (renderizados por js/content-render.js)
   Campos: id, title, artist, artistCredit? (crédito exibido, se diferente), icon? (ícone do
   título), difficulty (easy/medium/hard — filtros), badge {cls, text}, key (tom), bpm (andamento
   de estudo, carrega o metrônomo), bpmLabel, teacher? (índice do riff no Professor Virtual),
   tab (id em data/tabs.js), tips [{icon, title, html}] — os 4 eixos do Professor de Guitarra.
   ========================================================================== */
window.GP_DATA = window.GP_DATA || {};
window.GP_DATA.riffs = [
  {
    "id": "riff-1",
    "title": "Smoke On The Water",
    "artist": "Deep Purple",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Sol Menor (Gm)",
    "bpm": 80,
    "bpmLabel": "80 BPM (Orig: 112)",
    "teacher": 1,
    "tab": "riff-smoke-on-the-water",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetadas para baixo (downstrokes). Na versão original com 2 cordas, toque as cordas D e G simultaneamente com ataque limpo."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Cordas soltas (0). Casa 3 com o <strong>Dedo 1 (indicador)</strong>, casa 5 com o <strong>Dedo 3 (anelar)</strong> e casa 6 com o <strong>Dedo 4 (mindinho)</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Double Stops &amp; Staccato:</strong> Solte levemente a pressão dos dedos logo após tocar cada nota/acorde para cortar a ressonância entre as batidas."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie em 70-80 BPM no metrônomo. Mantenha as palhetadas uniformes e o ritmo sincopado limpo."
      }
    ]
  },
  {
    "id": "riff-2",
    "title": "Seven Nation Army",
    "artist": "The White Stripes",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Mi Menor (Em)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 120)",
    "teacher": 3,
    "tab": "riff-seven-nation-army",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstrokes rítmicos firmes na 5ª corda (A). Toque com peso marcante acompanhando a pulsação de bumbo."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Casa 7 com o <strong>Dedo 1 (indicador)</strong>, casa 10 com o <strong>Dedo 4 (mindinho)</strong>, casa 5 com <strong>Dedo 3</strong>, casa 3 com <strong>Dedo 1</strong> e casa 2 com <strong>Dedo 1</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Sustain &amp; Descida Melódica:</strong> A primeira nota (casa 7) deve sustentar por 1 tempo e meio antes do salto para a casa 10. Mantenha a clareza na descida 5-3-2."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Metrônomo em 90 BPM; atente-se às pausas rítmicas e à afinação das casas na 5ª corda."
      }
    ]
  },
  {
    "id": "riff-3",
    "title": "Come As You Are",
    "artist": "Nirvana",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Fá# Menor (F#m) / Afinação D Standard",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 120)",
    "teacher": 2,
    "tab": "riff-come-as-you-are",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada estrita (↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑) mantendo o balanço uniforme de colcheias. Não pause entre os compassos para manter o fluxo hipnótico."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Compasso 1: casas 0, 1 com <strong>Dedo 1</strong>, casa 2 com <strong>Dedo 2</strong>; corda 5 solta (0) no contratempo mantendo o Dedo 2 pronto.<br/>Compasso 2: casa 2 com <strong>Dedo 2</strong>, casa 1 com <strong>Dedo 1</strong>, corda 6 solta; corda 5 casa 2 com <strong>Dedo 2</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Síncope &amp; Efeito Chorus:</strong> As notas da 5ª corda entram no contratempo (tempos 3 e 4 no comp. 1; tempos 2 e 4 no comp. 2). No álbum <em>Nevermind</em> a afinação está 1 tom abaixo (D Standard), mas na afinação padrão a digitação é idêntica. Use pedal Chorus para o som aquático."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie em 85 BPM no metrônomo contando cada colcheia em voz alta (1-e-2-e-3-e-4-e) até o loop ficar perfeitamente automático a 120 BPM."
      }
    ]
  },
  {
    "id": "riff-4",
    "title": "(I Can't Get No) Satisfaction",
    "artist": "The Rolling Stones",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Mi Maior (E)",
    "bpm": 95,
    "bpmLabel": "95 BPM (Orig: 136)",
    "tab": "riff-i-can-t-get-no-satisfaction",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Siga o padrão da Aula 11 do MVA: 3 downstrokes nas notas iniciais (2-2-2), upstroke na casa 4 e downstroke na casa 5."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Regra oficial da Aula 11: Casa 2 com <strong>Dedo 1 (indicador)</strong>, casa 4 com <strong>Dedo 3 (anelar)</strong> e casa 5 com <strong>Dedo 4 (mindinho)</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Independência dos Dedos:</strong> Não arraste apenas um dedo pelo braço; pratique a abertura e firmeza dos dedos 1, 3 e 4 na 5ª corda."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Pratique a 95 BPM com pegada garage rock vigorosa e ritmo constante."
      }
    ]
  },
  {
    "id": "riff-5",
    "title": "Iron Man",
    "artist": "Black Sabbath",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Si Menor (Bm)",
    "bpm": 64,
    "bpmLabel": "64 BPM (Orig: 74)",
    "tab": "riff-iron-man",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetadas pesadas para baixo (heavy downstrokes) marcando cada batida com agressividade."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Power chords: <strong>Dedo 1</strong> na tônica e <strong>Dedo 3 (ou 3 e 4)</strong> na quinta. No slide 10/9 (ou 8/7), mantenha a forma fixa."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Slides Rápidos:</strong> Deslize com pressão uniforme da casa 10 para 9 três vezes consecutivas sem soltar as cordas."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "O andamento é lento (74 BPM), o segredo é a precisão e o peso de cada nota."
      }
    ]
  },
  {
    "id": "riff-6",
    "title": "Eye Of The Tiger",
    "artist": "Survivor",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Dó Menor (Cm)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 109)",
    "tab": "riff-eye-of-the-tiger",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Ataque rítmico percussivo para baixo, travando as notas em sincronia com a bateria."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Power Chords: C5 na 5ª corda (casa 3 e 5), Bb5 (casa 1 e 3) e Ab5 na 6ª corda (casa 4 e 6)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Staccato Cortante (Aula 11):</strong> Alivie a pressão da mão esquerda imediatamente após o impacto da palheta para silenciar cada acorde."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Metrônomo em 85 BPM. Conte com rigor: '1 e 2 e 3 e 4 e'."
      }
    ]
  },
  {
    "id": "riff-7",
    "title": "Under Pressure",
    "artist": "Queen & David Bowie",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Ré Maior (D)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 114)",
    "tab": "riff-under-pressure",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada rápida e precisa nas repetições da 4ª corda solta (D)."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "<strong>Dedo 1 (indicador)</strong> na casa 2 da corda G e da corda D. Deixe a corda D solta agir como nota pedal rítmica."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Precisão Rítmica:</strong> O baixo de John Deacon e a guitarra sincronizam perfeitamente na contagem das colcheias."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Pratique a 90 BPM com acentos dinâmicos nas notas da casa 2."
      }
    ]
  },
  {
    "id": "riff-8",
    "title": "American Jesus",
    "artist": "Bad Religion",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Lá Menor (Am / A5)",
    "bpm": 95,
    "bpmLabel": "95 BPM (Orig: 135)",
    "tab": "riff-american-jesus",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada rápida (↓ ↑ ↓ ↑) na linha melódica. Na base com power chords, ataque com 100% downstrokes (↓ ↓ ↓ ↓) agressivos em colcheias retas."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Linha melódica na 2ª posição: casa 2 com <strong>Dedo 1</strong>, casa 3 com <strong>Dedo 2</strong> e a 4ª corda solta (0) para a nota Ré sem precisar abrir o mindinho até a casa 5.<br/>Power chords: A5 aberto, C5 na casa 3 (5ª corda), F5 na casa 1 e G5 na casa 3 (6ª corda)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Ligado 2h3 &amp; Pick Scrape:</strong> Execute o hammer-on rápido (2h3) da casa 2 para a 3. Na frase 4, após descer até a 6ª corda (3-0), deslize a quina da palheta pelas cordas abafadas (X\\) para a explosão dos power chords."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie em 95 BPM com o metrônomo para sincronizar as colcheias da linha melódica, depois pratique a transição e a resistência dos downstrokes até 135 BPM."
      }
    ]
  },
  {
    "id": "riff-9",
    "title": "Molly's Lips",
    "artist": "Nirvana",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Sol Maior (G) / Dó Maior (C)",
    "bpm": 110,
    "bpmLabel": "110 BPM (Orig: 160)",
    "tab": "riff-molly-s-lips",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Batida punk/grunge contínua: Downstrokes nos power chords e upstroke percussivo nas cordas soltas de passagem."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "G5 na casa 3 (6ª corda) com <strong>Dedo 1</strong> e casa 5 com <strong>Dedo 3/4</strong>. Desça a mesma forma para a 5ª corda para formar o C5."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Passagem com Cordas Soltas:</strong> As notas abertas (0) entre os acordes servem de transição percussiva natural no estilo do Nirvana."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie em 100-110 BPM mantendo o ritmo sem oscilar a velocidade."
      }
    ]
  },
  {
    "id": "riff-10",
    "title": "Boys Don't Cry",
    "artist": "The Cure",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Lá Maior (A)",
    "bpm": 110,
    "bpmLabel": "110 BPM (Orig: 168)",
    "tab": "riff-boys-don-t-cry",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada limpa com toque suave nas cordas agudas (B e e)."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Parte 1: Casa 2 com <strong>Dedo 1</strong>, casa 3 com <strong>Dedo 2</strong>. Parte 2: Casa 2 com <strong>Dedo 1</strong>, casa 4 com <strong>Dedo 3</strong>, casa 5 com <strong>Dedo 4</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Clareza Melódica:</strong> Cada nota deve soar separada e cristalina, sem embolar com a nota anterior."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Comece em 110 BPM; concentre-se na transição fluida da Parte 2."
      }
    ]
  },
  {
    "id": "riff-11",
    "title": "Sunshine Of Your Love",
    "artist": "Cream",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Ré Menor Blues",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 115)",
    "tab": "riff-sunshine-of-your-love",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstrokes nas notas de ataque e alternada na descida cromática (12-11-10)."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Corda D: casa 12 com <strong>Dedo 3</strong>, casa 10 com <strong>Dedo 1</strong>. Corda A: casa 12 com <strong>Dedo 3</strong>, casa 11 com <strong>Dedo 2</strong>, casa 10 com <strong>Dedo 1</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Blues Scale &amp; Vibrato:</strong> Adicione um vibrato caloroso na casa 10 final. Eric Clapton usava o captador do braço com controle de tom zerado."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Pratique a 85 BPM sentindo a pulsação swingada do rock psicodélico."
      }
    ]
  },
  {
    "id": "riff-12",
    "title": "Oh, Pretty Woman",
    "artist": "Roy Orbison",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Mi Maior (E)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 130)",
    "tab": "riff-oh-pretty-woman",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada contínua com ataque preciso em cada tempo."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Corda 6: solta e casa 4 com <strong>Dedo 3</strong>. Corda 5: casa 2 com <strong>Dedo 1</strong>, casa 4 com <strong>Dedo 3</strong>. Corda 4: solta, casa 2 e casa 4."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Pulo de Cordas:</strong> Mantenha o movimento da mão direita econômico e próximo às cordas ao transitar da 6ª para a 4ª corda."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie em 90 BPM; faça o loop contínuo do riff por 2 minutos seguidos sem errar."
      }
    ]
  },
  {
    "id": "riff-13",
    "title": "Numb",
    "artist": "Linkin Park",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Fá# Menor (F#m)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 110)",
    "tab": "riff-numb",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Na melodia da introdução, palhetada alternada suave com toque limpo e expressivo. No refrão, downstrokes pesados nos power chords."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Na melodia: casa 14 com <strong>Dedo 1 (indicador)</strong>, casa 16 com <strong>Dedo 3 (anelar)</strong> e casa 17 com <strong>Dedo 4 (mindinho)</strong>. No refrão: F#5 com Dedo 1 na casa 2, D5 aberto, A5 e E5."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Dinâmica Nu Metal:</strong> A melodia aguda do sampler contrasta fortemente com o peso dos power chords do refrão. Mantenha os dedos arqueados na melodia para evitar abafamento acidental."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Metrônomo em 85 BPM para fixar a digitação nas casas 14, 16 e 17, depois acelere até 110 BPM."
      }
    ]
  },
  {
    "id": "riff-14",
    "title": "Breaking The Law",
    "artist": "Judas Priest",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Lá Menor (Am)",
    "bpm": 95,
    "bpmLabel": "95 BPM (Orig: 136)",
    "tab": "riff-breaking-the-law",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada estrita e contínua: Baixo-Cima-Baixo-Cima mantendo o pulso rítmico rígido e motorizado do Heavy Metal britânico."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Na 5ª corda (A): corda solta (0), casa 2 com <strong>Dedo 1 (indicador)</strong> e casa 3 com <strong>Dedo 2 (médio)</strong>. Na 6ª corda (E): casa 1 com <strong>Dedo 1</strong> e casa 3 com <strong>Dedo 3 (anelar)</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Ataque Rítmico Direto:</strong> Riff clássico sem técnicas complexas. O segredo é a precisão do andamento e o ataque firme da palheta com distorção média."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Comece em 95 BPM com o metrônomo para garantir que a transição da 5ª corda para a 6ª corda ocorra com fluidez. Depois suba até 136 BPM."
      }
    ]
  },
  {
    "id": "riff-15",
    "title": "Back In Black",
    "artist": "AC/DC",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Maior (E)",
    "bpm": 75,
    "bpmLabel": "75 BPM (Orig: 90)",
    "tab": "riff-back-in-black",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstrokes secos e cortantes nos acordes; palhetada alternada rápida no lick pentatônico."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "No Lick 1: <strong>Dedo 1</strong> na casa 2, <strong>Dedo 3</strong> na casa 4. No Lick 2: <strong>Dedo 1</strong> pivô na casa 2, dedos 3 e 4 alcançam as casas 4 e 5."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Silêncios Absolutos:</strong> A essência de Angus Young está nas pausas secas entre os acordes e o lick. Abafe imediatamente com as duas mãos."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Metrônomo em 75 BPM. Conte os tempos rigorosamente e não se precipite no lick."
      }
    ]
  },
  {
    "id": "riff-16",
    "title": "Sweet Child O' Mine",
    "artist": "Guns N' Roses",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Ré Maior (Afinação 1/2 tom abaixo)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 125)",
    "tab": "riff-sweet-child-o-mine",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada estrita e contínua: Baixo-Cima-Baixo-Cima sem interrupções."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "<strong>Dedo 1</strong> na casa 12 (corda D ou G), <strong>Dedo 3</strong> na casa 14 (corda G) e <strong>Dedo 4 (mindinho)</strong> na casa 15 (cordas B e e)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Salto de Cordas e Mini-Pestana:</strong> Slash usa o captador do braço (neck) com o tone cortado para o famoso som aveludado. Não deixe as cordas vizinhas ressoarem juntas."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie bem lento a 80-85 BPM para construir a coordenação motora antes de acelerar."
      }
    ]
  },
  {
    "id": "riff-17",
    "title": "Enter Sandman",
    "artist": "Metallica",
    "difficulty": "hard",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Menor (Em)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 123)",
    "tab": "riff-enter-sandman",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "No intro limpo, palhetada alternada suave. No riff pesado, downstrokes com ataque pesado na 6ª corda solta."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "No riff pesado: Casa 7 com <strong>Dedo 3</strong>, casa 5 com <strong>Dedo 1</strong> e casa 6 (trítono Bb) com <strong>Dedo 2</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Trítono &amp; Palm Mute:</strong> A nota na casa 6 (Bb) cria a dissonância do metal. No riff distorcido, aplique palm mute pesado na corda 6 solta."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Pratique a 90 BPM dando destaque à transição cromática 6 -> 5 na 6ª corda."
      }
    ]
  },
  {
    "id": "riff-18",
    "title": "Crazy Train",
    "artist": "Ozzy Osbourne (Randy Rhoads)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Fá# Menor (F#m)",
    "bpm": 95,
    "bpmLabel": "95 BPM (Orig: 138)",
    "tab": "riff-crazy-train",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada estrita em semicolcheias (baixo-cima-baixo-cima contínuo)."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "<strong>Dedo 1</strong> fixo na casa 2 da 6ª corda (pivô). Na 5ª corda: casa 4 com <strong>Dedo 3</strong>, casa 5 com <strong>Dedo 4</strong> e casa 2 com <strong>Dedo 1</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Nota Pedal com Palm Mute:</strong> O Fá# (casa 2 da 6ª corda) funciona como pedal com palm mute leve, enquanto as notas na 5ª corda soam abertas."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Comece em 90-95 BPM. Randy Rhoads dobrava esse riff em estúdio com precisão cirúrgica."
      }
    ]
  },
  {
    "id": "riff-19",
    "title": "Do I Wanna Know?",
    "artist": "Arctic Monkeys",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Sol Menor (Gm)",
    "bpm": 70,
    "bpmLabel": "70 BPM (Orig: 85)",
    "tab": "riff-do-i-wanna-know",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstrokes encorpados e firmes com bastante peso e dinâmica indie/stoner rock."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Casa 1 com <strong>Dedo 1</strong>, casa 3 com <strong>Dedo 3</strong>. No slide final, use o <strong>Dedo 3</strong> deslizando da casa 3 para a 5."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Hammer-ons e Slides:</strong> O hammer-on 1h3 e o slide 3/5 devem soar redondos e ligados."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Toque a 70 BPM acompanhando o balanço arrastado da bateria."
      }
    ]
  },
  {
    "id": "riff-20",
    "title": "Beat It",
    "artist": "Michael Jackson (Eddie Van Halen)",
    "difficulty": "hard",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Menor (Afinação 1/2 tom abaixo)",
    "bpm": 95,
    "bpmLabel": "95 BPM (Orig: 138)",
    "tab": "riff-beat-it",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstroke nas notas graves da 6ª corda e palhetada alternada precisa no trecho sincopado da 4ª corda."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Corda 6: casa 3 com <strong>Dedo 2</strong>. Corda 5: casa 2 com <strong>Dedo 1</strong>, casa 5 com <strong>Dedo 4</strong>. Corda 4: casa 5 com <strong>Dedo 4</strong>, casa 2 com <strong>Dedo 1</strong>, casa 4 com <strong>Dedo 3</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Sincopado Funk-Rock:</strong> Riff com swing dançante. O hammer-on 2h4 deve ser rápido e percussivo sem deixar sobrar ruído nas cordas soltas."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie em 95 BPM para memorizar a digitação nos saltos de corda."
      }
    ]
  },
  {
    "id": "riff-21",
    "title": "Day Tripper",
    "artist": "The Beatles",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Maior (Blues em E)",
    "bpm": 100,
    "bpmLabel": "100 BPM (Orig: 138)",
    "tab": "riff-day-tripper",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada em colcheias rigorosas com swing britânico dos anos 60."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Corda 6: casa 3 com <strong>Dedo 2</strong>, casa 4 com <strong>Dedo 3</strong>. Corda 5: casa 2 com <strong>Dedo 1</strong>. Corda 4: casa 2 com <strong>Dedo 1</strong>, casa 4 com <strong>Dedo 3</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Articulação Cantada:</strong> George Harrison mantinha as notas bem distintas, nem muito abafadas nem completamente ligadas."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Metrônomo em 100 BPM. Toque em loop garantindo que a corda solta inicial soe no tempo 1."
      }
    ]
  },
  {
    "id": "riff-22",
    "title": "When I Come Around",
    "artist": "Green Day",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Sol Maior (Afinação 1/2 tom abaixo)",
    "bpm": 80,
    "bpmLabel": "80 BPM (Orig: 98)",
    "tab": "riff-when-i-come-around",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Batida agressiva de pop punk com downstrokes nos tempos fortes e upstroke nos contratempos sincopados."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Power Chords clássicos de 3 cordas (Tônica + 5ª + 8ª) para sonoridade encorpada."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Palm Mute Rítmico (Aula 15):</strong> Billie Joe alterna batidas com palm mute preparatório antes de abrir cada acorde."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Comece em 80 BPM mantendo o balanço contagiante da mão direita."
      }
    ]
  },
  {
    "id": "riff-23",
    "title": "Self Esteem",
    "artist": "The Offspring",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Lá Menor (Am)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 104)",
    "tab": "riff-self-esteem",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstrokes pesados com ataque reto e agressivo típico do skate punk californiano."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Conforme a Aula 15: A5 na casa 5 da 6ª corda, F5 na casa 8 da 5ª corda, C5 na casa 3 da 5ª corda e G5 na casa 3 da 6ª corda."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Ghost Notes (X-X-X-X):</strong> Abafe as cordas com a mão esquerda repousada e dê 4 toques percussivos nos silêncios entre os compassos."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Pratique a 85 BPM com distorção crocante e ataque simultâneo com a bateria."
      }
    ]
  },
  {
    "id": "riff-24",
    "title": "Rock You Like A Hurricane",
    "artist": "Scorpions",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Menor (Em)",
    "bpm": 95,
    "bpmLabel": "95 BPM (Orig: 126)",
    "tab": "riff-rock-you-like-a-hurricane",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Downstrokes estritamente ritmados com precisão militar alemã."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Alterne entre a 6ª corda (E5 aberto, G5 na casa 3, A5 na casa 5) e a 5ª corda (C5 na casa 3, D5 na casa 5)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Staccato em Hard Rock (Aula 11):</strong> Cada grupo de batidas deve ser interrompido imediatamente para dar o soco rítmico do riff."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Comece em 95 BPM e foque na limpeza da mudança rápida de posição da mão esquerda."
      }
    ]
  },
  {
    "id": "riff-25",
    "title": "For Whom The Bell Tolls",
    "artist": "Metallica",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Menor (Em)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 118)",
    "tab": "riff-for-whom-the-bell-tolls",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Na melodia inicial do MVA, palhetada alternada limpa. Na base cromática, downstrokes pesados de James Hetfield."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Melodia oficial MVA: corda G casas 7, 6, 5, 4 (dedos 4, 3, 2, 1). Corda D casas 5, 4 (dedos 2, 1). Corda A casas 5, 4 (dedos 2, 1)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Descida Cromática:</strong> No riff de base, aplique palm mute controlado para dar peso doom metal sombrio."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Pratique a 90 BPM cuidando para não acelerar nas mudanças de posição."
      }
    ]
  },
  {
    "id": "riff-26",
    "title": "Cocaine",
    "artist": "Eric Clapton",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Mi Maior (E)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 108)",
    "tab": "riff-cocaine",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetadas para baixo com balanço blues-rock descontraído e swingado."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Power Chords na 5ª corda: E5 (casa 7 na corda A com <strong>Dedo 1</strong>, casa 9 na corda D com <strong>Dedo 3 ou 4</strong>). D5 (casa 5 na corda A com <strong>Dedo 1</strong>, casa 7 na corda D com <strong>Dedo 3</strong>)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Síncope e Balanço Blues:</strong> Não toque rígido; o acorde D5 entra no contratempo dando a malícia característica do blues."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Metrônomo em 85 BPM sentindo a levada rítmica solta e elegante."
      }
    ]
  },
  {
    "id": "riff-27",
    "title": "Otherside",
    "artist": "Red Hot Chili Peppers (John Frusciante)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Médio (Intermediário)"
    },
    "key": "Lá Menor (Am)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 123)",
    "tab": "riff-otherside",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada alternada suave com toque minimalista e sensível."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Na melodia: corda D casa 7 com <strong>Dedo 1</strong>, casa 9 com <strong>Dedo 3</strong>, casa 10 com <strong>Dedo 4</strong>. Na corda G: casa 9 com <strong>Dedo 3</strong>, casa 7 com <strong>Dedo 1</strong>."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Pureza e Dinâmica:</strong> John Frusciante valoriza cada nota individual. Não aperte o braço com força excessiva; deixe soar límpido com timbre limpo de Stratocaster."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Toque a 90 BPM com metrônomo, cuidando para manter o mesmo volume em todas as notas."
      }
    ]
  },
  {
    "id": "riff-28",
    "title": "Wicked Game",
    "artist": "Chris Isaak",
    "icon": "fa-solid fa-moon",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Nível Médio (Intermediário)"
    },
    "key": "Si Menor (Bm • Bm - A - E)",
    "bpm": 112,
    "bpmLabel": "112 BPM",
    "tab": "riff-wicked-game",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada",
        "html": "Palhetada suave e controlada. Na Parte 2, alterne com precisão nos saltos entre a corda Ré (casa 4) e cordas agudas."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Posição",
        "html": "Na Parte 1: <strong>Dedo 2 ou 3</strong> para apoiar os bends nas casas 4 e 6. Na frase descendente, posicione os dedos 4, 2, 1 nas casas 5, 3, 2."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Articulação",
        "html": "<strong>Bends &amp; Reverb:</strong> Bends de meio tom emotivos com vibrato no topo. Use timbre limpo com reverb espacial e delay curto."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Inicie lento em 80 BPM e suba até 112 BPM. Sinta o tempo de respiração entre as notas da melodia."
      }
    ]
  },
  {
    "id": "riff-29",
    "title": "Behind Blue Eyes",
    "artist": "Limp Bizkit",
    "icon": "fa-solid fa-eye",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Nível Médio (Intermediário)"
    },
    "key": "Mi Menor (Em • G6 - Dsus2 - Cadd9 - Asus2)",
    "bpm": 65,
    "bpmLabel": "65 BPM",
    "teacher": 0,
    "tab": "riff-behind-blue-eyes",
    "tips": [
      {
        "icon": "fa-solid fa-hand-pointer",
        "title": "Palhetada & Dedilhado",
        "html": "<strong>Polegar (P):</strong> Ataca os bordões graves (baixo do acorde nas cordas 6, 4 e 5). <strong>I-M-A:</strong> Arpejam as cordas Sol, Si e Mizinha. Deixe todas as notas soarem juntas (<em>let ring</em>)."
      },
      {
        "icon": "fa-solid fa-hand-back-fist",
        "title": "Digitação & Acordes Abertos",
        "html": "<strong>G6:</strong> Dedo 2 (6ªC casa 3), Dedo 1 (5ªC casa 2). <strong>Dsus2:</strong> Ré com 1ª corda solta. <strong>Cadd9:</strong> Dedo 3 (5ªC casa 3), Dedo 2 (4ªC casa 2) e Dedo 4 (2ªC casa 3 travado)."
      },
      {
        "icon": "fa-solid fa-bolt",
        "title": "Técnica & Dinâmica",
        "html": "<strong>Arpejo Cristalino &amp; Asus4:</strong> Toque com toque suave e aveludado. No final do verso, faça as batidas rítmicas <code>A - Asus4 - A</code> usando o dedo mindinho na casa 3 da corda Si."
      },
      {
        "icon": "fa-solid fa-clock",
        "title": "Prática com Metrônomo",
        "html": "Andamento original de 65 BPM. Clique na tag para carregar 65 BPM no metrônomo interativo ou inicie a 50 BPM para dominar a alternância dos baixos."
      }
    ]
  },
  {
    "id": "riff-30",
    "title": "Sinfonia Nº9 (Ode à Alegria)",
    "artist": "Beethoven",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Dó Maior (C)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 120)",
    "tab": "riff-sinfonia-no9-ode-a-alegria",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>alternada constante</strong> (↓ ↑) para manter a fluidez lírica da melodia sem tropeços rítmicos."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Use o <strong>Dedo 1</strong> na casa 2, <strong>Dedo 2</strong> na casa 3 e <strong>Dedo 4</strong> na casa 5 para postura perfeita sem tensão."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Articulação <strong>legato e cantabile</strong>. Timbre limpo com reverb suave e captador do braço para som aveludado."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>120</strong> | Início de Estudo: <strong>70 BPM</strong>. Suba de 5 em 5 após 3 repetições limpas."
      }
    ]
  },
  {
    "id": "riff-31",
    "title": "Tempo Perdido",
    "artist": "Legião Urbana",
    "artistCredit": "Legião Urbana (Dado Villa-Lobos)",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Dó Maior / Mi Menor",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 125)",
    "tab": "riff-tempo-perdido",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Dedilhado <strong>P-I-M-A-M-I</strong>: Polegar no baixo (corda A), Indicador na corda G, Médio na corda B e Anelar na mizinha."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Monte o acorde de <strong>C</strong> e depois troque para <strong>Am</strong> mantendo o dedo 1 como <strong>dedo-âncora</strong> na corda B."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Efeito <strong>let ring</strong> contínuo. Timbre clean brilhante com chorus analógico e delay curto estilo anos 80."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>125</strong> | Início de Estudo: <strong>75 BPM</strong>. Foco na precisão de cada nota do dedilhado."
      }
    ]
  },
  {
    "id": "riff-32",
    "title": "Falling Away From Me",
    "artist": "Korn",
    "artistCredit": "Korn (Munky & Head)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Intermediário"
    },
    "key": "Ré Menor (Afinação Baixa A-D-G-C-F-A-D)",
    "bpm": 90,
    "bpmLabel": "90 BPM (Orig: 102)",
    "tab": "riff-falling-away-from-me",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>híbrida ou alternada</strong> precisa nas três cordas intermediárias sem tocar nas cordas graves."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Digitação na região das casas 10, 11 e 12. Dedo 1 na casa 10, Dedo 2 na casa 11 e Dedo 3 na casa 12."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Clima <strong>tenso e dissonante</strong> do Nu Metal. Reverb espacial com leve chorus ou flanger no canal limpo."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>102</strong> | Início de Estudo: <strong>70 BPM</strong>. Estude a sustentação de cada tríade."
      }
    ]
  },
  {
    "id": "riff-33",
    "title": "Let It Happen (Solo)",
    "artist": "Tame Impala",
    "artistCredit": "Tame Impala (Kevin Parker)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Intermediário"
    },
    "key": "Fá Menor (Fm)",
    "bpm": 100,
    "bpmLabel": "100 BPM (Orig: 125)",
    "tab": "riff-let-it-happen-solo",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Ataque com <strong>palheta média</strong> para dar brilho e definição a cada nota do solo psicodélico."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Destaque para o <strong>slide rápido (10/12)</strong> com o dedo 3, retornando com precisão para a casa 10 e 8 com o dedo 1."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Timbre característico de <strong>fuzz vintage</strong> com phaser ou envelope filter e compressão acentuada."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>125</strong> | Início de Estudo: <strong>80 BPM</strong>. Foque na afinação e no timbre vocal do solo."
      }
    ]
  },
  {
    "id": "riff-34",
    "title": "Black No. 1",
    "artist": "Type O Negative",
    "artistCredit": "Type O Negative (Peter Steele & Kenny Hickey)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Intermediário"
    },
    "key": "Si Menor (Afinação B Standard)",
    "bpm": 80,
    "bpmLabel": "80 BPM (Orig: 95)",
    "tab": "riff-black-no-1",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>pesada em downstrokes</strong> com palm muting firme nas quatro notas graves iniciais em E."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Deslocamento horizontal longo da casa 3 para casa 7 e 10. Mantenha o polegar firme atrás do braço."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Sustentação <strong>Doom Metal</strong>. Distorção com ganho alto, graves encorpados e chorus estéreo sombrio."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>95</strong> | Início de Estudo: <strong>65 BPM</strong>. Pratique a estabilidade dos saltos de casas."
      }
    ]
  },
  {
    "id": "riff-35",
    "title": "Black Dog",
    "artist": "Led Zeppelin",
    "artistCredit": "Led Zeppelin (Jimmy Page)",
    "difficulty": "hard",
    "badge": {
      "cls": "badge hard",
      "text": "🔴 Difícil (Avançado)"
    },
    "key": "Lá Blues (A Pentatônica)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Orig: 112)",
    "tab": "riff-black-dog",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>alternada dinâmica</strong> para acompanhar a métrica sincopada e complexa do compasso irregular."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Bends curtos de 1/4 tom (5b), ligação rápida <strong>5h7p5</strong> com dedos 1 e 3 e finalização precisa no acorde A5."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Timbre de <strong>overdrive britânico clássico</strong> (Plexi/Marshall) gravado com saturação direta na mesa."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>112</strong> | Início de Estudo: <strong>65 BPM</strong>. Treine compasso a compasso com paciência."
      }
    ]
  },
  {
    "id": "riff-36",
    "title": "Smells Like Teen Spirit",
    "artist": "Nirvana",
    "artistCredit": "Nirvana (Kurt Cobain)",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Fá Menor (Fm)",
    "bpm": 116,
    "bpmLabel": "116 BPM (Estudo: 75)",
    "teacher": 4,
    "tab": "riff-smells-like-teen-spirit",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>descendente firme</strong> nos power chords. Nos abafamentos (X), ataque com movimento rápido para cima e para baixo."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Fôrma padrão de <strong>Power Chord</strong> (dedo 1 na tônica, dedos 3 e 4 na quinta e oitava). Para abafar, apenas relaxe a pressão dos dedos."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Dinâmica explosiva <strong>Quiet/Loud</strong>. Distorção clássica pesada (pedal Boss DS-1/DS-2) com médios cheios e agudos cortantes."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>116</strong> | Início de Estudo: <strong>75 BPM</strong>. Treine a sincronia das 4 batidas abafadas no tempo certo."
      }
    ]
  },
  {
    "id": "riff-37",
    "title": "In The End",
    "artist": "Linkin Park",
    "artistCredit": "Linkin Park (Brad Delson & Mike Shinoda)",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Mi Menor (Em)",
    "bpm": 105,
    "bpmLabel": "105 BPM (Estudo: 70)",
    "teacher": 5,
    "tab": "riff-in-the-end",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>alternada suave</strong> nas cordas agudas, mantendo a dinâmica controlada e sem estalos nas cordas soltas."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Dedos bem <strong>arqueados e perpendiculares</strong> à escala para que a corda B solta vibre perfeitamente sem abafar."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Sustentação <strong>let ring</strong> límpida. Canal limpo com compressor, delay estéreo sincronizado em semínimas e reverb espacial."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>105</strong> | Início de Estudo: <strong>70 BPM</strong>. Toque em loop suave mantendo a cadência perfeita."
      }
    ]
  },
  {
    "id": "riff-38",
    "title": "Killing In The Name",
    "artist": "Rage Against The Machine",
    "artistCredit": "Rage Against The Machine (Tom Morello)",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Ré Menor (Afinação Drop D)",
    "bpm": 89,
    "bpmLabel": "89 BPM (Estudo: 60)",
    "tab": "riff-killing-in-the-name",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>descendente firme</strong> com palm muting cerrado nas notas graves da 6ª corda solta em D."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Use o <strong>Dedo 1</strong> na casa 2, <strong>Dedo 2</strong> na casa 3 e <strong>Dedo 3</strong> na casa 4 para agilidade no fraseado sincopado."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Groove pesado de <strong>Drop D</strong>. Distorção Marshall JCM800 encorpada, captador do braço/ponte e ataque seco."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>89</strong> | Início de Estudo: <strong>60 BPM</strong>. Concentre-se em travar o ritmo no tempo 1 do compasso."
      }
    ]
  },
  {
    "id": "riff-39",
    "title": "Aerials",
    "artist": "System of a Down",
    "artistCredit": "System of a Down (Daron Malakian)",
    "difficulty": "easy",
    "badge": {
      "cls": "badge easy",
      "text": "🟢 Fácil (Iniciante)"
    },
    "key": "Dó Menor / Ré Menor (Drop D / Drop C)",
    "bpm": 85,
    "bpmLabel": "85 BPM (Estudo: 60)",
    "tab": "riff-aerials",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Dedilhado <strong>Polegar no baixo</strong> (corda G/C) e alternância do Indicador e Médio nas cordas intermediárias."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Dedo 1 na casa 2, Dedo 2 na casa 3 e Dedo 3 na casa 3 (corda A) finalizando com <strong>hammer-on 0h2</strong>."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Clima <strong>melancólico e hipnótico</strong>. Reverb de placa (*plate*), chorus sutil e som limpo brilhante."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>85</strong> | Início de Estudo: <strong>60 BPM</strong>. Treine a constância e a igualdade de volume entre as notas."
      }
    ]
  },
  {
    "id": "riff-40",
    "title": "Paranoid",
    "artist": "Black Sabbath",
    "artistCredit": "Black Sabbath (Tony Iommi)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Intermediário"
    },
    "key": "Mi Menor (Em Pentatônica)",
    "bpm": 160,
    "bpmLabel": "160 BPM (Estudo: 95)",
    "tab": "riff-paranoid",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Palhetada <strong>alternada rigorosa</strong> nas notas de base. Apenas ataque a primeira nota antes do hammer-on."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Pequena pestana com o <strong>Dedo 1</strong> na casa 12 e marteladas explosivas com o <strong>Dedo 3</strong> na casa 14."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "O som inaugural do Heavy Metal! Overdrive vintage saturado com Treble Booster e médios agressivos."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>160</strong> | Início de Estudo: <strong>95 BPM</strong>. Suba gradualmente de 5 em 5 BPM."
      }
    ]
  },
  {
    "id": "riff-41",
    "title": "My Own Summer (Shove It)",
    "artist": "Deftones",
    "artistCredit": "Deftones (Stephen Carpenter)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Intermediário"
    },
    "key": "Dó# Menor / Ré Menor (Drop D / Drop C#)",
    "bpm": 74,
    "bpmLabel": "74 BPM (Estudo: 50)",
    "tab": "riff-my-own-summer-shove-it",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Ataque forte e direto para baixo com <strong>palheta pesada</strong> (1.0mm ou superior) para máxima definição grave."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Deslizes rápidos: <strong>11\\8</strong> e <strong>8\u0007</strong> com o Dedo 1 ou 3 mantendo contato firme no traste."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Distorção pesada, graves recortados e afinação rebaixada. Use noise gate para silêncio absoluto nas pausas."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>74</strong> | Início de Estudo: <strong>50 BPM</strong>. Conte com atenção o espaço entre os toques graves."
      }
    ]
  },
  {
    "id": "riff-42",
    "title": "Symphony of Destruction",
    "artist": "Megadeth",
    "artistCredit": "Megadeth (Dave Mustaine & Marty Friedman)",
    "difficulty": "medium",
    "badge": {
      "cls": "badge normal",
      "text": "🟡 Intermediário"
    },
    "key": "Mi Menor (Em)",
    "bpm": 140,
    "bpmLabel": "140 BPM (Estudo: 85)",
    "tab": "riff-symphony-of-destruction",
    "tips": [
      {
        "icon": "fa-solid fa-hand",
        "title": "Mão Direita",
        "html": "Técnica impecável de <strong>palm muting galopado</strong>. Mantenha a palma encostada suavemente na ponte para abafar."
      },
      {
        "icon": "fa-solid fa-hand-fist",
        "title": "Mão Esquerda",
        "html": "Pull-off <strong>3p2</strong> e <strong>1p0</strong>: puxe a corda ligeiramente para baixo para fazer a nota solta soar com clareza."
      },
      {
        "icon": "fa-solid fa-sliders",
        "title": "Técnica & Timbre",
        "html": "Timbre de <strong>Thrash Metal</strong> preciso e cortante. Ganho alto, médios presentes e afinação estrita em Mi."
      },
      {
        "icon": "fa-solid fa-stopwatch",
        "title": "Metrônomo",
        "html": "BPM Original: <strong>140</strong> | Início de Estudo: <strong>85 BPM</strong>. Pratique a contração rítmica das pausas."
      }
    ]
  }
];
