/* Химия 8 — Ковалентная неполярная связь. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };
  var state = { mode: 0, a: 5, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, objs: [], electrons: [], builtKey: '' };
  var graph = null;

  var MODES = ["O₂", "N₂", "H₂", "Cl₂", "F₂", "Br₂", "I₂"];

  // Данные молекул: число общих пар (связей) и валентных электронов одного атома.
  var MOL = [
    { name: 'O₂', bonds: 2, valence: 6, color: 0xef4444, eq: 'O=O' },
    { name: 'N₂', bonds: 3, valence: 5, color: 0x3b82f6, eq: 'N≡N' },
    { name: 'H₂', bonds: 1, valence: 1, color: 0xf1f5f9, eq: 'H–H' },
    { name: 'Cl₂', bonds: 1, valence: 7, color: 0x22c55e, eq: 'Cl–Cl' },
    { name: 'F₂', bonds: 1, valence: 7, color: 0xa3e635, eq: 'F–F' },
    { name: 'Br₂', bonds: 1, valence: 7, color: 0x92400e, eq: 'Br–Br' },
    { name: 'I₂', bonds: 1, valence: 7, color: 0x7c3aed, eq: 'I–I' }
  ];

  // Молекула выбирается ползунком «Молекула» (idx=(a−1) mod N), а селектор сдвигает выбор.
  function molIdx() { return ((state.a - 1) % MOL.length + state.mode) % MOL.length; }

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
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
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
    var xStep = o.xStep || 2, yStep = o.yStep || 2;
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
    return { xOf: xOf, yOf: yOf, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax, padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH };
  }

  function setLabel(lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  }

  // Удаление всех построенных объектов сцены.
  function clearObjs() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = []; parts.electrons = [];
  }

  function drawGraph(ctx, w, h, c) {
    // Столбцы: валентные электроны одного атома и число общих пар.
    var mol = MOL[molIdx()];
    var items = [
      { v: mol.valence, color: 0x3b82f6, cat: 'валентных e⁻ (1 атом)' },
      { v: mol.bonds, color: 0x22c55e, cat: 'общих пар' }
    ];
    var yMax = 6;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 2, xStep: 1, yMin: 0, yMax: yMax, yStep: 2,
      xLabel: 'связь', yLabel: 'число', xFmt: function () { return ''; }
    });
    if (g.plotW <= 10) return;
    var slot = g.plotW / items.length, bw = slot * 0.5, i, cx, top, base;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < items.length; i++) {
      cx = g.padL + slot * (i + 0.5);
      top = g.yOf(Math.min(yMax, items[i].v)); base = g.yOf(0);
      ctx.fillStyle = '#' + ('000000' + items[i].color.toString(16)).slice(-6);
      ctx.fillRect(cx - bw / 2, top, bw, base - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(items[i].v, 0), cx, top - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(items[i].cat, cx, base + 8);
    }
  }

  function update() {
    var idx = molIdx();
    var mol = MOL[idx];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[idx] || '—';
    if ($('lvA')) $('lvA').textContent = mol.name;
    if ($('lvB')) $('lvB').textContent = 'общих пар: ' + mol.bonds;
    if ($('lvResult')) $('lvResult').textContent = 'валентных e⁻: ' + (2 * mol.valence);
    if ($('lvEq')) $('lvEq').textContent = mol.eq;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 7, theta: 0.5, phi: 1.05, target: [0, 1.15, 0] });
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

  function animate() {
    if (!lab || !parts.ready) return;
    // Общие электронные пары колеблются в общей области между атомами.
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      e.mesh.position.x = e.x0 + 0.06 * Math.sin(state.animT * 3 + e.phase);
      e.mesh.position.y = e.y0 + 0.06 * Math.cos(state.animT * 3 + e.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var idx = molIdx();
    var key = idx + ':' + state.b;
    if (key !== parts.builtKey) {
      clearObjs();
      var mol = MOL[idx];
      var s = 0.85 + state.b * 0.05;      // масштаб сцены
      var sep = 1.1 * s;                  // половина расстояния между атомами
      var ay = 1.2;
      var a1 = lab.addSphere({ radius: 0.5, color: mol.color, x: -sep, y: ay, z: 0 });
      var a2 = lab.addSphere({ radius: 0.5, color: mol.color, x: sep, y: ay, z: 0 });
      parts.objs.push(a1, a2);
      parts.objs.push(lab.addLine([[-sep, ay, 0], [sep, ay, 0]], { color: 0x94a3b8, opacity: 0.5 }));
      // Общие пары: по 2 электрона на связь, в общей области между атомами.
      parts.electrons = [];
      var eCount = mol.bonds * 2;
      for (var i = 0; i < eCount; i++) {
        var pair = Math.floor(i / 2);
        var side = i % 2 === 0 ? 1 : -1;
        var y0 = ay + (pair - (mol.bonds - 1) / 2) * 0.34;
        var x0 = side * 0.16;
        var mesh = lab.addSphere({ radius: 0.11, color: 0x3b82f6, x: x0, y: y0, z: 0, emissive: 0x1d4ed8 });
        parts.objs.push(mesh);
        parts.electrons.push({ mesh: mesh, x0: x0, y0: y0, phase: i * 1.3 });
      }
      parts.objs.push(lab.addLabel(mol.eq, { x: 0, y: ay - 0.8, z: 0, height: 0.28 }));
      parts.builtKey = key;
    }
    animate();
    var mol2 = MOL[idx];
    var typeName = mol2.bonds === 1 ? 'одинарная' : (mol2.bonds === 2 ? 'двойная' : 'тройная');
    setLabel(lab, parts.label, mol2.name + ' · ' + typeName + ' ковалентная неполярная связь', 0, 3.0, 0, 0.28);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.a = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.b = Number(rb.value); update(); });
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
