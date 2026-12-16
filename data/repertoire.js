/* ==========================================================================
   GuitarPulse — Repertório (renderizado por js/content-render.js)
   Por nível (easy / normal / hard). Cada card: title, icon, iconStyle?, badge {cls, text},
   blocks (na ordem): {p: html, style?} texto | {tab: id em data/tabs.js, style?} tablatura,
   actions?: barras de botões [{metro: bpm, label} | {teacher: índice, label}].
   ========================================================================== */
window.GP_DATA = window.GP_DATA || {};
window.GP_DATA.repertoire = {
  "easy": [
    {
      "title": "Sinfonia Nº9 (Ode à Alegria) - Beethoven",
      "icon": "fa-solid fa-music",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Melodia Clássica:</strong> Excelente exercício para treinar a leitura de melodia e digitação otimizada nas cordas D e A no tom de Dó Maior.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Parte 1 e 2</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "sinfonia-no9-ode-a-alegria-beethoven",
          "style": "overflow-x: auto;"
        },
        {
          "p": "<strong>Parte 3 e 4</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "sinfonia-no9-ode-a-alegria-beethoven-2",
          "style": "overflow-x: auto;"
        }
      ],
      "actions": [
        [
          {
            "metro": 90,
            "label": "Metrônomo (90 BPM)"
          }
        ]
      ]
    },
    {
      "title": "Smoke On The Water (Deep Purple)",
      "icon": "fa-solid fa-smoking",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>• <strong>Power Chords de 4ª (Double Stops):</strong> Toque as cordas D e G simultaneamente com palhetada para baixo.<br/>• <strong>Digitação:</strong> Cordas soltas na casa 0, dedos 1 e 2 na casa 3, e dedos 3 e 4 na casa 5 (com a blue note na casa 6).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "smoke-on-the-water-deep-purple",
          "style": "overflow-x: auto;"
        }
      ],
      "actions": [
        [
          {
            "metro": 112,
            "label": "Metrônomo (112 BPM)"
          },
          {
            "teacher": 1,
            "label": "Professor Virtual"
          }
        ]
      ]
    },
    {
      "title": "Eye Of The Tiger (Survivor)",
      "icon": "fa-solid fa-eye",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Staccato:</strong> Abafe rapidamente as cordas (tirando a pressão da mão esquerda) logo após tocar os acordes marcados, criando o clássico som \"seco\".",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Com Power Chords</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "eye-of-the-tiger-survivor",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Oh, Pretty Woman (Roy Orbison)",
      "icon": "fa-solid fa-glasses",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Salto de Cordas:</strong> Um ótimo treino para palhetar individualmente as cordas mais graves passando da corda E para A e D.<br/>\n                                • <strong>Sincronia:</strong> Mantenha a batida cravada com o bumbo da bateria para dar o swing da música.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Intro - Riff 1</strong> (Tocar 2 vezes)",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "oh-pretty-woman-roy-orbison"
        },
        {
          "p": "<strong>Intro - Riff 2</strong> (Tocar 4 vezes)",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "oh-pretty-woman-roy-orbison-2"
        }
      ]
    },
    {
      "title": "Seven Nation Army (The White Stripes)",
      "icon": "fa-solid fa-flag",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Dedo único:</strong> Você pode usar apenas o dedo indicador (ou médio)\n                                para deslizar pela corda A.<br/>\n                                • <strong>Ritmo:</strong> Preste atenção nas pausas. O riff dita o ritmo da marcha\n                                militar.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "seven-nation-army-the-white-stripes"
        }
      ],
      "actions": [
        [
          {
            "metro": 85,
            "label": "Metrônomo (85 BPM)"
          },
          {
            "teacher": 3,
            "label": "Professor Virtual"
          }
        ]
      ]
    },
    {
      "title": "Come As You Are (Nirvana)",
      "icon": "fa-solid fa-water",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Palhetada:</strong> Use palhetada alternada para mais agilidade, ou toque\n                                tudo para baixo focado no peso.<br/>\n                                • <strong>Afinação:</strong> Na original a guitarra está afinada um tom abaixo, mas\n                                na afinação padrão o treino funciona da mesma forma.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "come-as-you-are-nirvana"
        }
      ],
      "actions": [
        [
          {
            "metro": 120,
            "label": "Metrônomo (120 BPM)"
          },
          {
            "teacher": 2,
            "label": "Professor Virtual"
          }
        ]
      ]
    },
    {
      "title": "(I Can't Get No) Satisfaction (The Rolling Stones)",
      "icon": "fa-solid fa-music",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Simplicidade:</strong> Um dos riffs mais conhecidos, usando apenas uma\n                                corda e 3 casas.<br/>\n                                • <strong>Articulação:</strong> Repare que as últimas três notas (5-5-4) voltam de\n                                forma rápida e picotada.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "i-can-t-get-no-satisfaction-the-rolling-stones"
        }
      ]
    },
    {
      "title": "Tempo Perdido (Legião Urbana)",
      "icon": "fa-solid fa-clock",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Dedilhado:</strong> Deixe as notas soarem juntas (Arpejo).<br/>\n                                • <strong>Fluidez:</strong> Treine lentamente a transição entre os acordes de C,\n                                Am, Bm e Em.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "tempo-perdido-legiao-urbana"
        }
      ]
    },
    {
      "title": "Boys Don't Cry (The Cure)",
      "icon": "fa-solid fa-fire-flame-curved",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>• <strong>Palhetada:</strong> Alterne o movimento\n                                (baixo/cima) para ganhar velocidade.<br/>• <strong>Digitação:</strong> Deixe as\n                                cordas soarem livremente (arpejo) posicionando os dedos como se estivesse montando um\n                                acorde de A maior.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Parte\n                                    1</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "boys-don-t-cry-the-cure"
        },
        {
          "p": "<strong>Parte\n                                    2</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "boys-don-t-cry-the-cure-2"
        }
      ]
    },
    {
      "title": "Numb (Linkin Park)",
      "icon": "fa-solid fa-headphones",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>• <strong>Intro:</strong> Fique atento aos saltos de corda\n                                (da corda B para a e). Use a ponta dos dedos para não esbarrar nas cordas de\n                                baixo.<br/>• <strong>Power Chords (Refrão):</strong> Posicione o dedo 1 na nota\n                                grave e o dedo 3 (ou pestana do 3) nas cordas mais agudas.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Introdução / Melodia Sampler</strong><br/>Repetir 2x. Na segunda repetição, entra\n                                uma guitarra fazendo os acordes do refrão.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "numb-linkin-park"
        }
      ]
    },
    {
      "title": "Molly's Lips (Nirvana)",
      "icon": "fa-solid fa-face-smile",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>• <strong>Padrão de Ritmo:</strong> Palhetada solta e rápida\n                                (↓ ↓ ↑ ↓ ↑ ↓ ↑).<br/>• <strong>Power Chords:</strong> Apenas dois acordes (G5 e C5).\n                                O `0` significa que a corda D e G ficam soltas soando junto com as notas pressionadas\n                                para dar o som característico sujo do Grunge.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "molly-s-lips-nirvana"
        }
      ]
    },
    {
      "title": "Sunshine Of Your Love (Cream)",
      "icon": "fa-solid fa-sun",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Groove:</strong> Use a escala pentatônica de Blues. Muito vibrato no\n                                final.<br/>\n                                • <strong>Tempo:</strong> Foco no tempo exato de cada descida cromática.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "sunshine-of-your-love-cream"
        }
      ]
    },
    {
      "title": "Iron Man (Black Sabbath)",
      "icon": "fa-solid fa-bolt",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Power Chords:</strong> A música toda é montada sobre Power Chords.\n                                Mantenha a fôrma travada na mão esquerda.<br/>\n                                • <strong>Slide (/ e \\):</strong> Deslize os dedos para as casas marcadas sem parar\n                                de pressionar as cordas, para deixar as notas \"chorarem\".",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "iron-man-black-sabbath"
        }
      ]
    },
    {
      "title": "Under Pressure (Queen & David Bowie)",
      "icon": "fa-solid fa-music",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Precisão Rítmica:</strong> Riff clássico na corda D e corda A, excelente para treinar a precisão métrica de colcheias e semicolcheias.<br/>\n                                • <strong>Palhetada:</strong> Mantenha downstrokes regulares e finalize a frase na corda A solta com firmeza.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "under-pressure-queen-david-bowie",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "American Jesus (Bad Religion)",
      "icon": "fa-solid fa-cross",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Punk Rock Melódico:</strong> Riff em power chords fundamentais (A5, F5, C5, G5) com introdução melódica direta.<br/>\n                                • <strong>Pegada:</strong> Ataque descendente consistente e movimentação econômica da mão esquerda.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "american-jesus-bad-religion",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Breaking The Law (Judas Priest)",
      "icon": "fa-solid fa-handcuffs",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Digitação:</strong> Tocado na corda A (Lá) solta e casas 2 e 3, com resolução na corda E (Mi).<br/>\n                                • <strong>Articulação:</strong> Palhetada alternada estrita para manter o andamento constante de 95 BPM.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "breaking-the-law-judas-priest",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Smells Like Teen Spirit (Nirvana)",
      "icon": "fa-solid fa-burst",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Hino do Grunge:</strong> Sequência clássica de 4 power chords: F5 → Bb5 → Ab5 → Db5.<br/>\n                                • <strong>Batidas Abafadas (Scratches):</strong> Entre as trocas de acordes, solte levemente a pressão dos dedos sem tirá-los das cordas e dê 4 toques rítmicos abafados (X-X-X-X).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "smells-like-teen-spirit-nirvana",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "In The End (Linkin Park)",
      "icon": "fa-solid fa-clock-rotate-left",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Melodia Hipnótica:</strong> Adaptação para guitarra da melodia clássica de piano de Mike Shinoda.<br/>\n                                • <strong>Let Ring:</strong> Deixe as notas fluírem sem interrupção. Use os dedos 1, 3 e 4 nas cordas G, B e e.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "in-the-end-linkin-park",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Killing In The Name (Rage Against The Machine)",
      "icon": "fa-solid fa-bullhorn",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Afinação Drop D (D-A-D-G-B-E):</strong> Abaixe a 6ª corda (E) um tom para D.<br/>\n                                • <strong>Groove e Palm Muting:</strong> Toque a 6ª corda solta com abafamento pesado e execute as notas 3-4 e 2-3-2 com ataque percussivo.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "killing-in-the-name-rage-against-the-machine",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Aerials (System of a Down)",
      "icon": "fa-solid fa-wind",
      "badge": {
        "cls": "badge easy",
        "text": "EASY 🟢"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Arpejo Atmosférico:</strong> Tocado em afinação Drop D (ou Drop C original da banda).<br/>\n                                • <strong>Dedilhado Suave:</strong> As notas fluem nas cordas D e G enquanto a corda grave ressoa solta.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "aerials-system-of-a-down",
          "style": "overflow-x: auto;"
        }
      ]
    }
  ],
  "normal": [
    {
      "title": "Rock You Like a Hurricane (The Scorpions)",
      "icon": "fa-solid fa-hurricane",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Slide:</strong> Use o slide (\\) da casa 7 como recurso para mover a mão esquerda suavemente para a casa 3.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "rock-you-like-a-hurricane-the-scorpions",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Falling Away From Me (Korn)",
      "icon": "fa-solid fa-ghost",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Nu Metal Clássico:</strong> A banda originalmente usa guitarra de 7 cordas afinada em Lá (A D G C F A D), mas como essa melodia sinistra é tocada nas cordas mais agudas, você pode praticar as digitações exatas na afinação padrão.<br/>\n                                • <strong>Timbre e Precisão:</strong> Deixe o som limpo com um toque de Chorus e foque na precisão do dedilhado nas casas 14, 15 e 17.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Intro</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "falling-away-from-me-korn"
        }
      ]
    },
    {
      "title": "Let It Happen (Solo) (Tame Impala)",
      "icon": "fa-solid fa-guitar",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Melodia:</strong> Solo marcante na região mais aguda do braço (casas 8 a 12).<br/>\n                                • <strong>Sincronia:</strong> Atenção à palhetada alternada rápida nas notas agrupadas (10-12-10-9).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Parte 1</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "let-it-happen-solo-tame-impala"
        },
        {
          "p": "<strong>Parte 2</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "let-it-happen-solo-tame-impala-2"
        }
      ]
    },
    {
      "title": "Black No. 1 (Type O Negative)",
      "icon": "fa-solid fa-moon",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Sustentação e Afinação:</strong> Mantenha o ritmo bem arrastado característico do estilo Doom Metal.<br/>\n                                • <strong>Power Chords e Saltos:</strong> Pratique as rápidas trocas e o slide mais esticado na corda grave (casa 7 para a 10).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Riff 1</strong> (Tocar 3 vezes)",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "black-no-1-type-o-negative"
        },
        {
          "p": "<strong>Riff 2</strong> (Tocar 3 vezes)",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "black-no-1-type-o-negative-2"
        },
        {
          "p": "<strong>Riff 3</strong> (Tocar 3 vezes)",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "black-no-1-type-o-negative-3"
        }
      ]
    },
    {
      "title": "Otherside (Red Hot Chili Peppers)",
      "icon": "fa-solid fa-pepper-hot",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Deslocamento no Braço:</strong> O riff é tocado mais acima no braço (cordas A e D), exigindo destreza para mudar rápido da casa 7 para a 14.<br/>\n                                • <strong>Palhetada:</strong> Treine a palhetada alternada rápida nas notas repetidas.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Parte 1 de 3</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "otherside-red-hot-chili-peppers"
        },
        {
          "p": "<strong>Parte 2 de 3</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "otherside-red-hot-chili-peppers"
        },
        {
          "p": "<strong>Parte 3 de 3</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "otherside-red-hot-chili-peppers-2"
        }
      ],
      "actions": [
        [
          {
            "metro": 123,
            "label": "Metrônomo (123 BPM)"
          }
        ]
      ]
    },
    {
      "title": "Back In Black (AC/DC)",
      "icon": "fa-solid fa-bell",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Power Chords e Abafamento:</strong> Toque E, D, A. Pare o som\n                                imediatamente após cada acorde com a mão.<br/>\n                                • <strong>Pestana:</strong> No lick final, use pequenos bends nas notas.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "back-in-black-ac-dc"
        }
      ]
    },
    {
      "title": "Day Tripper (The Beatles)",
      "icon": "fa-solid fa-car",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Fluidez:</strong> Riff longo e melódico misturando várias cordas.<br/>\n                                • <strong>Alternada:</strong> Use palhetada para baixo e para cima.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "day-tripper-the-beatles"
        }
      ]
    },
    {
      "title": "Cocaine (Eric Clapton)",
      "icon": "fa-solid fa-snowflake",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Power Chords de 4ª:</strong> Toque os intervalos de duas notas nas cordas\n                                D e G.<br/>\n                                • <strong>Swing:</strong> Cuidado com o tempo exato das duas notas rápidas (7-7).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "cocaine-eric-clapton"
        }
      ]
    },
    {
      "title": "For Whom The Bell Tolls (Metallica)",
      "icon": "fa-solid fa-skull-crossbones",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>• <strong>Digitação Cromática:</strong> Comece com o dedo 4\n                                (mindinho) na casa 7, dedo 3 na 6, dedo 2 na 5 e dedo 1 na 4.<br/>•\n                                <strong>Sincronia:</strong> Pratique lentamente para sincronizar a palhetada exata com o\n                                momento que o dedo aperta a corda.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "for-whom-the-bell-tolls-metallica"
        }
      ]
    },
    {
      "title": "Do I Wanna Know? (Arctic Monkeys)",
      "icon": "fa-solid fa-water",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>h</strong> = Hammer-on (toque a primeira casa e \"martele\" o dedo na\n                                segunda sem palhetar de novo).<br/>\n                                • <strong>/</strong> = Slide (deslize o dedo da primeira casa até a segunda).<br/>\n                                • <strong>~</strong> = Vibrato (trema levemente o dedo na corda para dar\n                                expressividade à nota).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "do-i-wanna-know-arctic-monkeys"
        }
      ]
    },
    {
      "title": "Wicked Game (Chris Isaak)",
      "icon": "fa-solid fa-moon",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Harmonia de Base:</strong> Toda a atmosfera é criada sobre a progressão clássica de acordes <strong>Bm - A - E</strong>.<br/>\n                                • <strong>Bends (b):</strong> Nas notas <code>4b</code> (corda Sol) e <code>6b</code> (corda Si), aplique bends sutis de meio tom com vibrato expressivo e sustain, deixando as notas cantarem com reverb/delay.<br/>\n                                • <strong>Slides (s):</strong> O <code>7-s-0</code> desce da casa 7 liberando a corda Si solta. Na Parte 2, o slide <code>1-2-2s4</code> na corda Sol conecta a melodia com fluidez.<br/>\n                                • <strong>Dedilhado &amp; Saltos:</strong> Na Parte 2, atenção ao salto de corda da corda Ré (casa 4) direto para a corda mizinha aguda (casa 2).",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>[Intro] - Parte 1 (00:00 - 00:17) • Harmonia: Bm • A • E</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "wicked-game-chris-isaak",
          "style": "overflow-x: auto;"
        },
        {
          "p": "<strong>Parte 2 (00:18 - 00:34) (2x)</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "wicked-game-chris-isaak-2",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Behind Blue Eyes (Limp Bizkit)",
      "icon": "fa-solid fa-eye",
      "iconStyle": "color: #60a5fa;",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Dedilhado &amp; Arpejo (Mão Direita):</strong> O <strong>Polegar (P)</strong> toca o baixo tônica de cada acorde (6ª corda no <code>Em</code> e <code>G6</code>; 4ª corda no <code>Dsus2</code>; 5ª corda no <code>Cadd9</code> e <code>Asus2</code>). Os dedos <strong>Indicador (I)</strong>, <strong>Médio (M)</strong> e <strong>Anelar (A)</strong> arpejam as cordas Sol, Si e Mizinha. Deixe todas as notas soarem juntas (<em>let ring</em>), como se fosse um piano.<br/>\n                                • <strong>Montagem dos Acordes Abertos (Mão Esquerda):</strong><br/>\n                                  • <strong>Em:</strong> Dedos 1 e 2 na casa 2 das cordas A e D. O início tem um rolamento descendente suave (0-2-2-0) antes do arpejo.<br/>\n                                  • <strong>G6:</strong> Dedo 2 na 6ª corda (casa 3) e Dedo 1 na 5ª corda (casa 2), mantendo a 1ª corda solta (a nota Mi é a 6ª que dá a cor melancólica).<br/>\n                                  • <strong>Dsus2:</strong> Fôrma clássica de Ré Maior, mas <em>sem</em> o dedo médio na 1ª corda (deixe a mizinha solta soar).<br/>\n                                  • <strong>Cadd9:</strong> Dedo 3 na 5ª corda (casa 3), Dedo 2 na 4ª corda (casa 2) e trave o <strong>Dedo 4 (mindinho) na 2ª corda (casa 3)</strong> com mizinha solta.<br/>\n                                  • <strong>Transição A / Asus4 \\ A:</strong> No final do Verso 1, passe do dedilhado para batidas rítmicas rápidas no Lá Maior. Use o mindinho na casa 3 da corda Si para formar o <code>Asus4</code> e retire-o para voltar ao <code>A</code>.<br/>\n                                • <strong>Andamento &amp; Metrônomo:</strong> Gravada em aprox. <strong>65 BPM</strong>. Inicie os treinos em 50 BPM para sincronizar perfeitamente as trocas de baixos entre a 6ª, 4ª e 5ª cordas.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>[Intro]</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "behind-blue-eyes-limp-bizkit",
          "style": "overflow-x: auto;"
        },
        {
          "p": "<strong>[Verse 1] (x2)</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "behind-blue-eyes-limp-bizkit-2",
          "style": "overflow-x: auto;"
        },
        {
          "p": "<strong>[Chorus / Refrão] • Acordes Abertos &amp; Batida (4/4)</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "behind-blue-eyes-limp-bizkit-3",
          "style": "overflow-x: auto;"
        },
        {
          "p": "<strong>[Bridge / Ponte] • Crescendo (\"When my fist clenches...\")</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "behind-blue-eyes-limp-bizkit-4",
          "style": "overflow-x: auto;"
        }
      ],
      "actions": [
        [
          {
            "metro": 65,
            "label": "Metrônomo (65 BPM)"
          },
          {
            "teacher": 0,
            "label": "Professor Virtual"
          }
        ]
      ]
    },
    {
      "title": "Sweet Child O' Mine (Guns N' Roses)",
      "icon": "fa-solid fa-gun",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Pulo de Cordas:</strong> Arpejo célebre de Slash exigindo coordenação precisa entre as cordas D, G e B.<br/>\n                                • <strong>Dedo Âncora:</strong> Mantenha os dedos da mão esquerda estáveis na casa 12 a 15.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "sweet-child-o-mine-guns-n-roses",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Crazy Train (Ozzy Osbourne)",
      "icon": "fa-solid fa-train",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Pedal Note:</strong> Toque a nota Fá# (corda E casa 2) de forma contínua enquanto desenha a melodia na corda A.<br/>\n                                • <strong>Palhetada:</strong> Movimento alternado rigoroso com leve palm muting.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "crazy-train-ozzy-osbourne",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "When I Come Around (Green Day)",
      "icon": "fa-solid fa-rotate-right",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Cadência Pop Punk:</strong> Sequência clássica G5 - D5 - Em5 - C5 com transições ágeis.<br/>\n                                • <strong>Palhetada &amp; Palm Muting:</strong> Toques descendentes com acentos rítmicos marcantes.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "when-i-come-around-green-day",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Self Esteem (The Offspring)",
      "icon": "fa-solid fa-heart-pulse",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Síncope:</strong> Riff icônico de introdução alternando cordas soltas com batidas em power chords A5, F5, C5, G5.<br/>\n                                • <strong>Pressão:</strong> Ataque forte de palheta com abafamento preciso nas pausas.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "self-esteem-the-offspring",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Paranoid (Black Sabbath)",
      "icon": "fa-solid fa-skull",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>O Clássico dos Riffs de Metal:</strong> O riff de introdução usa a escala pentatônica de Mi menor na casa 12.<br/>\n                                • <strong>Hammer-On Rápido:</strong> Faça o hammer-on da casa 12 para a 14 com os dedos 1 e 3 sem palhetar a segunda nota, mantendo a pegada firme.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "paranoid-black-sabbath",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "My Own Summer (Shove It) (Deftones)",
      "icon": "fa-solid fa-sun",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Riff Pesado de Nu Metal:</strong> Tocado em Drop D (ou Drop C# original).<br/>\n                                • <strong>Slides e Pausas:</strong> Salte da 6ª corda solta para as casas 11 e 12, fazendo o slide descendente 11\\8 e 8\\7 com precisão rítmica.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "my-own-summer-shove-it-deftones",
          "style": "overflow-x: auto;"
        }
      ]
    },
    {
      "title": "Symphony of Destruction (Megadeth)",
      "icon": "fa-solid fa-radiation",
      "badge": {
        "cls": "badge normal",
        "text": "NORMAL 🟡"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Palm Muting de Thrash Metal:</strong> O ataque percussivo e constante na 6ª corda solta dá o peso e a pulsação do riff.<br/>\n                                • <strong>Pull-Off Rápido:</strong> Puxe da casa 1 para a corda solta (1p0) e na 5ª corda da casa 3 para a 2 (3p2) com agilidade.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "symphony-of-destruction-megadeth",
          "style": "overflow-x: auto;"
        }
      ]
    }
  ],
  "hard": [
    {
      "title": "Black Dog (Led Zeppelin)",
      "icon": "fa-solid fa-dog",
      "badge": {
        "cls": "badge hard",
        "text": "HARD 🔴"
      },
      "blocks": [
        {
          "p": "<strong>Como tocar:</strong><br/>\n                                • <strong>Groove e Técnicas:</strong> Padrão complexo usando Bend (b), Hammer-On (h) e Pull-Off (p). Utilize os dedos 1 e 3 na maior parte do tempo.<br/>\n                                • <strong>Bends Rápidos:</strong> Nas notas com Bend (5b), dê uma pequena puxada para baixo com o dedo 1 para \"desafinar\" levemente a nota antes de seguir.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "black-dog-led-zeppelin",
          "style": "overflow-x: auto;"
        }
      ],
      "actions": [
        [
          {
            "metro": 82,
            "label": "Metrônomo (82 BPM)"
          }
        ]
      ]
    },
    {
      "title": "Enter Sandman (Metallica)",
      "icon": "fa-solid fa-skull",
      "badge": {
        "cls": "badge hard",
        "text": "HARD 🔴"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Intro Clean:</strong> Deixe as cordas soarem (ring out) dedilhando com a\n                                palheta.<br/>\n                                • <strong>Main Riff (Distorção):</strong> Palhetada rápida usando slide (/) para\n                                agressividade.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "enter-sandman-metallica"
        }
      ],
      "actions": [
        [
          {
            "metro": 123,
            "label": "Metrônomo (123 BPM)"
          }
        ]
      ]
    },
    {
      "title": "Beat It (Michael Jackson)",
      "icon": "fa-solid fa-crown",
      "badge": {
        "cls": "badge hard",
        "text": "HARD 🔴"
      },
      "blocks": [
        {
          "p": "<strong>Como\n                                    tocar:</strong><br/>\n                                • <strong>Groove:</strong> Riff marcante gravado pelo Steve Lukather (Toto). Toque as notas graves com firmeza.<br/>\n                                • <strong>Ligados:</strong> Preste atenção na transição em hammer-on (2h4) para dar o efeito correto à melodia.",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "p": "<strong>Parte 1 de 2</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;"
        },
        {
          "tab": "beat-it-michael-jackson"
        },
        {
          "p": "<strong>Parte 2 de 2</strong>",
          "style": "color: var(--text-muted); font-size: 0.9rem; margin: 15px 0 10px;"
        },
        {
          "tab": "beat-it-michael-jackson-2"
        }
      ],
      "actions": [
        [
          {
            "metro": 138,
            "label": "Metrônomo (138 BPM)"
          }
        ]
      ]
    }
  ]
};
