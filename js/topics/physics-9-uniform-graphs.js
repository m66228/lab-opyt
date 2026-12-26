/* Физика 9 — §8 Графики равномерного движения: x(t) — прямая, v(t) — горизонталь. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  function fmt(v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function cssVar(n, f) {
    var v = getComputedStyle(document.body).getPropertyValue(n);
    return (v && v.trim()) || f;
  }
  function setLabel(lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj && holder.text === text) { holder.obj.position.set(x, y, z); return; }
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  }

  // --- График -------------------------------------------------------------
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
        text: cssVar('--text-muted', '#475569'),
        strong: cssVar('--text-main', '#0f172a'),
        line: cssVar('--border-color', '#e2e8f0'),
        surface: cssVar('--bg-surface', '#ffffff'),
        accent: cssVar('--accent', '#4f46e5')
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  }
  function niceStep(x) {
    if (!(x > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  }
  function frame(ctx, w, h, o) {
    var c = o.c, padL = 64, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || niceStep((xMax - xMin) / 4);
    var yStep = o.yStep || niceStep((yMax - yMin) / 4);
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
  function curve(ctx, g, x0, x1, fn, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    for (var i = 0; i <= 80; i++) {
      var xv = x0 + (x1 - x0) * i / 80;
      var px = g.xOf(xv), py = g.yOf(fn(xv));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  function point(ctx, g, sx, sy, label, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    if (!label) return;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.textAlign = sx > g.padL + g.plotW - 130 ? 'right' : 'left';
    ctx.fillText(label, sx + (sx > g.padL + g.plotW - 130 ? -10 : 10), sy - 16);
  }
  function formula(ctx, g, text, color) {
    ctx.fillStyle = color;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(text, g.padL + 8, g.padT + 4);
  }
  // ------------------------------------------------------------------------

  function range(id, fn) { var el = $(id); if (el) el.addEventListener('input', function () { fn(Number(el.value)); }); }
  function pause(state) {
    var btn = $('animToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.running = !state.running;
      btn.textContent = state.running ? 'Пауза' : 'Старт';
      btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
    });
  }
  function solution() {
    var btn = $('solutionToggle'), body = $('solutionBody');
    if (!btn || !body) return;
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрыть решение' : 'Показать решение';
    });
  }
  function animTime(t) { var el = $('animTime'); if (el) el.textContent = 't = ' + fmt(t, 1) + ' с'; }

  // --- Тема ---------------------------------------------------------------
  var TMAX = 10, state = { x0: -4, v: 3, running: true, animT: 0 };
  var lab = null, parts = { car: null, label: {} };
  var graphX = null, graphV = null;

  function update() {
    var o = $('x0Out'); if (o) o.textContent = fmt(state.x0, 0).replace('-', '−') + ' м';
    o = $('vOut'); if (o) o.textContent = fmt(state.v, 1).replace('-', '−') + ' м/с';
    var x5 = state.x0 + state.v * 5;
    $('f1').textContent = 'x = ' + fmt(state.x0, 0) + ' + ' + fmt(state.v, 1) + '·t';
    $('f2').textContent = 'x = ' + fmt(state.x0, 0) + ' + ' + fmt(state.v, 1) + ' · 5 = ' + fmt(x5, 1) + ' м';
    $('f3').textContent = 's = |' + fmt(state.v, 1) + '| · 5 = ' + fmt(Math.abs(state.v) * 5, 1) + ' м';
    updateScene();
    if (graphX) graphX.redraw();
    if (graphV) graphV.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.4, phi: 1.12, target: [0, 0.9, 0], fov: 45 });
    if (!lab) return;
    // Координатная ось
    lab.addLine([[-5.2, 0.06, 0], [5.4, 0.06, 0]], { color: 0x64748b });
    lab.addCone({ radius: 0.08, height: 0.26, color: 0x64748b, x: 5.5, y: 0.06, z: 0, rz: -Math.PI / 2 });
    lab.addLabel('X, м', { x: 5.9, y: 0.2, z: 0, height: 0.25 });
    lab.addLabel('−10', { x: -4.5, y: 0.25, z: 0.8, height: 0.22 });
    lab.addLabel('0', { x: 0, y: 0.25, z: 0.8, height: 0.22 });
    lab.addLabel('10', { x: 4.5, y: 0.25, z: 0.8, height: 0.22 });
    // Дорожка
    lab.addBox({ width: 10.4, height: 0.08, depth: 1.7, color: 0x94a3b8, x: 0, y: 0.02, z: 0, opacity: 0.45 });
    // Автомобиль (кузов — родитель для остальных частей)
    parts.car = lab.addBox({ width: 1.2, height: 0.42, depth: 0.85, color: 0xef4444, x: -2, y: 0.55, z: 0, metalness: 0.25, roughness: 0.4 });
    lab.addBox({ width: 0.65, height: 0.34, depth: 0.75, color: 0xb91c1c, x: -0.05, y: 0.34, z: 0, parent: parts.car });
    lab.addCylinder({ radius: 0.22, height: 0.9, color: 0x1e293b, x: -0.35, y: -0.28, z: 0, rx: Math.PI / 2, parent: parts.car });
    lab.addCylinder({ radius: 0.22, height: 0.9, color: 0x1e293b, x: 0.35, y: -0.28, z: 0, rx: Math.PI / 2, parent: parts.car });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      animTime(state.animT);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var period = 20;
    var x = state.x0 + state.v * state.animT;
    var wrapped = ((x + 10) % period + period) % period; // 0..20 м
    parts.car.position.x = -4.5 + wrapped * 9 / period;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    setLabel(lab, parts.label, 'x = ' + fmt(state.x0, 0) + ' + ' + fmt(state.v, 1) + '·t;  x(5 с) = ' + fmt(state.x0 + state.v * 5, 1) + ' м', 0, 1.75, 0, 0.3);
    animate();
  }

  function drawX(ctx, w, h, c) {
    var a = state.x0, b = state.x0 + state.v * TMAX;
    var lo = Math.min(a, b, 0), hi = Math.max(a, b, 0);
    if (hi - lo < 10) { hi += 5; lo -= 5; }
    var pad = Math.max(5, (hi - lo) * 0.15);
    var yMin = Math.floor((lo - pad) / 10) * 10, yMax = Math.ceil((hi + pad) / 10) * 10;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: yMin, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'x, м'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    curve(ctx, g, 0, TMAX, function (t) { return state.x0 + state.v * t; }, c.accent, 2.5);
    point(ctx, g, g.xOf(5), g.yOf(state.x0 + state.v * 5), 'x(5) = ' + fmt(state.x0 + state.v * 5, 1) + ' м', c.accent);
    formula(ctx, g, 'x = x₀ + v·t', c.accent);
  }

  function drawV(ctx, w, h, c) {
    var lim = Math.max(4, Math.ceil(Math.abs(state.v) * 1.3 / 2) * 2);
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: -lim, yMax: lim,
      xLabel: 'время t, с', yLabel: 'v, м/с'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    ctx.strokeStyle = c.strong; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(g.padL, g.yOf(0)); ctx.lineTo(g.padL + g.plotW, g.yOf(0)); ctx.stroke();
    curve(ctx, g, 0, TMAX, function () { return state.v; }, '#10b981', 2.5);
    point(ctx, g, g.xOf(5), g.yOf(state.v), 'v = ' + fmt(state.v, 1) + ' м/с', '#10b981');
    formula(ctx, g, 'v = const', '#10b981');
  }

  function init() {
    graphX = makeGraph('graphX', drawX);
    graphV = makeGraph('graphV', drawV);
    buildScene();
    range('x0Range', function (v) { state.x0 = v; state.animT = 0; update(); });
    range('vRange', function (v) { state.v = v; update(); });
    pause(state);
    solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
