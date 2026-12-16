/* ==========================================================================
   GuitarPulse — Núcleo de áudio e MIDI (window.GPCore)
   Carregado antes de todos os módulos. Centraliza:
   - um ÚNICO AudioContext (metrônomo, síntese de cordas, escuta por microfone);
   - o registro dos sons do próprio site (`markSelf`) e dos cliques de metrônomo
     (`lastClickAt`), que a escuta (js/string-listener.js) usa para não confundi-los
     com o som das cordas;
   - um ÚNICO acesso Web MIDI: cada nota vira o evento `gp:midi`
     ({ note, on, velocity, input }) para o Laboratório, o Professor e a Jornada.
   ========================================================================== */
(function () {
'use strict';

let ctx = null;

function context() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const core = {
  context,
  selfUntil: 0,     // até quando (context().currentTime) o próprio site está emitindo som
  lastClickAt: -1,  // instante do último clique de metrônomo (Jornada ou Iconic Riffs)
  markSelf(sec) {
    const c = context();
    if (c) core.selfUntil = Math.max(core.selfUntil, c.currentTime + sec);
  },
  noteClick(t) { core.lastClickAt = t; }
};

// ---------------- MIDI ----------------
const stateListeners = [];
const midi = {
  access: null,
  selected: null, // id da entrada escolhida (null = todas)
  supported: () => !!navigator.requestMIDIAccess,
  isConnected: () => !!midi.access,
  inputs: () => (midi.access ? Array.from(midi.access.inputs.values()) : []),
  async connect() {
    if (midi.access) return true;
    if (!midi.supported()) return false;
    try {
      midi.access = await navigator.requestMIDIAccess({ sysex: false });
    } catch (e) {
      midi.access = null;
      return false;
    }
    bindInputs();
    midi.access.onstatechange = () => { bindInputs(); stateListeners.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); };
    return true;
  },
  disconnect() {
    if (midi.access) {
      midi.inputs().forEach(i => { i.onmidimessage = null; });
      midi.access.onstatechange = null;
    }
    midi.access = null;
    midi.selected = null;
  },
  select(id) { midi.selected = id || null; },
  onStateChange(fn) { stateListeners.push(fn); }
};

function bindInputs() {
  midi.inputs().forEach(input => { input.onmidimessage = e => onMessage(input, e); });
}

function onMessage(input, e) {
  if (midi.selected && input.id !== midi.selected) return;
  const [status, note, velocity] = e.data;
  const cmd = status >> 4;
  let on = null;
  if (cmd === 9 && velocity > 0) on = true;
  else if (cmd === 8 || (cmd === 9 && velocity === 0)) on = false;
  if (on === null) return;
  window.dispatchEvent(new CustomEvent('gp:midi', { detail: { note, on, velocity: on ? velocity : 0, input: input.name || input.id } }));
}

core.midi = midi;
window.GPCore = core;

})();
