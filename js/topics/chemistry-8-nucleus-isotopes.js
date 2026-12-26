/* Химия 8 — Состав атомного ядра. Изотопы. */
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

  var state = { mode: 0, a: 0, b: 4, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, protons: [], neutrons: [], electron: null };
  var graph = null;

  // Изотопы водорода: 1 протон и 1 электрон у всех, разное число нейтронов
  var ISO = [
    { name: 'протий', N: 0 },
    { name: 'дейтерий', N: 1 },
    { name: 'тритий', N: 2 }
  ];
  var MODES = ["протий", "дейтерий", "тритий"];
  var EL_Y = 1.0;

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

  // Тематический график: массовое число A = Z + N для трёх изотопов водорода
  function drawGraph(ctx, w, h, c) {
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 4, xStep: 1, yMin: 0, yMax: 4, yStep: 1, xLabel: 'изотоп водорода', yLabel: 'A — массовое число' });
    if (g.plotW <= 10) return;
    var i, A, x1, x2, yTop, yBase;
    for (i = 0; i < 3; i++) {
      A = 1 + ISO[i].N;
      x1 = g.xOf(i + 1 - 0.3); x2 = g.xOf(i + 1 + 0.3);
      yTop = g.yOf(A); yBase = g.yOf(0);
      ctx.fillStyle = (i === state.mode) ? c.accent : c.line;
      ctx.fillRect(x1, yTop, x2 - x1, yBase - yTop);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.fillText('A=' + A, g.xOf(i + 1), yTop - 4);
      ctx.fillStyle = c.text; ctx.textBaseline = 'top';
      ctx.fillText(ISO[i].name, g.xOf(i + 1), yBase + 6);
    }
  }

  function update() {
    var iso = ISO[state.mode] || ISO[0];
    var A = 1 + iso.N;
    if ($('rAOut')) $('rAOut').textContent = fmt(iso.N, 0);
    if ($('rBOut')) $('rBOut').textContent = '×' + fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'нейтронов: ' + fmt(iso.N, 0);
    if ($('lvB')) $('lvB').textContent = 'масштаб ×' + fmt(state.b, 0);
    if ($('lvResult')) $('lvResult').textContent = sup(A) + 'H (' + iso.name + '): A = ' + fmt(A, 0) + ' (1p + ' + iso.N + 'n)';
    if ($('lvEq')) {
      var arr = [], i;
      for (i = 0; i < 3; i++) {
        var s = sup(i + 1) + 'H: 1p + ' + i + 'n';
        if (i === state.mode) s = '«' + s + '»';
        arr.push(s);
      }
      $('lvEq').textContent = arr.join('; ');
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.05, target: [0, EL_Y, 0] });
    if (!lab) return;
    // Ядро: 1 протон (красный)
    parts.protons.push(lab.addSphere({ radius: 0.34, color: 0xef4444, emissive: 0x7f1d1d, x: 0, y: EL_Y, z: 0 }));
    // До двух нейтронов (серые) — видимость зависит от изотопа
    var nPos = [[0.31, EL_Y + 0.04, 0.12], [-0.25, EL_Y - 0.05, -0.16]];
    for (var i = 0; i < 2; i++) {
      parts.neutrons.push(lab.addSphere({ radius: 0.34, color: 0x64748b, x: nPos[i][0], y: nPos[i][1], z: nPos[i][2] }));
    }
    // Электрон на оболочке
    parts.electron = lab.addSphere({ radius: 0.16, color: 0xf59e0b, emissive: 0x78350f, x: 1.5, y: EL_Y, z: 0 });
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
    if (parts.electron) {
      var a = state.animT * 1.6;
      parts.electron.position.x = Math.cos(a) * 1.5;
      parts.electron.position.z = Math.sin(a) * 1.5;
      parts.electron.position.y = EL_Y + 0.35 * Math.sin(a * 2);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var iso = ISO[state.mode] || ISO[0];
    for (var i = 0; i < parts.neutrons.length; i++) parts.neutrons[i].visible = i < iso.N;
    lab.setOrbit(null, null, 12 - state.b);
    animate();
    var text = sup(1 + iso.N) + 'H (' + iso.name + '): 1p + ' + iso.N + 'n';
    setLabel(lab, parts.label, text, 0, EL_Y + 1.15, 0, 0.28);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode'), ra = $('rA');
    if (sel) sel.addEventListener('change', function () {
      state.mode = Number(sel.selectedIndex);
      state.a = ISO[state.mode].N;
      if (ra) ra.value = state.mode;
      update();
    });
    if (ra) ra.addEventListener('input', function () {
      state.a = Number(ra.value);
      state.mode = Math.max(0, Math.min(2, state.a));
      if (sel) sel.selectedIndex = state.mode;
      update();
    });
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
