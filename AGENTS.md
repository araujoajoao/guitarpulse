# Guitar Hub - Agent Guidelines & Rules

## 1. Regra Obrigatória: Consulta ao Professor de Guitarra
Sempre que for adicionada, editada ou postada qualquer nova música, riff ou tablatura no projeto **Guitar Hub**, o agente **DEVE OBRIGATORIAMENTE** consultar o **Professor de Guitarra** (definido na skill `guitar-hub-frontend` e em `.agents/rules/guitar-teacher.md`) para:
1. **Definir o Nível de Dificuldade:**
   - 🟢 **Iniciante (`easy`):** 1 a 2 cordas, fôrmas abertas básicas sem pestana, casas 0 a 5, até 90 BPM.
   - 🟡 **Intermediário (`normal` / `medium`):** arpejos/dedilhados de 3+ cordas (P-I-M-A), extensões (sus2, add9, 7ª), slides, bends leves, síncopes, 65 a 130 BPM.
   - 🔴 **Avançado (`hard`):** pestanas complexas, bends de 1 a 1.5 tom, palhetada veloz (>120 BPM semicolcheias), métricas irregulares (7/4), técnicas combinadas.
2. **Gerar os 4 Eixos Didáticos de "Como Tocar":**
   - **Mão Direita:** Palhetada (alternada, downstroke, palm muting) ou Dedilhado (mapeamento exato de P, I, M, A por corda).
   - **Mão Esquerda:** Digitação (dedos 1 a 4), fôrmas, dedos-âncora e ergonomia.
   - **Técnica & Dinâmica:** *Let ring*, articulações e timbre.
   - **Metrônomo:** BPM original, BPM de treino (50-70%) e progressão gradual.
3. **Sincronização Dupla:**
   - Inserir na sub-aba apropriada de `#repertorio` (`rep-easy`, `rep-normal` ou `rep-hard`).
   - Inserir o card em `#iconic-riffs` com tags de tom e BPM para o metrônomo interativo, grid de dicas e atualização dos contadores de filtro.
4. **Treinador Interativo Nativo (Web MIDI API & Web Audio API / Microfone):**
   - O projeto possui o módulo de feedback em tempo real com **Web MIDI API** e detecção por **Microfone** em `#guitar-teacher` e no módulo `#treinador` (SPA nativa).
