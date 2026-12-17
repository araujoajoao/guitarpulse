# GuitarPulse - Agent Guidelines & Rules

## 1. Regra Obrigatória: Consulta ao Professor de Guitarra
Sempre que for adicionada, editada ou postada qualquer nova música, riff ou tablatura no projeto **GuitarPulse**, o agente **DEVE OBRIGATORIAMENTE** consultar o **Professor de Guitarra** (definido na skill `guitar-hub-frontend` e em `.agents/rules/guitar-teacher.md`) para:
1. **Definir o Nível de Dificuldade:**
   - 🟢 **Iniciante (`easy`):** 1 a 2 cordas, fôrmas abertas básicas sem pestana, casas 0 a 5, até 90 BPM.
   - 🟡 **Intermediário (`normal` / `medium`):** arpejos/dedilhados de 3+ cordas (P-I-M-A), extensões (sus2, add9, 7ª), slides, bends leves, síncopes, 65 a 130 BPM.
   - 🔴 **Avançado (`hard`):** pestanas complexas, bends de 1 a 1.5 tom, palhetada veloz (>120 BPM semicolcheias), métricas irregulares (7/4), técnicas combinadas.
2. **Gerar os 4 Eixos Didáticos de "Como Tocar":**
   - **Mão Direita:** Palhetada (alternada, downstroke, palm muting) ou Dedilhado (mapeamento exato de P, I, M, A por corda).
   - **Mão Esquerda:** Digitação (dedos 1 a 4), fôrmas, dedos-âncora e ergonomia.
   - **Técnica & Dinâmica:** *Let ring*, articulações e timbre.
   - **Metrônomo:** BPM original, BPM de treino (50-70%) e progressão gradual.
3. **Conteúdo como dados (fonte única):**
   - A tablatura entra **uma vez** em `data/tabs.js` (id + texto ASCII).
   - A música entra **uma vez** em `data/songs.js` (aba `#musicas`): `level` (`easy`, `normal` ou `hard`), `key`, `bpm` (original), `practiceBpm` (50–70%), `parts` [{label, tab}] (o 1º é o riff principal), `howto` e `tips` (os 4 eixos). Contadores, filtros e busca são calculados sozinhos.
   - Treino nota a nota do Professor Virtual: `data/teacher-riffs.js` (notas + dicas por nota), apontando para o `id` da música em `data/songs.js` (e o campo `teacher` da música aponta para o índice dele).
   - Lições guiadas da Jornada: `data/journey-lessons.js` (eventos nota/acorde + os 4 eixos em `tips`).
   - Exercícios técnicos: `data/exercises.js` (categoria, nível, `bpm` inicial e `goalBpm`, `tab`, os 4 eixos em `tips`), montados por `js/exercises.js`.
   - Tablaturas do Cronograma usam `<pre data-tab="id"></pre>`. Eles são preenchidos por `js/content-render.js`; as músicas, por `js/songs.js`. A Jornada importa automaticamente para o Treino de Agilidade.
4. **Treinador Interativo Nativo (Web MIDI API & Web Audio API / Microfone):**
   - O projeto possui o módulo de feedback em tempo real com **Web MIDI API** e detecção por **Microfone** em `#guitar-teacher` e no módulo `#treinador` (SPA nativa).
5. **Escuta de Cordas Unificada & Treino de Agilidade:**
   - Controles usam `data-action`/`data-args` (delegação em `js/actions.js`), nunca `onclick` inline; ações de módulos ficam em `GPActions.register`.
   - A **Jornada** é uma aba independente (`#jornada`, `showTab('jornada')`); o `#treinador` contém só o Laboratório de Acordes.
   - Toda escuta por microfone (Jornada, Laboratório de Acordes, Professor Virtual) usa **somente** `js/string-listener.js` (`window.GPListener`). Não crie outra detecção de altura: chame `GPListener.start('<dono>')`, defina `expectNote(midi, {legato})` / `expectChord(acorde)` e filtre os eventos por `d.owner`.
   - Toda tablatura ASCII do site é importada automaticamente para o **Treino de Agilidade** da Jornada (`js/tab-library.js`). Para isso, mantenha o formato: 6 linhas `e|`, `B|`, `G|`, `D|`, `A|`, `E|` (de cima para baixo), rótulos de trecho como `[Intro]:`, o nível e o BPM (`level`/`practiceBpm` em `data/songs.js`; `startMetronomeAt(N)` nos cards da página), e cite afinações alternativas no texto (ex.: "Drop D", "meio tom abaixo").

## 2. Perfis e histórico
- O "login" é por **perfis locais** (`js/profile.js`, carregado logo após `js/actions.js`): o progresso do perfil ativo fica nas chaves normais do `localStorage` e o dos demais em `gp_profile_<id>`. Toda chave nova de **progresso do aluno** entra em `PROFILE_KEYS`; configurações do aparelho (microfone, entrada) não.
- Atividades relevantes vão para o histórico com `GPHistory.log(tipo, {id, title, ...})` (ou `GPHistory.once` para no máximo uma por dia) e ganham um texto em `EVENT_VIEW` (aba Perfil).

## 3. Estilo visual
- Tema "escuro sóbrio" em `css/theme.css` (carregado por último): fundo grafite liso, linhas finas, cantos de 4px, um azul de destaque (`#009AFF`), títulos em Newsreader (serifa) e texto em Inter. Nada de vidro fosco, brilho ou gradiente decorativo; brilho só como sinal (batida do metrônomo, afinador, nota atual).
- Cada aba tem `data-label` no cabeçalho ("01 — Cronograma") e segue o modelo lista → item aberto (classes `sg-*` de `css/study.css`).


## 4. Branches e contribuição
- Todo commit segue o [CONTRIBUTING.md](CONTRIBUTING.md): mensagens em Conventional Commits (`feat:`, `fix:`, `docs:`…), checadas pelo workflow `validacao`.
- Trabalhe na `develop`; Pull Requests de terceiros entram só na `develop`. A `main` (produção, Vercel) é protegida e recebe apenas a `develop`; o mantenedor (araujoajoao) tem bypass para publicar direto.
- Mantenha `develop` e `main` iguais sempre que possível: publique com fast-forward da `develop` na `main` e envie as duas; o workflow `sincronizar-develop` avança a `develop` depois de cada push na `main`.
- Antes de publicar: `cd tests && node run-all.mjs` (e `--url https://guitarpulse-smoky.vercel.app` depois do deploy).
