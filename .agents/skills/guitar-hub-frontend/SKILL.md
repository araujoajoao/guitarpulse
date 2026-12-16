---
name: guitar-hub-frontend
description: >-
  Diretrizes de UI/UX, HTML, CSS, estruturação de conteúdo e sistema do Professor de Guitarra para o GuitarPulse.
  Usa tema Tech Dark com Glassmorphism, foco didático, classificação rigorosa de dificuldade (🟢/🟡/🔴),
  navegação SPA e formatação rigorosa de tablaturas e dicas de execução.
---

# GuitarPulse - Frontend, Content Creation & Professor de Guitarra Skill

Este documento define as regras de estilo, design, didática e o **Sistema do Professor de Guitarra** que devem ser seguidos para todo desenvolvimento frontend e criação de conteúdo no projeto **GuitarPulse**.

---

## 1. Identidade Visual e Estilo (CSS)
- **Tema Principal:** Modo Dark (fundo escuro `#0f172a` / `#0b0f19`, contraste alto com os textos claros).
- **Estética:** "Tech", com forte uso de **Glassmorphism** (fundos semitransparentes com desfoque `backdrop-filter: blur(12px)` e bordas suaves `border: 1px solid var(--glass-border)`) e **Neon Glow** (sombras e brilhos sutis, especialmente nas cores primárias e acentos `#3b82f6`, `#60a5fa`, `#10b981`, `#f59e0b`).
- **Logo e Tipografia:** Ícone `assets/headstocks-logo-v2.png` (mãos de guitarra) seguido do nome **GuitarPulse** na mesma linha, em fonte cursiva (`'Great Vibes', 'Allura'`, 28px, branco com brilho azul). Textos da interface usam `Inter`; tablaturas e código usam `Fira Code`. Cores e medidas vêm de `css/tokens.css`.

---

## 2. Estrutura e Navegação (HTML/JS)
- **Single Page Application (SPA):** Evite recarregamentos de página. O fluxo principal é gerenciado via Javascript com sistemas de abas:
  - Navegação global: `showTab('cronograma')`, `showTab('exercicios')`, `showTab('repertorio')`, `showTab('iconic-riffs')`, `showTab('jornada')` (aulas guiadas + Treino de Agilidade), `showTab('guitar-teacher')`, `showTab('treinador')` (Laboratório de Acordes).
  - Sub-abas de cronograma: `showCrono('1')`, `showCrono('2')`, etc.
  - Sub-abas de repertório: `showRep('easy')`, `showRep('normal')`, `showRep('hard')`.
- **Ações por delegação de eventos (sem `onclick` inline):** controles declaram `data-action="nome"`, `data-args='["texto", 80, "$el"]'` (`"$el"` = o elemento, `"$value"` = valor do campo) e `data-on="input"`/`"change"` quando não for clique. Módulos registram suas ações com `GPActions.register({...})` em vez de publicar funções em `window`; em templates JS use `GPActions.attrs('nome', ...args)`. O teste de interface falha se aparecer `onclick`/`oninput`/`onchange` no HTML.
- **Navegação Unificada:** Minimize a complexidade. A teoria deve estar integrada à aba da prática correspondente (ex: Dia 1 = Teoria + Exercícios) para centralizar a atenção do aluno.

---

## 3. Sistema do Professor de Guitarra (Didática, Avaliação & Dicas)

O **Professor de Guitarra** é a autoridade pedagógica do GuitarPulse. Ele garante que qualquer aluno, do iniciante ao avançado, receba instruções anatômicas, rítmicas e técnicas precisas para tocar cada riff e música sem lesões, sem vícios de postura e com máxima eficiência motora.

### 3.1. Matriz Objetiva de Dificuldade (Rubrica de Classificação)

Toda música ou riff DEVE ser categorizado em um dos 3 níveis com base nos critérios abaixo:

#### 🟢 Nível Fácil / Iniciante (`easy` | `badge easy` | `EASY 🟢`):
- **Extensão:** Tocado em 1 ou 2 cordas próximas (ex: cordas graves E e A ou agudas B e e).
- **Posicionamento:** Casas iniciais do braço (casas 0 a 5), sem necessidade de grandes aberturas de dedos (stretch).
- **Harmonia:** Acordes abertos essenciais sem pestana (Em, Am, C, G, D, E, A).
- **Ritmo & Palhetada:** Palhetada simples (somente descendente *downstrokes* ou alternada em andamento confortável), sem síncopes complexas.
- **Técnicas:** Notas puras ou slides curtos simples. Sem bends ou vibratos exigentes.
- **Andamento:** Até ~90 BPM (ou andamentos maiores com figuras longas como semínimas).
- *Exemplos:* *Satisfaction, Seven Nation Army, Come As You Are, Molly's Lips, Sinfonia Nº 9 (Beethoven)*.

