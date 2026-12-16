/* ==========================================================================
   GuitarPulse — regras de decisão da escuta (funções puras)
   Recebem as MEDIDAS de um ataque (as mesmas que o diagnóstico grava e o botão
   "Copiar" exporta) e dizem se o som é de corda. Sem áudio, sem estado: cada
   decisão real de um aluno pode ser reproduzida em teste (tests/rules.mjs).

   Medidas (m):
     peak   volume do ataque            sus   volume 80–130 ms / pico (null = som curto demais)
     grow   máximo depois / pico        late  volume médio ≥ 150 ms / pico
     sharp  rapidez do ataque (1 = instantâneo)
     rr     salto de volume no ataque   hf    rajada de agudos (palheta/unha)
     dk     brilho final / inicial (< 1 escurece; null = sem medida)
     noise  ruído de fundo              slow  ataque por subida lenta (polegar)
     forced análise interrompida por um novo ataque (nota rápida)
     midi   nota candidata (null = sem altura)   tplOnly  só o modelo harmônico achou a nota
     yinStable  YIN estável (≥ 4 leituras, desvio < 2¢)   yinDev  desvio do YIN (¢)
     tplOk  modelo harmônico confirma   legatoExpected  ligado esperado nesta nota
     pitchAgree  YIN e modelo harmônico apontam a mesma nota   directed  nota esperada confirmada (lição)
     sinceSame  segundos desde a última nota aceita igual (ou oitava); null = nenhuma recente
   ========================================================================== */
(function (root) {
'use strict';

const dkOf = m => (m.dk == null ? 1 : m.dk);

// sustentação: corda continua soando aos 80–130 ms (palma/batida já sumiu) e não volta a crescer muito
function envelopeOk(m, isChord) {
  if (m.sus == null) return false;
  if (m.sus < 0.12 || m.sus * m.peak < m.noise * 2.5) return false;
  return m.grow <= (isChord ? 1.9 : 1.6);
}

// portões físicos de "corda pinçada"
function pluckGates(m, isChord) {
  // ataque: a corda chega perto do pico em ~10 ms; voz leva 20–100 ms.
  // a rajada de agudos da palheta também prova o ataque (notas rápidas sobre cordas soando).
  const minSharp = isChord ? 0.35 : (m.hf >= 3 ? 0.4 : 0.6);
  if (!m.slow && m.sharp < minSharp) return 'ataque lento (voz/sopro?)';
  if (m.forced) return m.slow ? 'ataque lento interrompido' : null; // nota curta: não há tempo para medir decaimento
  // logo após o ataque a corda fica mais "escura" e/ou perde volume; voz mantém timbre e volume
  const darken = dkOf(m);
  const ampRatio = m.late == null ? 1 : m.late;
  if (darken > 0.85 && ampRatio > 0.8) return 'som sustentado sem decaimento (voz?)';
  // ataque lento só vale se o timbre escurecer claramente (corda); voz/TV não escurecem
  if (m.slow && darken > 0.8) return 'ataque lento sem escurecer (voz?)';
  return null;
}

// volume de corda pinçada: cai, mas continua soando (palma/batida somem; voz sustenta ou cresce)
const decaysLikeString = m => m.sus != null && m.sus >= 0.25 && m.sus <= 0.75 && m.grow <= 0.9;

// nota: depois de achar a altura candidata, o som precisa ser de corda
function noteVerdict(m) {
  const dk = dkOf(m);
  // sem altura estável no YIN: só vale com rajada de palheta e timbre escurecendo (voz/TV clareiam na vogal)
  if (m.tplOnly && (m.hf < 1.8 || dk > 1.0)) return 'som sem ataque de corda (voz/TV?)';
  // timbre clareando sugere voz, mas corda grave tocada com o dedo também clareia (dado real: brilho ×1,4–5).
  // O que separa as duas é o volume: corda decai (25–75% do pico aos 80–130 ms, sem voltar a crescer); voz sustenta.
  if (!m.forced && dk > 1.3 && !(m.yinStable && m.hf >= 2) && !decaysLikeString(m)) return 'timbre clareando (voz?)';
  if (m.midi == null) return m.forced ? 'nota curta sem altura clara' : 'sem altura definida (ruído/batida)';
  // nota interrompida por um novo ataque não teve tempo de provar que é corda. Sem YIN e modelo harmônico
  // de acordo (nem nota esperada confirmada, nem ligado), exige a assinatura de palhetada rápida: rajada de
  // agudos e timbre escurecendo. Dado real: as notas falsas aceitas só com um dos dois não escureciam
  // (×0,88–0,92) ou não tinham rajada (×0,9); as notas rápidas legítimas têm rajada ≥ 2 e escurecem (≤ 0,7).
  if (m.forced && !m.pitchAgree && !m.directed && !m.legatoExpected && !(m.hf >= 2 && m.dk != null && m.dk <= 0.8)) return 'nota curta sem confirmação';
  if (!m.forced && !envelopeOk(m, false)) return 'envelope não é de corda';
  const g = pluckGates(m, false);
  if (g) return g;
  // ataque fraco, sem rajada de palheta e sem salto de volume: é a corda anterior soando + ruído (ex.: sílaba de TV)
  if (!m.slow && !m.legatoExpected && m.hf < 1.5 && m.rr < 1.8) return 'sem ataque de corda (corda anterior soando?)';
  if (m.yinDev != null && !m.forced && m.yinDev > 6 && !m.tplOk) return 'altura oscilante (voz?)';
  // um toque, uma nota: a mesma nota logo depois de aceita só é um toque NOVO com ataque de verdade.
  // Reverberação, batimento da corda e quique do dedo reexcitam de leve (dado real: ×1,56); um toque
  // repetido de verdade salta ×3–9 ou traz rajada de palheta.
  if (m.sinceSame != null && m.sinceSame < 0.5 && !m.legatoExpected && m.rr < 2.5 && m.hf < 2) return 'mesmo toque (reverberação)';
  return null;
}

// acorde: kind = 'match' | 'wrong' | 'none' (resultado da comparação com todos os acordes do site)
function chordVerdict(m, kind) {
  if (kind === 'none') return 'sem estrutura de acorde';
  if (!m.forced && !envelopeOk(m, true)) return 'envelope não é de corda';
  const g = pluckGates(m, true);
  if (g) return g;
  // "acorde errado" só com batida nítida (flutuações das cordas soando não contam como erro)
  if (kind === 'wrong' && m.rr < 1.8 && m.hf < 3) return 'sem batida nítida';
  return null;
}

const api = { envelopeOk, pluckGates, noteVerdict, chordVerdict };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.GPRules = api;
})(typeof window !== 'undefined' ? window : globalThis);
