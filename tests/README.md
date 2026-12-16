# Testes do GuitarPulse

Bateria de ponta a ponta que valida a **escuta por microfone** (`js/string-listener.js`) e a interface
(Jornada, Treino de Agilidade, Laboratório de Acordes, Professor Virtual, afinador).

O "microfone" é um áudio sintetizado (`audio/generate.py`): cordas (Karplus-Strong e síntese aditiva),
voz, fala, TV, palmas, clique de metrônomo, assobio, batida, microfone de notebook, cordas desafinadas,
clique de contato, polegar, palhetada rápida, ligados e arpejos. O Chromium recebe esse WAV como
dispositivo de captura falso.

## Preparar (uma vez)

```bash
cd tests
npm install
npx playwright install chromium
python3 -m pip install -r requirements.txt   # numpy e scipy (use um venv se preferir)
```

## Rodar

```bash
node run-all.mjs                         # servidor local na raiz do projeto
node run-all.mjs --url https://guitarpulse-smoky.vercel.app   # valida o site publicado
node run-all.mjs --only notas,acordes    # grupos: conteudo, midi, notas, acordes, cordas, ataques, dificeis, interface, fluxos
node run-all.mjs --regen                 # regenera os áudios
```

Sai com código 1 se qualquer critério falhar. Os áudios gerados ficam em `tests/.audio/` (ignorado pelo git).

## Critérios

| Grupo | Critério |
|---|---|
| notas | 11/11 notas nos dois tipos de microfone; voz, fala, palmas, clique, assobio e batida ignorados; escuta no AudioWorklet; 11/11 e zero falsos positivos com a página travando 250 ms a cada 0,4 s e sem quadros de tela (aba em segundo plano); a 1ª nota é ouvida mesmo com o worklet chegando 1,5 s atrasado |
| acordes | acorde esperado reconhecido (mín. 6/7 no microfone comum, 5/7 no de notebook, que corta os graves); **nenhum** acorde diferente aceito (42 combinações, inclui Em×E e D×Dm); voz/ruído não viram acorde |
| cordas | 6 cordas afinadas, ±30¢ e +55¢ aceitas; a casa 1 de cada corda recusada (60/60) |
| ataques | clique de contato, corpo "abrindo" e polegar (≥ 17/18), zero falsos positivos |
| difíceis | mínimos de palhetada rápida, nota repetida, ligados e dedilhado suave; zero falsos positivos, inclusive com TV |
| midi | dispositivo MIDI simulado: Laboratório, Professor e Jornada recebem as notas; um único acesso MIDI; metrônomo no AudioContext único |
| interface | toda `data-action` resolve para uma função e não há handler inline; menu destaca a aba; cliques reais (menu, busca, filtros, Cronograma, Exercícios, maestria de riffs, lição da Jornada); biblioteca de tablaturas; lição completa salva progresso; atalho do Professor |
| fluxos | lição e tablatura pelo microfone (100%), Laboratório, Professor e afinador com corda desafinada |
| conteudo | menu e 7 abas idênticos ao retrato de referência (`fixtures/content-baseline.json`): textos, tablaturas, estrutura, estilos e ação de cada botão. Atualize com `node snapshot.mjs --write` **somente** quando a mudança de conteúdo for intencional |

Pontos fracos conhecidos (medidos, sem mínimo ainda): arpejo com cordas soando e reconhecimento de acordes em microfone de notebook.
