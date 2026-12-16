/* ==========================================================================
   GuitarPulse — Ações da interface por delegação de eventos (window.GPActions)
   Em vez de onclick="fn(...)" no HTML, os controles declaram:
     data-action="nome"            função a chamar
     data-args='["texto", 80, "$el"]'   argumentos (JSON). Marcadores:
                                         "$el" → o próprio elemento (antigo `this`)
                                         "$value" → el.value (antigo `this.value`)
                                         "$event" → o evento
     data-on="input" | "change"    evento (padrão: click)
   Um único ouvinte por tipo de evento no documento resolve a ação:
   1º no registro (GPActions.register — módulos não precisam publicar funções em window),
   2º no escopo global, inclusive "objeto.metodo" (ex.: guitarTeacher.initWebMIDI).
   Como no onclick, a ação de cada elemento do caminho (de dentro para fora) é executada.
   ========================================================================== */
(function () {
'use strict';

const registry = Object.create(null);

function register(name, fn) {
  if (typeof name === 'object') { Object.entries(name).forEach(([k, f]) => register(k, f)); return; }
  registry[name] = fn;
}

function resolve(name) {
  if (registry[name]) return registry[name];
  const parts = name.split('.');
  let ctx = window, fn = window[parts[0]];
  for (let i = 1; i < parts.length && fn != null; i++) { ctx = fn; fn = fn[parts[i]]; }
  return typeof fn === 'function' ? fn.bind(ctx) : null;
}

function argsOf(el, ev) {
  let raw = [];
  if (el.dataset.args) {
    try { raw = JSON.parse(el.dataset.args); } catch (e) { console.error('[GPActions] data-args inválido em', el, e); return null; }
  }
  return raw.map(a => a === '$el' ? el : a === '$value' ? el.value : a === '$event' ? ev : a);
}

function run(el, ev) {
  const name = el.dataset.action;
  const fn = resolve(name);
  if (!fn) { console.error(`[GPActions] ação não encontrada: ${name}`); return; }
  const args = argsOf(el, ev);
  if (args) fn(...args);
}

function handler(type) {
  return ev => {
    for (let el = ev.target; el && el !== document; el = el.parentElement) {
      if (el.nodeType === 1 && el.dataset && el.dataset.action && (el.dataset.on || 'click') === type) {
        run(el, ev);
        if (ev.cancelBubble) break;
      }
    }
  };
}

['click', 'input', 'change'].forEach(type => document.addEventListener(type, handler(type)));

// Monta os atributos de uma ação em templates JS: `<button ${GPActions.attrs('fn', 'a', 1)}>`
function attrs(name, ...args) {
  const a = args.length ? ` data-args='${JSON.stringify(args).replace(/&/g, '&amp;').replace(/'/g, '&#39;')}'` : '';
  return `data-action="${name}"${a}`;
}
function attrsOn(eventType, name, ...args) {
  return `${attrs(name, ...args)} data-on="${eventType}"`;
}

// Primeiro argumento declarado num controle (ex.: a aba de um botão showTab)
function firstArg(el) {
  try { return el.dataset.args ? JSON.parse(el.dataset.args)[0] : undefined; } catch (e) { return undefined; }
}

window.GPActions = { register, resolve, firstArg, call: (name, ...args) => { const f = resolve(name); return f ? f(...args) : undefined; }, attrs, attrsOn };

})();