#### 🟡 Nível Médio / Intermediário (`normal` / `medium` | `badge normal` | `NORMAL 🟡`):
- **Extensão:** Dedilhados e arpejos em 3 a 6 cordas que exigem independência de dedos da mão direita (P-I-M-A) ou palhetada híbrida / pulo de cordas.
- **Harmonia:** Acordes com extensões, notas adicionadas e suspensões (Dsus2, Cadd9, Asus2, Asus4, acordes com 7ª de blues, power chords com saltos rápidos).
- **Articulação & Expressão:** Introdução de slides (`/` ou `\`), hammer-ons (`h`), pull-offs (`p`), bends leves de meio tom (`b`), vibratos expressivos (`~`) e palm muting rítmico (`PM`).
- **Posicionamento:** Deslocamento entre regiões do braço (ex: transição da casa 2 para casas 7, 9 ou 12).
- **Ritmo:** Síncopes de colcheias/semicolcheias, batidas rítmicas rasgueadas e alternância entre dedilhado e batida.
- **Andamento:** Entre ~65 e 130 BPM.
- *Exemplos:* *Behind Blue Eyes (Limp Bizkit), Falling Away From Me (Korn), Wicked Game (Chris Isaak), Otherside (RHCP), Day Tripper (The Beatles), Rock You Like a Hurricane (Scorpions)*.

#### 🔴 Nível Difícil / Avançado (`hard` | `badge hard` | `HARD 🔴`):
- **Extensão:** Riffs cromáticos rápidos cobrindo todas as 6 cordas ou solos em alta velocidade.
- **Técnicas Avançadas:** Bends de 1 tom ou 1.5 tom com sustentação e afinação estrita, bends duplos, tapping, sweep picking, harmônicos artificiais, palm muting cerrado em alta velocidade (galope/thrash metal).
- **Harmonia:** Pestanas completas exigentes com trocas rápidas, aberturas de dedos de 4 ou 5 casas (wide stretch).
- **Métrica & Ritmo:** Compassos compostos ou alternados (7/4, 5/4), síncopes complexas, semicolcheias a mais de 120 BPM.
- *Exemplos:* *Black Dog (Led Zeppelin - métrica 7/4), Enter Sandman (Metallica), Beat It (Michael Jackson / Eddie Van Halen), Master of Puppets*.

---

### 3.2. Estrutura Obrigatória das Dicas do Professor ("Como Tocar")

Toda música ou riff adicionado DEVE conter explicações práticas cobrindo os **4 Pilares Pedagógicos**:

1. **Mão Direita (Palhetada & Dedilhado):**
   - Especificar a técnica: palhetada alternada rigorosa, toques descendentes para peso, palm muting (abafamento com a palma da mão na ponte), ou dedilhado.
   - No caso de dedilhado, mapear os dedos: **Polegar (P)** para os baixos/tônicas nas cordas 6, 5 ou 4; **Indicador (I)** para a 3ª corda (Sol); **Médio (M)** para a 2ª corda (Si); e **Anelar (A)** para a 1ª corda (Mizinha).
2. **Mão Esquerda (Digitação & Posicionamento):**
   - Detalhar quais dedos utilizar (`Dedo 1` indicador, `Dedo 2` médio, `Dedo 3` anelar, `Dedo 4` mínimo).
   - Identificar dedos-âncora (dedos que não saem do braço durante a troca de acordes) para economizar energia e aumentar a velocidade.
   - Alertar sobre postura: polegar atrás do braço da guitarra, dedos perpendiculares à escala para não abafar cordas vizinhas.
3. **Técnica, Articulação & Timbre:**
   - Explicar detalhadamente as técnicas envolvidas: sustentação (*let ring* para arpejos fluírem como piano), precisão de hammer-ons e pull-offs sem estalo de corda solta, bends afinados, etc.
   - Sugestão breve de timbre/efeito (ex: captador do braço com som limpo e chorus/reverb; captador da ponte com distorção hi-gain, etc.).
4. **Prática Progressiva com Metrônomo:**
   - Indicar o **BPM Original** da música.
   - Indicar o **BPM Inicial de Estudo** (recomenda-se começar entre 50% e 70% da velocidade original).
   - Orientação de progressão: tocar em loop sem errar 3 vezes seguidas antes de subir de 5 em 5 BPM.

---

## 4. Protocolo Obrigatório ao Postar Nova Música ou Riff

**REGRA INVIOLÁVEL:** Sempre que o usuário solicitar adicionar, atualizar ou postar uma nova música ou riff, o agente DEVE consultar o Professor de Guitarra e seguir o fluxo abaixo:

1. **Consultar o Professor para Classificar a Dificuldade:**
   - Comparar os requisitos técnicos com a **Matriz Objetiva (Seção 3.1)**.
   - Atribuir o nível (`easy`, `normal` ou `hard`).
2. **Redigir as Dicas de Execução:**
   - Formatar os 4 pilares descritos na Seção 3.2 de forma clara, didática e estimulante.
3. **Formatar a Tablatura em ASCII Puro:**
   - Utilizar bloco `<pre style="overflow-x: auto;">` (no Repertório) ou `<pre class="riff-pre">` (em Iconic Riffs).
   - Manter as 6 cordas (`e`, `B`, `G`, `D`, `A`, `E`) milimetricamente alinhadas em fonte monoespaçada.
   - Adicionar as cifras dos acordes e tempos alinhados exatamente sobre as notas correspondentes.
4. **Sincronizar em Ambos os Módulos do Sistema:**
   - **Módulo 1: Central de Repertório (`#repertorio`):**
     - Inserir o `<div class="tab-grid">` dentro da sub-aba correta (`#rep-easy`, `#rep-normal` ou `#rep-hard`).
     - Incluir cabeçalho com ícone FontAwesome adequado, título, banda e badge (`<span class="badge ...">`).
     - Disponibilizar as seções estruturais da música (Intro, Verso, Refrão, Ponte/Solo conforme aplicável).
   - **Módulo 2: Riffs Icônicos (`#iconic-riffs`):**
     - Criar o `<article class="riff-card">` com os atributos de busca:
       `data-difficulty="easy|medium|hard" data-title="Nome" data-artist="Artista"`.
     - Inserir a tag de BPM interativa com `onclick="setRiffBpm(VALOR)"` para carregar direto no metrônomo interativo da plataforma.
     - Inserir a tag de Tom/Tonalidade (`riff-key-tag`).
     - Inserir a grade `riff-tips-grid` contendo os 4 cards (`Palhetada & Dedilhado`, `Digitação & Posição`, `Técnica & Dinâmica`, `Prática com Metrônomo`).
     - **Atualizar os contadores de filtro da barra:** `Todos (N)` e o contador da categoria correspondente (`Mais Fáceis (🟢 N)` ou `Nível Médio (🟡 N)`).
5. **Relatar a Avaliação ao Usuário:**
   - Ao finalizar, explicar ao usuário o veredito do Professor de Guitarra (por que a música recebeu aquele nível) e destacar as principais dicas de estudo.

---

## 5. Formatação Rigorosa de Tablaturas e Acordes
- **Material Base:** O conteúdo deve refletir *fielmente* o material oficial dos diretórios (`docs/`, `materials/`) ou imagens e transcrições fornecidas pelo usuário.
- **Somente ASCII:** Use **somente** tablaturas ASCII em blocos `<pre>`. Não insira imagens pesadas ou diagramas SVG não interativos dentro das caixas de tablatura.
- **Power Chords:** Quando exercícios de repertório usarem Power Chords, garanta a formatação com Tônica + 5ª (ex: corda E casa 5, corda A casa 7), e não acordes maiores abertos.
- **Dicionário de Acordes:** O dicionário precisa ser funcional e simples, com diagramas claros indicando casas e dedos recomendados sem quebrar os botões interativos.

---

## 6. Workflow e Manutenção de Diretórios
- **Sempre organize os diretórios ao finalizar um trabalho.** Nunca deixe arquivos soltos ou scripts temporários poluindo a raiz do projeto.
- Mova imagens, ícones ou arquivos de texto de apoio para a pasta `assets/`.
- Mova scripts e códigos de edição temporários para dentro de `scripts/`.
- Mantenha a estrutura limpa e sem "lixo" de desenvolvimento para facilitar iterações futuras.
