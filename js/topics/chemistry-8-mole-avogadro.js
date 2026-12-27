/* Химия 8 — Количество вещества. Моль. Постоянная Авогадро. */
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
  function sci(x, d) {
    if (!isFinite(x) || x === 0) return '0';
    d = d == null ? 2 : d;
    var e = Math.floor(Math.log10(Math.abs(x)));
    var mant = x / Math.pow(10, e);
    var s = fmt(mant, d);
    return s + '·10' + sup(e);
  }
  var NA = 6.02e23;
  var state = { mode: 0, m: 36, M: 18, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;

  var MODES = ["масса→моль", "моль→число", "сравнение"];

  function n() { return state.m / state.M; }
  function N() { return n() * NA; }

  function niceStep(range) {
    if (!(range > 0)) range = 1;
    var raw = range / 5;
    var p = Math.pow(10, Math.floor(Math.log10(raw)));
    var k = raw / p;
    var m = k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10;
    return m * p;
  }
  function axDigits(step) {
    if (step >= 1) return 0;
    if (step >= 0.1) return 1;
    if (step >= 0.01) return 2;
    return 3;
  }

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
    // Каждый режим строит свою зависимость:
    // 0) n = m/M  →  n(m);   1) N = n·N_A  →  N(n);   2) сравнение  →  N(m)
    var mm = state.m, MM = state.M, nn = n();
    var xMax, yMax, xLabel, yLabel, fn, px, py;
    if (state.mode === 0) {
      xMax = Math.max(2, mm * 1.25); yMax = xMax / MM;
      xLabel = 'm, г'; yLabel = 'n, моль';
      fn = function (x) { return x / MM; };
      px = mm; py = mm / MM;
    } else if (state.mode === 1) {
      xMax = Math.max(0.5, nn * 1.25); yMax = xMax * 6.02;
      xLabel = 'n, моль'; yLabel = 'N, ×10²³';
      fn = function (x) { return x * 6.02; };
      px = nn; py = nn * 6.02;
    } else {
      xMax = Math.max(2, mm * 1.25); yMax = (xMax / MM) * 6.02;
      xLabel = 'm, г'; yLabel = 'N, ×10²³';
      fn = function (x) { return (x / MM) * 6.02; };
      px = mm; py = (mm / MM) * 6.02;
    }
    var xs = niceStep(xMax), ys = niceStep(yMax);
    var xd = axDigits(xs), yd = axDigits(ys);
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: xMax, xStep: xs, yMin: 0, yMax: yMax, yStep: ys,
      xFmt: function (v) { return fmt(v, xd); }, yFmt: function (v) { return fmt(v, yd); },
      xLabel: xLabel, yLabel: yLabel
    });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(xMax), g.yOf(fn(xMax)));
    ctx.stroke();
    ctx.fillStyle = c.accent; ctx.beginPath();
    ctx.arc(g.xOf(px), g.yOf(py), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    var nn = n(), NN = N();
    if ($('rAOut')) $('rAOut').textContent = fmt(state.m, 0) + ' г';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.M, 0) + ' г/моль';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.m, 0) + ' г';
    if ($('lvB')) $('lvB').textContent = fmt(state.M, 0) + ' г/моль';
    if ($('lvResult')) $('lvResult').textContent = 'n = ' + fmt(nn, 3) + ' моль; N = ' + sci(NN, 3);
    if ($('lvEq')) {
      if (state.mode === 0) $('lvEq').textContent = 'n = m/M = ' + fmt(state.m, 0) + '/' + fmt(state.M, 0) + ' = ' + fmt(nn, 3) + ' моль';
      else if (state.mode === 1) $('lvEq').textContent = 'N = n·N_A = ' + fmt(nn, 3) + '·6,02·10²³ = ' + sci(NN, 3);
      else $('lvEq').textContent = 'n=m/M; N=n·N_A; N_A=6,02·10²³';
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.beaker = lab.addCylinder({ radius: 1.15, height: 2.0, color: 0x94a3b8, opacity: 0.22, x: 0, y: 1.0, z: 0, openEnded: true });
    for (var i = 0; i < 48; i++) {
      var ang = i / 48 * Math.PI * 2;
      var r = 0.75 * Math.sqrt((i % 12) / 12);
      var s = lab.addSphere({ radius: 0.09, color: 0x3b82f6, x: Math.cos(ang) * r, y: 0.3 + ((i * 7) % 15) / 15 * 1.2, z: Math.sin(ang) * r, opacity: 0.9, transparent: true });
      parts.items.push({ mesh: s, base: ang, r: r, y: 0.3 + ((i * 7) % 15) / 15 * 1.2, speed: 0.4 + (i % 5) * 0.1, phase: i });
    }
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
    var show = Math.max(2, Math.round(48 * Math.min(1, n() / 4)));
    for (var i = 0; i < parts.items.length; i++) {
      var p = parts.items[i];
      p.mesh.visible = i < show;
      if (!p.mesh.visible) continue;
      var a = p.base + state.animT * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y + 0.1 * Math.sin(state.animT * 2 + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
    var text = 'n = ' + fmt(n(), 3) + ' моль';
    setLabel(lab, parts.label, text, 0, 2.4, 0, 0.28);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.m = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.M = Number(rb.value); update(); });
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
