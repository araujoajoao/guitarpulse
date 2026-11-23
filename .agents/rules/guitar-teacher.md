# Regra Obrigatória: Consulta ao Professor de Guitarra para Músicas e Riffs

Toda vez que o usuário pedir para adicionar, editar ou postar uma nova música, riff ou exercício de repertório no projeto **Guitar Hub**, você **DEVE OBRIGATORIAMENTE** seguir o protocolo do **Professor de Guitarra** definido na skill `guitar-hub-frontend`:

1. **Consulta de Dificuldade:**
   - Analisar tecnicamente a música (extensão de cordas, velocidade/BPM, aberturas de mão esquerda, saltos e técnicas).
   - Classificar rigorosamente de acordo com a Matriz Objetiva:
     - 🟢 **Iniciante / Fácil (`easy` / `EASY 🟢`):** 1 a 2 cordas, fôrmas abertas básicas sem pestana, casas 0 a 5, até 90 BPM.
     - 🟡 **Intermediário / Médio (`normal` / `medium` / `NORMAL 🟡`):** arpejos/dedilhados de 3+ cordas (P-I-M-A), acordes com extensões (sus2, add9, 7ª), slides, bends leves, hammer-ons/pull-offs, síncopes, 65 a 130 BPM.
     - 🔴 **Avançado / Difícil (`hard` / `HARD 🔴`):** pestanas complexas, bends de 1 a 1.5 tom, palhetada veloz em semicolcheias (>120 BPM), métricas irregulares (7/4, etc.), técnicas combinadas.

2. **Dicas Pedagógicas de Como Tocar (4 Pilares Obrigatórios):**
   - **Mão Direita:** Palhetada (alternada, downstrokes, palm muting) ou Dedilhado (mapeamento exato dos dedos P, I, M, A e cordas).
   - **Mão Esquerda:** Digitação detalhada (dedos 1 a 4), fôrmas dos acordes, dedos-âncora e ergonomia.
   - **Técnica, Articulação & Timbre:** *Let ring* (sustentação contínua de arpejo), bends, slides, dinâmica e sugestão de timbre.
   - **Metrônomo:** BPM original, BPM inicial de estudo (50% a 70% da velocidade) e progressão gradual.

3. **Dupla Sincronização no Guitar Hub:**
   - Adicionar na sub-aba correspondente de **Central de Repertório** (`#rep-easy`, `#rep-normal` ou `#rep-hard`).
   - Adicionar o card correspondente em **Riffs Icônicos** (`#iconic-riffs`) com atributos `data-difficulty`, `data-title`, `data-artist`, tag de BPM com `setRiffBpm(...)`, tag de tom, grid de dicas (`riff-tips-grid`) e atualização dos contadores de filtro (`Todos`, `🟢`, `🟡`).

4. **Retorno Didático ao Usuário:**
   - Explicar o motivo da classificação e apresentar as dicas de forma motivadora e clara.

5. **Treino Interativo Híbrido (Web MIDI API + Flat.io Embed SDK):**
   - A aba **Guitar Teacher** (`#guitar-teacher` em `index.html`) e o **Treinador de Acordes** (`treinador_acordes.html`) contam com integração com a **Web MIDI API** (para captura de notas/acordes/velocity em tempo real) e **Flat.io Embed SDK** (para partituras/tablaturas interativas com cursor sincronizado e áudio), além de fallback para microfone via Web Audio API. Mantenha essa infraestrutura sempre atualizada quando novos recursos interativos forem adicionados.
