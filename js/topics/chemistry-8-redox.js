/* Химия 8 — Окислительно-восстановительные реакции. */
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
  var lab = null, parts = { label: {}, label2: {}, znLabel: {}, cuLabel: {}, zn: null, cu: null, electrons: [], ready: false, items: [] };
  var graph = null;

  var MODES = ["окислитель", "восстановитель", "сравнение"];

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
    // Диаграмма баланса: сколько электронов отдано и принято.
    var a = state.a, b = state.b;
    var val = a * b;
    var maxV = Math.max(1, val);
    var step = Math.max(1, Math.ceil(maxV / 5));
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 2, xStep: 1, yMin: 0, yMax: maxV, yStep: step,
      xLabel: 'перенос электронов', yLabel: 'e⁻',
      xFmt: function () { return ''; }
    });
    if (g.plotW <= 10) return;
    var names = ['отдано e⁻', 'принято e⁻'];
    var cols = ['#60a5fa', '#b45309'];
    var cx = [0.5, 1.5];
    var i;
    for (i = 0; i < 2; i++) {
      var x0 = g.xOf(cx[i] - 0.32), x1 = g.xOf(cx[i] + 0.32);
      var y0 = g.yOf(0), y1 = g.yOf(val);
      ctx.fillStyle = cols[i];
      ctx.fillRect(x0, y1, x1 - x0, y0 - y1);
      ctx.fillStyle = c.strong;
      ctx.font = '13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(val, 0), (x0 + x1) / 2, y1 - 4);
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(names[i], (x0 + x1) / 2, g.padT + g.plotH + 8);
    }
    // Линия равенства: иллюстрация того, что отдано = принято.
    var yy = g.yOf(val);
    ctx.strokeStyle = c.text; ctx.lineWidth = 1;
    if (ctx.setLineDash) ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(g.xOf(0.12), yy); ctx.lineTo(g.xOf(1.88), yy); ctx.stroke();
    if (ctx.setLineDash) ctx.setLineDash([]);
    ctx.fillStyle = c.text; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillText('a·b = ' + fmt(a, 0) + '·' + fmt(b, 0) + ' = ' + fmt(val, 0) + ' e⁻', g.padL, g.padT + 2);
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'электронов: ' + fmt(state.a, 0);
    if ($('lvB')) $('lvB').textContent = 'частиц: ' + fmt(state.b, 0);
    var total = state.a * state.b;
    if ($('lvResult')) $('lvResult').textContent = 'перенесено e⁻ = ' + fmt(total, 0);
    var eq;
    if (state.mode === 0) eq = 'Cu²⁺ + ' + fmt(state.a, 0) + ' e⁻ → Cu⁰';
    else if (state.mode === 1) eq = 'Zn⁰ − ' + fmt(state.a, 0) + ' e⁻ → Zn²⁺';
    else eq = 'Zn⁰ − ' + fmt(state.a, 0) + ' e⁻ → Zn²⁺ ; Cu²⁺ + ' + fmt(state.a, 0) + ' e⁻ → Cu⁰';
    if ($('lvEq')) $('lvEq').textContent = eq;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.4, 0] });
    if (!lab) return;
    // Восстановитель Zn⁰ — серый шар слева.
    parts.zn = lab.addSphere({ radius: 1.0, color: 0x94a3b8, x: -3, y: 1.6, z: 0 });
    // Окислитель Cu²⁺ — синий шар справа.
    parts.cu = lab.addSphere({ radius: 1.0, color: 0x3b82f6, x: 3, y: 1.6, z: 0 });
    // Пул жёлтых электронов (не более 10).
    parts.electrons = [];
    for (var i = 0; i < 10; i++) {
      var e = lab.addSphere({ radius: 0.16, color: 0xfacc15, emissive: 0x7a4a00, x: -4.6, y: 1.6, z: 0 });
      parts.electrons.push(e);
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
    var a = state.a, b = state.b, mode = state.mode;
    // Параметр вдоль дуги: 0 — старт, 1 — финиш.
    var T = 2.4;
    var p = (state.animT % T) / T;
    var startX, endX, midX;
    if (mode === 0) { startX = -4.6; endX = 2.1; midX = 0; }
    else if (mode === 1) { startX = -2.1; endX = 4.6; midX = 0; }
    else { startX = -2.1; endX = 2.1; midX = 0; }
    var startY = 1.6, endY = 1.6, ctrlY = 3.6, ctrlZ = 1.0;
    // Движение электронов по квадратичной кривой Безье с задержками.
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      var vis = i < b;
      e.visible = vis;
      if (!vis) continue;
      var u = ((state.animT / T) + i / Math.max(1, b)) % 1;
      var m = 1 - u;
      e.position.x = m * m * startX + 2 * m * u * midX + u * u * endX;
      e.position.y = m * m * startY + 2 * m * u * ctrlY + u * u * endY;
      e.position.z = 2 * m * u * ctrlZ;
    }
    // Смешение цвета: восстановитель серый→голубой, окислитель синий→медный.
    function mix(h1, h2, t) {
      if (t < 0) t = 0; if (t > 1) t = 1;
      var r1 = (h1 >> 16) & 255, g1 = (h1 >> 8) & 255, b1 = h1 & 255;
      var r2 = (h2 >> 16) & 255, g2 = (h2 >> 8) & 255, b2 = h2 & 255;
      var r = Math.round(r1 + (r2 - r1) * t);
      var g = Math.round(g1 + (g2 - g1) * t);
      var bl = Math.round(b1 + (b2 - b1) * t);
      return (r << 16) | (g << 8) | bl;
    }
    if (parts.zn && parts.zn.visible && parts.zn.material) parts.zn.material.color.setHex(mix(0x94a3b8, 0x60a5fa, p));
    if (parts.cu && parts.cu.visible && parts.cu.material) parts.cu.material.color.setHex(mix(0x3b82f6, 0xb45309, p));
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var a = state.a, mode = state.mode;
    parts.zn.visible = (mode === 1 || mode === 2);
    parts.cu.visible = (mode === 0 || mode === 2);
    var eq;
    if (mode === 0) eq = 'Cu²⁺ + ' + fmt(a, 0) + ' e⁻ → Cu⁰  (принимает)';
    else if (mode === 1) eq = 'Zn⁰ − ' + fmt(a, 0) + ' e⁻ → Zn²⁺  (отдаёт)';
    else eq = 'Zn⁰ − ' + fmt(a, 0) + ' e⁻ → Zn²⁺ ; Cu²⁺ + ' + fmt(a, 0) + ' e⁻ → Cu⁰';
    setLabel(lab, parts.label, eq, 0, 4.4, 0, 0.30);
    setLabel(lab, parts.znLabel, 'Zn⁰', -3, 3.1, 0, 0.26);
    setLabel(lab, parts.cuLabel, 'Cu²⁺', 3, 3.1, 0, 0.26);
    if (parts.znLabel.obj) parts.znLabel.obj.visible = parts.zn.visible;
    if (parts.cuLabel.obj) parts.cuLabel.obj.visible = parts.cu.visible;
    setLabel(lab, parts.label2, 'отдано e⁻ = ' + fmt(state.a * state.b, 0), 0, 3.4, 0, 0.24);
    animate();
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
