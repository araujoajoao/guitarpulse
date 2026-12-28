// Retrato do conteúdo renderizado: garante que reorganizações (conteúdo como dados, delegação de
// eventos, CSS) não mudam NADA do que o aluno vê ou do que cada botão faz.
//
//   node snapshot.mjs --write [--url URL]   grava o retrato de referência (fixtures/content-baseline.json + .audio/)
//   node snapshot.mjs [--url URL]           compara com a referência e mostra o que mudou
//
// Para cada aba (section.card) registra a estrutura (tag, classes, id, estilo inline), os textos,
// o conteúdo exato das tablaturas (<pre>) e a ação de cada controle (onclick/oninput/onchange ou
// data-action), normalizada para que "onclick=fn('a', this)" e "data-action=fn data-args='[\"a\",\"$el\"]'"
// sejam equivalentes.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const BASE_FILE = path.join(HERE, 'fixtures', 'content-baseline.json');
const FULL_DIR = path.join(HERE, '.audio');
// data fixa do retrato: a aba Perfil desenha o calendário das últimas semanas a partir de "hoje";
// sem isso o retrato muda toda semana sem nenhuma mudança de conteúdo (mesma data do content-baseline.json)
const SNAP_DATE = '2026-12-17T12:00:00';

export async function captureSnapshot(BASE) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // perfil fixo (o site pede "Quem está tocando?"): o retrato não depende de quem testa
  await page.addInitScript(() => { localStorage.setItem('gp_profiles_v1', JSON.stringify({ active: 'ptest', list: [{ id: 'ptest', name: 'Teste', color: '#007aff', created: 0 }] })); });
  await page.clock.setFixedTime(new Date(SNAP_DATE));
  await page.goto(BASE + '/index.html?snap=' + Date.now(), { waitUntil: 'load' });
  // espera as fontes da web (títulos em Newsreader): medidas antes disso variam por frações de pixel
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const data = await page.evaluate(() => {
    // ação normalizada: nome + argumentos (strings com aspas duplas, `this` → $el, sem espaços)
    const normArgs = raw => {
      const out = [];
      const re = /\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[^,]+)\s*(,|$)/g;
      let m;
      while ((m = re.exec(raw)) && m[0] !== '') {
        let a = m[1].trim();
        if (/^'.*'$/.test(a) || /^".*"$/.test(a)) a = JSON.stringify(a.slice(1, -1).replace(/\\'/g, "'"));
        else if (a === 'this') a = '$el';
        else if (a === 'this.value') a = '$value';
        else if (a === 'event') a = '$event';
        out.push(a);
        if (!m[2]) break;
      }
      return out;
    };
    const actionOf = el => {
      const acts = [];
      for (const attr of ['onclick', 'oninput', 'onchange', 'onkeyup', 'onkeydown']) {
        const code = el.getAttribute(attr);
        if (!code) continue;
        const m = code.trim().replace(/;$/, '').match(/^([\w$.]+)\((.*)\)$/s);
        acts.push(attr.slice(2) + ':' + (m ? `${m[1]}(${normArgs(m[2]).join(',')})` : code.replace(/\s+/g, ' ').trim()));
      }
      if (el.dataset && el.dataset.action) {
        const ev = el.dataset.on || 'click';
        let args = [];
        try { args = el.dataset.args ? JSON.parse(el.dataset.args) : []; } catch (e) { args = ['<args inválidos>']; }
        acts.push(ev + ':' + `${el.dataset.action}(${args.map(a => typeof a === 'string' && /^\$(el|value|event)$/.test(a) ? a : JSON.stringify(a)).join(',')})`);
      }
      return acts.join(' ');
    };
    const skip = el => el.matches('canvas, script, style');
    const sig = (node, out) => {
      if (node.nodeType === 3) { const t = node.textContent.replace(/\s+/g, ' ').trim(); if (t) out.push('"' + t + '"'); return; }
      if (node.nodeType !== 1 || skip(node)) return;
      const cls = [...node.classList].sort().join('.');
      const style = (node.getAttribute('style') || '').replace(/\s+/g, '').replace(/;$/, '');
      const attrs = ['href', 'src', 'title', 'type', 'placeholder', 'value', 'min', 'max', 'step', 'alt', 'target', 'role', 'aria-label']
        .map(a => node.hasAttribute(a) ? `${a}=${node.getAttribute(a)}` : null).filter(Boolean)
        .concat(Object.keys(node.dataset || {}).filter(k => !['action', 'args', 'on', 'tab'].includes(k)).sort().map(k => `data-${k}=${node.dataset[k]}`));
      const act = actionOf(node);
      out.push(`<${node.tagName.toLowerCase()}${node.id ? '#' + node.id : ''}${cls ? '.' + cls : ''}${style ? ' {' + style + '}' : ''}${attrs.length ? ' [' + attrs.join(' ') + ']' : ''}${act ? ' ⚡' + act : ''}>`);
      if (node.tagName === 'PRE') { out.push('PRE«' + node.textContent + '»'); out.push('</pre>'); return; }
      node.childNodes.forEach(c => sig(c, out));
      out.push(`</${node.tagName.toLowerCase()}>`);
    };
    // estilos calculados pelo navegador (para reorganizações de CSS): a aba é exibida antes de medir
    const PROPS = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'boxShadow',
      'fontFamily', 'fontSize', 'fontWeight', 'paddingTop', 'paddingLeft', 'paddingRight', 'paddingBottom', 'marginTop', 'marginBottom',
      'marginLeft', 'marginRight', 'gap', 'display', 'opacity', 'textAlign', 'lineHeight', 'overflowX', 'flexGrow', 'flexShrink',
      'flexBasis', 'flexWrap', 'minWidth', 'maxWidth', 'borderTopStyle'];
    const cssSig = root => {
      const out = [];
      root.querySelectorAll('*').forEach((el, i) => {
        if (el.matches('canvas, script, style, svg *')) return;
        const cs = getComputedStyle(el);
        out.push(i + ':' + PROPS.map(p => cs[p]).join('|'));
      });
      return out;
    };
    const res = {}, css = {};
    const parts = [...document.querySelectorAll('.global-nav, section.card')];
    parts.forEach(sec => {
      const id = sec.id || 'menu';
      const out = []; sig(sec, out); res[id] = out;
      if (sec.id && typeof window.showTab === 'function') window.showTab(sec.id);
      css[id] = cssSig(sec);
    });
    if (typeof window.showTab === 'function') window.showTab('cronograma');
    return { res, css };
  });
  await browser.close();
  return data; // { res: linhas de estrutura/texto, css: estilos calculados }
}

