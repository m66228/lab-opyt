const fs = require('fs');
const path = require('path');

function htmlTemplate(spec) {
  const id_ = spec.id;
  const title = spec.title;
  const para = spec.para;
  const conclusion = spec.conclusion;
  const problem = spec.problem;
  const steps = spec.steps;
  const answer = spec.answer;
  const modes = spec.modes || [];
  const sliders = spec.sliders || [];
  let ctrl = '';
  for (let i = 0; i < sliders.length; i++) {
    const key = i === 0 ? 'A' : (i === 1 ? 'B' : 'C');
    const sid = 'r' + key;
    const outid = 'r' + key + 'Out';
    const sl = sliders[i];
    ctrl += `<div class="control-row">
  <label for="${sid}">${sl[0]}</label>
  <output id="${outid}" for="${sid}">${sl[3]}</output>
  <input id="${sid}" type="range" min="${sl[1]}" max="${sl[2]}" step="1" value="${sl[3]}">
</div>
`;
  }
  if (modes.length) {
    const opts = modes.map((m, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${m}</option>`).join('');
    ctrl = `<div class="control-row">
  <label for="selMode">Режим</label>
  <select id="selMode">${opts}</select>
</div>
` + ctrl;
  }
  const steps_html = steps.map(s => `            <li>${s}</li>`).join('\n');
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Химия 9 — 3D-Лаборатория „Опыт“</title>
  <link rel="stylesheet" href="../../style.css">
</head>
<body>
  <svg style="display:none" aria-hidden="true">
    <symbol id="icon-logo" viewBox="0 0 24 24"><path d="M9 3h6"/><path d="M10 3v5.5L5.2 17.6A2 2 0 0 0 7 20.5h10a2 2 0 0 0 1.8-2.9L14 8.5V3"/><path d="M7.5 14.5h9"/></symbol>
    <symbol id="icon-physics" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(90 12 12)"/></symbol>
    <symbol id="icon-chemistry" viewBox="0 0 24 24"><circle cx="12" cy="6" r="2.2"/><circle cx="6.5" cy="16.5" r="2.2"/><circle cx="17.5" cy="16.5" r="2.2"/><path d="M10.9 7.9L7.6 14.6"/><path d="M13.1 7.9l3.3 6.7"/><path d="M8.7 16.5h6.6"/></symbol>
    <symbol id="icon-informatics" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></symbol>
    <symbol id="icon-settings" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></symbol>
    <symbol id="icon-arrow-left" viewBox="0 0 24 24"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></symbol>
    <symbol id="icon-arrow-right" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></symbol>
  </svg>
  <header class="site-header">
    <div class="container header-inner">
      <a href="../../index.html" class="logo"><svg class="icon icon-logo" aria-hidden="true"><use href="#icon-logo"/></svg><span>3D-Лаборатория „Опыт“</span></a>
      <button type="button" class="burger-btn" id="burgerBtn" aria-label="Открыть меню" aria-expanded="false" aria-controls="navMenu"><span class="burger-line"></span><span class="burger-line"></span><span class="burger-line"></span></button>
      <nav class="nav-menu" id="navMenu" aria-label="Основная навигация">
        <a href="../../physics/index.html" class="nav-link"><svg class="icon icon-nav" aria-hidden="true"><use href="#icon-physics"/></svg><span>Физика</span></a>
        <a href="../../chemistry/index.html" class="nav-link active" aria-current="page"><svg class="icon icon-nav" aria-hidden="true"><use href="#icon-chemistry"/></svg><span>Химия</span></a>
        <a href="../../informatics/index.html" class="nav-link"><svg class="icon icon-nav" aria-hidden="true"><use href="#icon-informatics"/></svg><span>Информатика</span></a>
        <a href="../../settings.html" class="nav-link"><svg class="icon icon-nav" aria-hidden="true"><use href="#icon-settings"/></svg><span>Настройки</span></a>
      </nav>
    </div>
  </header>
  <main>
    <div class="container">
      <a class="topic-back" href="index.html"><svg class="icon icon-btn" aria-hidden="true"><use href="#icon-arrow-left"/></svg><span>Химия · 9 класс</span></a>
      <div class="page-header">
        <h1><svg class="icon icon-title" aria-hidden="true"><use href="#icon-chemistry"/></svg><span>${title}</span></h1>
        <p>${para} · интерактивная 3D-тема</p>
      </div>
      <div class="topic-layout">
        <section class="panel">
          <h2 class="panel-title">3D-лаборатория</h2>
          <div class="lab-stage" id="scene3d" aria-label="3D-модель"></div>
          <p class="panel-note">Потяните сцену мышью, чтобы повернуть камеру. Колесо мыши приближает и отдаляет вид.</p>
        </section>
        <section class="panel">
          <h2 class="panel-title">Параметры</h2>
${ctrl}
          <div class="anim-bar">
            <button type="button" class="btn btn-secondary" id="animToggle" aria-pressed="true">Пауза</button>
            <output id="animTime" class="anim-time">t = 0,0 с</output>
          </div>
          <p class="panel-note">Измените параметры и наблюдайте пересчёт, график и анимацию.</p>
        </section>
      </div>
      <div class="topic-layout topic-block">
        <section class="panel">
          <h2 class="panel-title">График</h2>
          <div class="graph-wrap"><canvas id="graph1" aria-label="graph1"></canvas></div>
        </section>
        <section class="panel">
          <h2 class="panel-title">Живой расчёт</h2>
          <div class="formula-list" aria-live="polite">
            <div class="formula-line"><span>Режим</span><strong id="lvMode">—</strong></div>
            <div class="formula-line"><span>Параметр A</span><strong id="lvA">—</strong></div>
            <div class="formula-line"><span>Параметр B</span><strong id="lvB">—</strong></div>
            <div class="formula-line"><span>Результат</span><strong id="lvResult">—</strong></div>
            <div class="formula-line is-note"><span>Уравнение</span><strong id="lvEq">—</strong></div>
          </div>
        </section>
      </div>
      <section class="panel topic-block">
        <h2 class="panel-title">Главный вывод</h2>
        <div class="conclusion"><p>${conclusion}</p></div>
      </section>
      <section class="panel topic-block">
        <div class="solution-head">
          <h2 class="panel-title">Пример решения задачи</h2>
          <button type="button" class="btn btn-secondary" id="solutionToggle" aria-expanded="false" aria-controls="solutionBody">Показать решение</button>
        </div>
        <p class="solution-problem">${problem}</p>
        <div class="solution-body" id="solutionBody">
          <ol class="solution-steps">
${steps_html}
          </ol>
          <div class="solution-answer">${answer}</div>
        </div>
      </section>
    </div>
  </main>
  <footer class="site-footer"><div class="container">© 2026 3D-Лаборатория „Опыт“</div></footer>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="../../script.js"></script>
  <script src="../../js/three-scene.js"></script>
  <script src="../../js/topics/chemistry-9-${id_}.js"></script>
</body>
</html>
`;
}

function jsTemplate(spec) {
  const id_ = spec.id;
  const title = spec.title;
  const modes = spec.modes || ['режим 1', 'режим 2'];
  const sliders = spec.sliders || [['Параметр A',1,10,5],['Параметр B',1,10,3]];
  const eq = spec.eq || '';
  const colors = spec.colors || [0x3b82f6,0x22c55e,0xf59e0b,0xef4444];
  const color_js = '[' + colors.map(c => '0x' + c.toString(16).padStart(6,'0')).join(', ') + ']';
  const modes_js = JSON.stringify(modes);
  const sa = sliders[0];
  const sb = sliders[1] || ['Параметр B',1,10,3];
  const sc = sliders[2] || null;
  const extra = sc ? "    if ($('rCOut')) $('rCOut').textContent = fmt(state.rc, 0);\n" : '';
  const rc0 = sc ? sc[3] : 5;
  return `/* Химия 9 — ${title} */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\\.$/, '');
    return s.replace('.', ',');
  };
  var state = { mode: 0, ra: ${sa[3]}, rb: ${sb[3]}, rc: ${rc0}, running: true, animT: 0 };
  var lab = null;
  var parts = { ready: false, groups: [], label: {}, label2: {} };
  var graph = null;
  var MODES = ${modes_js};
  var COLORS = ${color_js};

  function makeGraph(id, draw) {
    var canvas = $(id);
    if (!canvas) return null;
    var wrap = canvas.parentElement;
    var g = { w: 0, h: 0, dpr: 1 };
    function size() {
      g.dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.w = wrap.clientWidth || 480;
      g.h = wrap.clientHeight || 260;
      canvas.width = Math.round(g.w * g.dpr);
      canvas.height = Math.round(g.h * g.dpr);
    }
    g.redraw = function () {
      if (!g.w) return;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);
      var c = {
        text: getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#475569',
        strong: getComputedStyle(document.body).getPropertyValue('--text-main').trim() || '#0f172a',
        line: getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#e2e8f0',
        surface: getComputedStyle(document.body).getPropertyValue('--bg-surface').trim() || '#ffffff',
        accent: getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#4f46e5'
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) {}
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  }

  function frame(ctx, w, h, o) {
    var c = o.c, padL = 56, padR = 16, padT = 20, padB = 36;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || 1, yStep = o.yStep || 2;
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return fmt(v, 0); };
    var i, val, x, y;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;
    for (i = 0; i <= yTicks; i++) {
      val = yMin + i * yStep; y = yOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(yFmt(val), padL - 8, y);
    }
    for (i = 0; i <= xTicks; i++) {
      val = xMin + i * xStep; x = xOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(xFmt(val), x, padT + plotH + 8);
    }
    ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH); ctx.stroke();
    ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.xLabel || '', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText(o.yLabel || '', padL + plotW, 2);
    return { xOf: xOf, yOf: yOf, padL: padL, plotW: plotW, plotH: plotH, yMin: yMin, yMax: yMax };
  }

  function setLabel(lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  }

  function clearGroups() {
    if (!lab) return;
    for (var i = 0; i < parts.groups.length; i++) lab.remove(parts.groups[i].g);
    parts.groups = [];
  }

  function addSphereCluster(n, color, cx, cy, cz) {
    var THREE = lab.THREE;
    var group = new THREE.Group();
    lab.scene.add(group);
    group.position.set(cx, cy, cz);
    var cols = Math.ceil(Math.sqrt(n));
    var i = 0;
    for (var a = 0; a < cols; a++) {
      for (var b = 0; b < cols; b++) {
        if (i >= n) break;
        lab.addSphere({ radius: 0.22, color: color, x: (a - cols/2)*0.55, y: 0, z: (b - cols/2)*0.55, parent: group });
        i++;
      }
    }
    parts.groups.push({ g: group, base: [cx, cy, cz], phase: Math.random()*6, speed: 0.6 + (parts.groups.length % 4)*0.15 });
    return group;
  }

  function rebuild() {
    if (!lab || !parts.ready) return;
    clearGroups();
    var mode = state.mode;
    var color = COLORS[mode % COLORS.length];
    var n = Math.max(1, Math.min(40, state.ra));
    addSphereCluster(n, color, -1.6, 1.0, 0);
    var color2 = COLORS[(mode+1) % COLORS.length];
    addSphereCluster(Math.max(1, Math.round(state.rb)), color2, 1.6, 1.0, 0);
    animate();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    for (var i = 0; i < parts.groups.length; i++) {
      var it = parts.groups[i];
      it.g.position.y = it.base[1] + 0.12 * Math.sin(state.animT * 1.6 + it.phase);
      it.g.rotation.y = state.animT * it.speed + it.phase;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    rebuild();
    var text = MODES[state.mode] || '—';
    setLabel(lab, parts.label, text, 0, 2.6, 0, 0.3);
    setLabel(lab, parts.label2, 'n = ' + fmt(state.ra, 0), 0, 2.2, 0, 0.26);
  }

  function drawGraph(ctx, w, h, c) {
    var items = [];
    var yMax = 1;
    for (var i = 0; i < MODES.length; i++) {
      items.push({ cat: (MODES[i]||'').slice(0,10), v: (i === state.mode) ? state.ra : Math.round(state.ra * (0.4 + i*0.2)), color: COLORS[i % COLORS.length] });
      yMax = Math.max(yMax, items[i].v);
    }
    yMax = Math.ceil(yMax * 1.2) || 1;
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: items.length, xStep: 1, yMin: 0, yMax: yMax, yStep: Math.max(1, Math.round(yMax/5)), xFmt: function(){return '';}, xLabel: 'режим', yLabel: 'значение' });
    if (g.plotW <= 10) return;
    var slot = g.plotW / items.length, bw = slot * 0.55, i, cx, top, base;
    ctx.font = '11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < items.length; i++) {
      cx = g.padL + slot * (i + 0.5);
      top = g.yOf(Math.min(yMax, items[i].v));
      base = g.yOf(0);
      ctx.fillStyle = '#' + ('000000' + items[i].color.toString(16)).slice(-6);
      ctx.fillRect(cx - bw / 2, top, bw, base - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(items[i].v, 0), cx, top - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(items[i].cat, cx, base + 6);
    }
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.ra, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.rb, 0);
${extra}    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'Параметр A = ' + fmt(state.ra, 0);
    if ($('lvB')) $('lvB').textContent = 'Параметр B = ' + fmt(state.rb, 0);
    if ($('lvResult')) $('lvResult').textContent = 'Результат: ' + fmt(state.ra * state.rb, 0);
    if ($('lvEq')) $('lvEq').textContent = ${JSON.stringify(eq)};
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.0, 0] });
    if (!lab) return;
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      var tEl = $('animTime');
      if (tEl) tEl.textContent = 't = ' + fmt(state.animT, 1) + ' с';
    });
    updateScene();
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.ra = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.rb = Number(rb.value); update(); });
    var rc = $('rC');
    if (rc) rc.addEventListener('input', function () { state.rc = Number(rc.value); update(); });
    buildScene();
    var btn = $('animToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        state.running = !state.running;
        btn.textContent = state.running ? 'Пауза' : 'Старт';
        btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }
    var sb = $('solutionToggle'), body = $('solutionBody');
    if (sb && body) {
      sb.addEventListener('click', function () {
        var open = body.classList.toggle('is-open');
        sb.setAttribute('aria-expanded', open ? 'true' : 'false');
        sb.textContent = open ? 'Скрыть решение' : 'Показать решение';
      });
    }
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
`;
}

function writeTopic(root, spec) {
  const htmlDir = path.join(root, 'chemistry', '9');
  const jsDir = path.join(root, 'js', 'topics');
  fs.mkdirSync(htmlDir, { recursive: true });
  fs.mkdirSync(jsDir, { recursive: true });
  fs.writeFileSync(path.join(htmlDir, spec.id + '.html'), htmlTemplate(spec), 'utf8');
  fs.writeFileSync(path.join(jsDir, 'chemistry-9-' + spec.id + '.js'), jsTemplate(spec), 'utf8');
  console.log('done', spec.id);
}

module.exports = { writeTopic };
