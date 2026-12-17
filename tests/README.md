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
node run-all.mjs --only notas,acordes    # grupos: conteudo, midi, notas, reais, suaves, reverb, carga, acordes, cordas, ataques, dificeis, interface, fluxos
node run-all.mjs --regen                 # regenera os áudios
node rules.mjs                           # reproduz decisões reais (diagnósticos) nas regras da escuta
PYTHON=/caminho/venv/bin/python3 node run-all.mjs   # Python com numpy/scipy, se não for o python3 do sistema
```

Sai com código 1 se qualquer critério falhar. Os áudios gerados ficam em `tests/.audio/` (ignorado pelo git).

## Critérios

| Grupo | Critério |
|---|---|
| notas | 11/11 notas nos dois tipos de microfone; voz, fala, palmas, clique, assobio e batida ignorados; escuta no AudioWorklet; 11/11 e zero falsos positivos com a página travando 250 ms a cada 0,4 s e sem quadros de tela (aba em segundo plano); a 1ª nota é ouvida mesmo com o worklet chegando 1,5 s atrasado |
| laboratorio | o **mesmo áudio** pela Jornada e pelo Laboratório (aba Treinador) de verdade: corda a corda (5 acordes dedilhados deixando soar, Dó com a Si errada, palma e voz) com no máx. 1 corda de diferença, corda errada e ruídos nunca aceitos; batida trocando o acorde selecionado (mín. 6/7 e 5/7 no notebook) e acorde diferente do selecionado nunca aceito; acordes reconhecidos ficam no progresso (`gp_lab_v1`) e no histórico, o trocado não grava nada |
| acordes | acorde esperado reconhecido (mín. 6/7 no microfone comum, 5/7 no de notebook, que corta os graves); **nenhum** acorde diferente aceito (42 combinações, inclui Em×E e D×Dm); voz/ruído não viram acorde |
| cordas | 6 cordas afinadas, ±30¢ e +55¢ aceitas; a casa 1 de cada corda recusada (60/60) |
| ataques | clique de contato, corpo "abrindo" e polegar (≥ 17/18), zero falsos positivos |
| difíceis | mínimos de palhetada rápida, nota repetida, ligados e dedilhado suave; zero falsos positivos, inclusive com TV |
| reais | decisões reais de um violão (diagnóstico copiado do site, `fixtures/diag-real-*.json`): toques de corda aceitos, inclusive corda grave tocada com o dedo; cliques, batidas, resíduos e notas falsas recusados; mesma nota logo depois só com ataque de verdade |
| carga | com a página travando 120 ms a cada 0,4 s (máquina ocupada): ataques reais, casos difíceis com TV e reverberação sem nenhuma nota a mais |
| reverb | cada corda tocada uma vez, com reverberação de sala e batimento, vira exatamente 1 nota mesmo com a próxima nota igual esperando |
| suaves | cordas graves fortes soando sem parar: o ruído do ambiente não sobe com elas e nenhuma nota suave por cima sai com a altura da corda forte |
| midi | dispositivo MIDI simulado: Laboratório, Professor e Jornada recebem as notas; no Laboratório o acorde segurado conta 1 vez, nota fora do acorde não vale e o desafio dá 1 ponto por acorde; um único acesso MIDI; metrônomo no AudioContext único |
| interface | perfis locais (entrada, progresso herdado, isolamento entre perfis) e histórico; **varredura** que abre todos os itens de todas as abas (músicas, exercícios, riffs, dias, acordes, lições e tablaturas da Jornada) sem erro e com controles válidos; Laboratório pela lista (filtro, busca, casas reais acima da 5ª, desafio) e "Batida"/"Dedilhado" marcados como som do próprio site; toda `data-action` resolve para uma função e não há handler inline; menu destaca a aba; cliques reais (menu, busca e filtros das Músicas, abas antigas redirecionam, “Treinar” abre a música na Jornada, Cronograma, Exercícios, música dominada, lição da Jornada); biblioteca de tablaturas; lição completa salva progresso; atalho do Professor |
| fluxos | lição e tablatura pelo microfone (100%); um toque marca só a 1ª nota de "Mi, Mi" (com reverberação, microfone de notebook, sem reverberação e com reexcitação leve); Laboratório, Professor e afinador com corda desafinada |
| conteudo | os 54 acordes de `data/chords.js` conferidos casa a casa (`node check-chords.cjs`); menu e 7 abas idênticos ao retrato de referência (`fixtures/content-baseline.json`): textos, tablaturas, estrutura, estilos e ação de cada botão. Atualize com `node snapshot.mjs --write` **somente** quando a mudança de conteúdo for intencional |

Pontos fracos conhecidos (medidos, sem mínimo ainda): arpejo com cordas soando e reconhecimento de acordes em microfone de notebook.