const sha = lines => crypto.createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 16);

export async function compareSnapshot(BASE) {
  const base = JSON.parse(fs.readFileSync(BASE_FILE, 'utf8'));
  const snap = await captureSnapshot(BASE);
  const cur = snap.res;
  const diffs = [];
  for (const [id, info] of Object.entries(base.sections)) {
    const lines = cur[id] || [];
    if (info.css && sha(snap.css[id] || []) !== info.css) {
      const refCss = path.join(FULL_DIR, `snapshot_${id}.css.txt`);
      let det = 'estilos calculados diferentes';
      fs.mkdirSync(FULL_DIR, { recursive: true });
      fs.writeFileSync(path.join(FULL_DIR, `snapshot_${id}.css.atual.txt`), (snap.css[id] || []).join('\n'));
      if (fs.existsSync(refCss)) {
        const ref = fs.readFileSync(refCss, 'utf8').split('\n'), now = snap.css[id] || [];
        const i = ref.findIndex((l, k) => l !== now[k]);
        det += ` — 1º elemento divergente ${i}:\n      ref: ${(ref[i] || '∅').slice(0, 220)}\n      atual: ${(now[i] || '∅').slice(0, 220)}`;
      }
      diffs.push({ id: id + ' (css)', detail: det });
    }
    if (sha(lines) === info.sha) continue;
    // primeira divergência (o retrato completo de referência fica em tests/.audio/ quando gerado localmente)
    let detail = `${lines.length} linhas (ref. ${info.lines})`;
    const fullRef = path.join(FULL_DIR, `snapshot_${id}.txt`);
    if (fs.existsSync(fullRef)) {
      const ref = fs.readFileSync(fullRef, 'utf8').split('\n').map(l => JSON.parse(l));
      const i = ref.findIndex((l, k) => l !== lines[k]);
      detail += ` — 1ª diferença na linha ${i + 1}:\n      ref: ${(ref[i] || '∅').slice(0, 220)}\n      atual: ${(lines[i] || '∅').slice(0, 220)}`;
    }
    fs.mkdirSync(FULL_DIR, { recursive: true });
    fs.writeFileSync(path.join(FULL_DIR, `snapshot_${id}.atual.txt`), lines.map(l => JSON.stringify(l)).join('\n'));
    diffs.push({ id, detail });
  }
  for (const id of Object.keys(cur)) if (!base.sections[id]) diffs.push({ id, detail: 'seção nova (não está na referência)' });
  return diffs;
}

// ---------------- CLI ----------------
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const args = process.argv.slice(2);
  const ui = args.indexOf('--url');
  let BASE = ui >= 0 ? args[ui + 1] : null, server = null;
  if (!BASE) {
    const port = await new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
    server = spawn(process.env.PYTHON || 'python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
    BASE = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/index.html')).ok) break; } catch (e) { /* subindo */ } await new Promise(r => setTimeout(r, 100)); }
  }
  try {
    if (args.includes('--write')) {
      const snap = await captureSnapshot(BASE);
      const sections = {};
      fs.mkdirSync(FULL_DIR, { recursive: true });
      for (const [id, lines] of Object.entries(snap.res)) {
        sections[id] = { sha: sha(lines), lines: lines.length, css: sha(snap.css[id] || []) };
        fs.writeFileSync(path.join(FULL_DIR, `snapshot_${id}.txt`), lines.map(l => JSON.stringify(l)).join('\n'));
        fs.writeFileSync(path.join(FULL_DIR, `snapshot_${id}.css.txt`), (snap.css[id] || []).join('\n'));
      }
      fs.mkdirSync(path.dirname(BASE_FILE), { recursive: true });
      fs.writeFileSync(BASE_FILE, JSON.stringify({ geradoEm: new Date().toISOString().slice(0, 10), sections }, null, 1) + '\n');
      console.log('Referência gravada:', Object.entries(sections).map(([k, v]) => `${k} (${v.lines})`).join(', '));
    } else {
      const diffs = await compareSnapshot(BASE);
      if (!diffs.length) console.log('Conteúdo idêntico à referência em todas as seções.');
      else { diffs.forEach(d => console.log(`✗ ${d.id}: ${d.detail}`)); process.exitCode = 1; }
    }
  } finally { if (server) server.kill(); }
}
