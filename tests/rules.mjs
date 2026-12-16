// Reproduz decisões REAIS da escuta (diagnósticos copiados do site) nas regras puras de js/listener-rules.js.
// Uso: node rules.mjs            → mostra o resultado por registro
//      import { replayReal }     → usado pelo grupo "reais" de run-all.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const RULES = require(path.join(HERE, '..', 'js', 'listener-rules.js'));

// Diagnósticos antigos não traziam todas as medidas; o que falta é preenchido assim:
// - a escuta achou uma altura (o teste é se o SOM é de corda, não qual nota);
// - late (volume ≥ 150 ms) ≈ sus (80–130 ms), que é o valor mais alto possível (o volume só cai);
// - toque anterior da mesma nota: informado no registro quando o diagnóstico mostra (sinceSame).
const SINCE_SAME = { 'B:74.65': 0.32, 'A:59.39': 0.21 };
const octEq = (a, b) => a === b || Math.abs(a - b) === 12;

export function measuresOf(rec, fields) {
  const r = Object.fromEntries(fields.map((f, i) => [f, rec[i]]));
  const yinM = r.yin == null ? null : Math.round(r.yin);
  const m = {
    peak: r.peak, sus: r.sus, grow: r.grow, late: r.sus, sharp: r.sharp, rr: r.rr, hf: r.hf, dk: r.dk, noise: r.noise,
    slow: false, forced: r.forced,
    midi: r.tpl != null ? r.tpl : (yinM != null ? yinM : 52),
    tplOnly: r.yin == null && r.tpl != null,
    tplOk: r.tpl != null,
    yinStable: r.yin != null && r.tpl != null,
    yinDev: null,
    pitchAgree: yinM != null && r.tpl != null && octEq(yinM, r.tpl),
    legatoExpected: false,
    sinceSame: SINCE_SAME[`${r.sessao}:${r.t.toFixed(2)}`] ?? null
  };
  return { r, m };
}

export function replayReal(file = path.join(HERE, 'fixtures', 'diag-real-2026-12-16.json')) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out = data.registros.map(rec => {
    const { r, m } = measuresOf(rec, data.campos);
    const why = RULES.noteVerdict(m);
    const ok = r.rotulo === 'corda' ? !why : !!why;
    return { r, why, ok };
  });
  const by = lab => out.filter(x => x.r.rotulo === lab);
  return { out, corda: by('corda'), nao: by('nao-corda') };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { out, corda, nao } = replayReal();
  for (const x of out) console.log(`${x.ok ? '✓' : '✗'} ${x.r.sessao} ${x.r.t.toFixed(2).padStart(6)} ${x.r.rotulo.padEnd(9)} → ${x.why || 'aceita'}   (${x.r.obs})`);
  console.log(`\ncordas aceitas: ${corda.filter(x => x.ok).length}/${corda.length} · não-cordas barradas: ${nao.filter(x => x.ok).length}/${nao.length}`);
}
