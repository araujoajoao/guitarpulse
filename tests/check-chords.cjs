// Confere cada acorde de data/chords.js: notas = casas reais, dedos, pestana e diagrama (node tests/check-chords.cjs)
global.window = {}; require(require('path').join(__dirname, '..', 'data', 'chords.js'));
const C = window.GP_DATA.chords, B = [40, 45, 50, 55, 59, 64];
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
let bad = 0;
const ids = new Set();
C.forEach(c => {
  const errs = [];
  if (ids.has(c.id)) errs.push('id duplicado'); ids.add(c.id);
  const pcs = c.frets.map((f, i) => f < 0 ? null : (B[i] + f) % 12);
  const got = new Set(pcs.filter(x => x != null)), exp = new Set(c.pitchClasses);
  if (![...got].every(p => exp.has(p)) || ![...exp].every(p => got.has(p))) errs.push('pitchClasses');
  c.notes.forEach((n, i) => { if (c.frets[i] < 0 ? n !== '-' : PC[n] !== pcs[i]) errs.push('nota corda ' + i); });
  c.frets.forEach((f, i) => { if (f > 0 && !(c.fingers[i] > 0)) errs.push('sem dedo corda ' + i); if (f <= 0 && c.fingers[i]) errs.push('dedo em corda solta/abafada ' + i); });
  const pos = c.frets.filter(f => f > 0);
  if (pos.length && Math.max(...pos) - Math.min(...pos) > 4) errs.push('abertura > 5 casas');
  const shift = c.fretLabel ? c.startFret - 1 : 0;
  if (pos.length && Math.max(...pos) - shift > 5) errs.push('fora do diagrama');
  if (c.fretLabel && parseInt(c.fretLabel) !== c.startFret) errs.push('fretLabel');
  if (c.barre && !c.frets.some(f => f === c.barre.fret)) errs.push('pestana fora das casas');
  if (c.barre) for (let s = c.barre.start; s <= c.barre.end; s++) if (c.frets[s] >= 0 && c.frets[s] < c.barre.fret) errs.push('pestana acima de corda ' + s);
  const fingersUsed = new Set(c.fingers.filter(f => f > 0));
  if (fingersUsed.size > 4) errs.push('mais de 4 dedos');
  if (errs.length) { bad++; console.log(c.id, c.name, JSON.stringify(c.frets), errs.join('; ')); }
});
console.log(C.length, 'acordes,', bad, 'com problema');
process.exit(bad ? 1 : 0);
