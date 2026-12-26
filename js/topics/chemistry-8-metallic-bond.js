/* Химия 8 — Металлическая связь. */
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
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  function sup(k) { var s = '', t = String(k); for (var i = 0; i < t.length; i++) s += SUP[+t[i]]; return s; }
  function ionStr(v) { if (v === 0) return '⁰'; if (v === 1) return '⁺'; if (v === -1) return '⁻'; return (v > 0 ? '⁺' : '⁻') + sup(Math.abs(v)); }
  var state = { mode: 0, a: 1, b: 4, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, objs: [], ions: [], electrons: [], builtKey: '' };
  var graph = null;

  var MODES = ["решётка", "электроны", "сравнение"];

  function nIon() { return Math.round(state.a); }          // заряд катиона Meⁿ⁺
  function gridN() { return Math.max(3, Math.min(5, Math.round(state.b))); } // атомов в ряду
  function freeCount() { var N = gridN(); return N * N * N * nIon(); }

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

  function drawGraph(ctx, w, h, c) {
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 120, xStep: 20, yMin: 0, yMax: 120, xLabel: 'свободные e⁻, усл.', yLabel: 'электропроводность, усл.' });
    if (g.plotW <= 10) return;
    // Прямая: проводимость пропорциональна числу свободных электронов
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(120), g.yOf(120));
    ctx.stroke();
    var fc = Math.min(120, freeCount());
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(fc), g.yOf(fc), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    var n = nIon(), N = gridN(), free = freeCount();
    if ($('rAOut')) $('rAOut').textContent = fmt(n, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(N, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'заряд катиона Me' + ionStr(n);
    if ($('lvB')) $('lvB').textContent = N + '×' + N + '×' + N + ' катионов';
    if ($('lvResult')) $('lvResult').textContent = 'свободных e⁻: ' + free + ' (по ' + n + ' на атом)';
    if ($('lvEq')) $('lvEq').textContent = 'Me⁰ − ' + n + '·e⁻ ↔ Me' + ionStr(n) + ' + свободные e⁻';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function clearSys() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = []; parts.ions = []; parts.electrons = [];
  }

  // Кристаллическая решётка металла: катионы в узлах + облако свободных электронов.
  function buildSys() {
    if (!lab) return;
    clearSys();
    var N = gridN(), n = nIon();
    var sp = 0.62, half = (N - 1) / 2;
    var dim = (state.a * 0.5 + 0.4);
    var ix, iy, iz, i;
    for (ix = 0; ix < N; ix++) {
      for (iy = 0; iy < N; iy++) {
        for (iz = 0; iz < N; iz++) {
          var ion = lab.addSphere({
            radius: 0.17, color: 0xf59e0b,
            x: (ix - half) * sp, y: 0.45 + iy * sp, z: (iz - half) * sp,
            opacity: state.mode === 1 ? 0.4 : 1, transparent: true
          });
          parts.objs.push(ion);
          parts.ions.push({ mesh: ion, y0: 0.45 + iy * sp, phase: ix * 7 + iy * 3 + iz });
        }
      }
    }
    // Облако свободных электронов (часть для наглядности, полное число — в расчёте)
    var shown = Math.min(70, Math.max(8, freeCount()));
    var span = N * sp * 0.95;
    for (i = 0; i < shown; i++) {
      var ex = (Math.random() - 0.5) * span;
      var ey = 0.45 + Math.random() * (N - 1) * sp;
      var ez = (Math.random() - 0.5) * span;
      var mesh = lab.addSphere({ radius: 0.065, color: 0x38bdf8, x: ex, y: ey, z: ez, opacity: 0.9, transparent: true });
      parts.objs.push(mesh);
      parts.electrons.push({
        mesh: mesh, x0: ex, y0: ey, z0: ez,
        s1: 0.8 + Math.random() * 1.4, s2: 0.8 + Math.random() * 1.4, s3: 0.8 + Math.random() * 1.4,
        p1: Math.random() * 6.28, p2: Math.random() * 6.28, p3: Math.random() * 6.28
      });
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 7.5, theta: 0.6, phi: 1.0, target: [0, 1.1, 0] });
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
    var i;
    // Катионы лишь слегка колеблются в узлах
    for (i = 0; i < parts.ions.length; i++) {
      var io = parts.ions[i];
      io.mesh.position.y = io.y0 + 0.03 * Math.sin(state.animT * 4 + io.phase);
    }
    // Свободные электроны хаотично движутся по кристаллу
    for (i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      e.mesh.position.x = e.x0 + 0.55 * Math.sin(state.animT * e.s1 + e.p1);
      e.mesh.position.y = e.y0 + 0.45 * Math.sin(state.animT * e.s2 + e.p2);
      e.mesh.position.z = e.z0 + 0.55 * Math.sin(state.animT * e.s3 + e.p3);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var key = state.mode + ':' + state.a + ':' + state.b;
    if (key !== parts.builtKey) { buildSys(); parts.builtKey = key; }
    animate();
    setLabel(lab, parts.label, MODES[state.mode] + ': Me' + ionStr(nIon()) + ' + свободные e⁻ (' + freeCount() + ')', 0, 3.6, 0, 0.28);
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
