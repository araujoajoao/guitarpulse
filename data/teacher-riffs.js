/* ==========================================================================
   GuitarPulse — Riffs do Professor Virtual (treino nota a nota)
   Só o que é próprio do Professor: id (chave do progresso na Jornada), riff (id do card
   em data/riffs.js — de lá vêm título, artista, tom e dificuldade), bpm (andamento do
   treino nota a nota) e notes [{note, midi, string (1 = Mi aguda … 6 = Mi grave), fret, text}].
   A ordem importa: os botões openRiffInTeacher(n) dos cards usam o índice.
   ========================================================================== */
window.GP_DATA = window.GP_DATA || {};
window.GP_DATA.teacherRiffs = [
  {
    "id": "behind-blue-eyes",
    "riff": "riff-29",
    "bpm": 65,
    "notes": [
      {"note":"E2","midi":40,"string":6,"fret":0,"text":"Baixo Em (corda 6 solta)"},
      {"note":"B2","midi":47,"string":5,"fret":2,"text":"Dedo 1 na corda A"},
      {"note":"E3","midi":52,"string":4,"fret":2,"text":"Dedo 2 na corda D"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Corda G solta"},
      {"note":"E4","midi":64,"string":1,"fret":0,"text":"Mizinha aguda solta"},
      {"note":"B3","midi":59,"string":2,"fret":0,"text":"Corda B solta"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Corda G solta"},
      {"note":"G2","midi":43,"string":6,"fret":3,"text":"Baixo G6 (Dedo 2 na corda 6 casa 3)"},
      {"note":"B2","midi":47,"string":5,"fret":2,"text":"Dedo 1 na corda A casa 2"},
      {"note":"D3","midi":50,"string":4,"fret":0,"text":"Corda D solta"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Corda G solta"},
      {"note":"E4","midi":64,"string":1,"fret":0,"text":"Mizinha aguda solta"},
      {"note":"B3","midi":59,"string":2,"fret":0,"text":"Corda B solta"},
      {"note":"D3","midi":50,"string":4,"fret":0,"text":"Baixo Dsus2 (Corda D solta)"},
      {"note":"A3","midi":57,"string":3,"fret":2,"text":"Dedo 1 na corda G casa 2"},
      {"note":"D4","midi":62,"string":2,"fret":3,"text":"Dedo 3 na corda B casa 3"},
      {"note":"E4","midi":64,"string":1,"fret":0,"text":"Mizinha solta (o sus2)"},
      {"note":"C3","midi":48,"string":5,"fret":3,"text":"Baixo Cadd9 (Dedo 3 na corda A casa 3)"},
      {"note":"E3","midi":52,"string":4,"fret":2,"text":"Dedo 2 na corda D casa 2"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Corda G solta"},
      {"note":"D4","midi":62,"string":2,"fret":3,"text":"Dedo 4 na corda B casa 3"}
    ]
  },
  {
    "id": "smoke-on-water",
    "riff": "riff-1",
    "bpm": 80,
    "notes": [
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Cordas D e G soltas"},
      {"note":"Bb3","midi":58,"string":3,"fret":3,"text":"Casa 3 (Dedos 1 e 2)"},
      {"note":"C4","midi":60,"string":3,"fret":5,"text":"Casa 5 (Dedos 3 e 4)"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Cordas D e G soltas"},
      {"note":"Bb3","midi":58,"string":3,"fret":3,"text":"Casa 3"},
      {"note":"Db4","midi":61,"string":3,"fret":6,"text":"Casa 6 (Blue Note)"},
      {"note":"C4","midi":60,"string":3,"fret":5,"text":"Casa 5"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Cordas D e G soltas"},
      {"note":"Bb3","midi":58,"string":3,"fret":3,"text":"Casa 3"},
      {"note":"C4","midi":60,"string":3,"fret":5,"text":"Casa 5"},
      {"note":"Bb3","midi":58,"string":3,"fret":3,"text":"Casa 3"},
      {"note":"G3","midi":55,"string":3,"fret":0,"text":"Resolve em Sol solto"}
    ]
  },
  {
    "id": "come-as-you-are",
    "riff": "riff-3",
    "bpm": 110,
    "notes": [
      {"note":"E2","midi":40,"string":6,"fret":0,"text":"6ª corda solta"},
      {"note":"E2","midi":40,"string":6,"fret":0,"text":"6ª corda solta"},
      {"note":"F2","midi":41,"string":6,"fret":1,"text":"Casa 1 (Dedo 1)"},
      {"note":"F#2","midi":42,"string":6,"fret":2,"text":"Casa 2 (Dedo 2)"},
      {"note":"A2","midi":45,"string":5,"fret":0,"text":"5ª corda solta"},
      {"note":"F#2","midi":42,"string":6,"fret":2,"text":"Retorna casa 2"},
      {"note":"A2","midi":45,"string":5,"fret":0,"text":"5ª corda solta"},
      {"note":"F#2","midi":42,"string":6,"fret":2,"text":"Casa 2"},
      {"note":"F2","midi":41,"string":6,"fret":1,"text":"Casa 1"},
      {"note":"E2","midi":40,"string":6,"fret":0,"text":"Corda solta"},
      {"note":"B2","midi":47,"string":5,"fret":2,"text":"Corda A casa 2"}
    ]
  },
  {
    "id": "seven-nation-army",
    "riff": "riff-2",
    "bpm": 120,
    "notes": [
      {"note":"E3","midi":52,"string":4,"fret":2,"text":"Corda D casa 2 (ou A casa 7)"},
      {"note":"E3","midi":52,"string":4,"fret":2,"text":"Repete E3"},
      {"note":"G3","midi":55,"string":4,"fret":5,"text":"Corda D casa 5"},
      {"note":"E3","midi":52,"string":4,"fret":2,"text":"Corda D casa 2"},
      {"note":"D3","midi":50,"string":4,"fret":0,"text":"Corda D solta"},
      {"note":"C3","midi":48,"string":5,"fret":3,"text":"Corda A casa 3"},
      {"note":"B2","midi":47,"string":5,"fret":2,"text":"Corda A casa 2"}
    ]
  },
  {
    "id": "smells-like-teen-spirit",
    "riff": "riff-36",
    "bpm": 116,
    "notes": [
      {"note":"F2","midi":41,"string":6,"fret":1,"text":"Baixo F5 (corda 6 casa 1)"},
      {"note":"C3","midi":48,"string":5,"fret":3,"text":"Quinta C (corda 5 casa 3)"},
      {"note":"Bb2","midi":46,"string":5,"fret":1,"text":"Baixo Bb5 (corda 5 casa 1)"},
      {"note":"F3","midi":53,"string":4,"fret":3,"text":"Quinta F (corda 4 casa 3)"},
      {"note":"G#2","midi":44,"string":6,"fret":4,"text":"Baixo Ab5 (corda 6 casa 4)"},
      {"note":"D#3","midi":51,"string":5,"fret":6,"text":"Quinta Eb (corda 5 casa 6)"},
      {"note":"C#3","midi":49,"string":5,"fret":4,"text":"Baixo Db5 (corda 5 casa 4)"},
      {"note":"G#3","midi":56,"string":4,"fret":6,"text":"Quinta Ab (corda 4 casa 6)"}
    ]
  },
  {
    "id": "in-the-end",
    "riff": "riff-37",
    "bpm": 105,
    "notes": [
      {"note":"D4","midi":62,"string":2,"fret":3,"text":"Melodia D4 (corda B casa 3)"},
      {"note":"G4","midi":67,"string":1,"fret":3,"text":"Salto G4 (corda e casa 3)"},
      {"note":"F#4","midi":66,"string":1,"fret":2,"text":"Dedo 1 F#4 (corda e casa 2)"},
      {"note":"D4","midi":62,"string":2,"fret":3,"text":"Retorna D4 (corda B casa 3)"},
      {"note":"G4","midi":67,"string":1,"fret":3,"text":"Salto G4 (corda e casa 3)"},
      {"note":"F#4","midi":66,"string":1,"fret":2,"text":"Dedo 1 F#4 (corda e casa 2)"},
      {"note":"D4","midi":62,"string":2,"fret":3,"text":"Resolve em D4"}
    ]
  }
];
