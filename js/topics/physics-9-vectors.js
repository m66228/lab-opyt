/* Физика 9 — §4–5 Вектор, проекции: aₓ = a·cos α, a_y = a·sin α. */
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
    for (var i = 0; i <= 120; i++) {
      var xv = x0 + (x1 - x0) * i / 120;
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
  function chosen(id, fn) { var el = $(id); if (el) el.addEventListener('change', function () { fn(el.value); }); }
  function solution() {
    var btn = $('solutionToggle'), body = $('solutionBody');
    if (!btn || !body) return;
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрыть решение' : 'Показать решение';
    });
  }

  // --- Тема ---------------------------------------------------------------
  var TYPES = {
    speed: { name: 'Скорость', unit: 'м/с', color: 0x4f46e5 },
    force: { name: 'Сила', unit: 'Н', color: 0xef4444 },
    move: { name: 'Перемещение', unit: 'м', color: 0x10b981 }
  };
  var state = { len: 10, angle: 60, type: 'speed' };
  var lab = null, parts = { vecLine: null, head: null, px: null, py: null, gx: null, gy: null, axisX: null, axisY: null, label: {}, labelAx: {}, labelAy: {} };
  var graph = null, ORIGIN = [-2.6, 0.08, 0], SCALE = 0.2;

  function vals() {
    var rad = state.angle * Math.PI / 180;
    return { ax: state.len * Math.cos(rad), ay: state.len * Math.sin(rad), rad: rad };
  }
  function unit() { return TYPES[state.type].unit; }

  function update() {
    var t = TYPES[state.type], v = vals(), u = t.unit;
    var lo = $('lenOut'); if (lo) lo.textContent = fmt(state.len, 1) + ' ' + u;
    var ao = $('angleOut'); if (ao) ao.textContent = fmt(state.angle, 0) + '°';
    $('f1').textContent = 'a = ' + fmt(state.len, 1) + ' ' + u + ' (' + t.name.toLowerCase() + ')';
    $('f2').textContent = 'aₓ = ' + fmt(state.len, 1) + ' · cos ' + fmt(state.angle, 0) + '° = ' + fmt(v.ax, 2) + ' ' + u;
    $('f3').textContent = 'a_y = ' + fmt(state.len, 1) + ' · sin ' + fmt(state.angle, 0) + '° = ' + fmt(v.ay, 2) + ' ' + u;
    $('f4').textContent = '√(aₓ² + a_y²) = ' + fmt(Math.sqrt(v.ax * v.ax + v.ay * v.ay), 2) + ' ' + u;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.32, phi: 1.2, target: [0.3, 1.8, 0], fov: 45 });
    if (!lab) return;
    // Оси координат
    lab.addLine([[-3.2, 0.04, 0], [5.4, 0.04, 0]], { color: 0x64748b });
    lab.addLine([[0, 0.04, 0], [0, 5.2, 0]], { color: 0x64748b });
    lab.addCone({ radius: 0.08, height: 0.25, color: 0x64748b, x: 5.5, y: 0.04, z: 0, rz: -Math.PI / 2 });
    lab.addCone({ radius: 0.08, height: 0.25, color: 0x64748b, x: 0, y: 5.3, z: 0 });
    lab.addLabel('X', { x: 5.85, y: 0.04, z: 0, height: 0.26 });
    lab.addLabel('Y', { x: 0, y: 5.65, z: 0, height: 0.26 });
    // Проекции и пунктирные линии-построения
    parts.px = lab.addLine([[0, 0.05, 0], [1, 0.05, 0]], { color: 0x10b981 });
    parts.py = lab.addLine([[0, 0.05, 0], [0, 1, 0]], { color: 0xf59e0b });
    parts.gx = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x94a3b8, opacity: 0.7 });
    parts.gy = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x94a3b8, opacity: 0.7 });
    parts.vecLine = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x4f46e5 });
    parts.head = lab.addCone({ radius: 0.16, height: 0.45, color: 0x4f46e5, x: 0, y: 0, z: 0 });
    parts.ready = true;
    updateScene();
  }

  function setLine(line, pts, color) {
    if (!line) return;
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
    if (line.material && color != null) line.material.color.setHex(color);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var v = vals(), t = TYPES[state.type];
    var ox = ORIGIN[0], oy = ORIGIN[1];
    var tx = ox + SCALE * v.ax, ty = oy + SCALE * v.ay;
    setLine(parts.px, [[ox, oy, 0], [tx, oy, 0]], 0x10b981);
    setLine(parts.py, [[ox, oy, 0], [ox, ty, 0]], 0xf59e0b);
    setLine(parts.gx, [[tx, ty, 0], [tx, oy, 0]], 0x94a3b8);
    setLine(parts.gy, [[tx, ty, 0], [ox, ty, 0]], 0x94a3b8);
    setLine(parts.vecLine, [[ox, oy, 0], [tx, ty, 0]], t.color);
    parts.head.position.set(tx, ty, 0);
    parts.head.rotation.z = v.rad - Math.PI / 2;
    parts.head.material.color.setHex(t.color);
    // Подписи
    setLabel(lab, parts.label, 'a = ' + fmt(state.len, 1) + ' ' + t.unit + ', α = ' + fmt(state.angle, 0) + '°', 0.4, 4.75, 0, 0.3);
    var lx = clamp(tx, ox + 0.4, ox + 3.6), ly = clamp(ty, oy + 0.4, oy + 3.6);
    setLabel(lab, parts.labelAx, 'aₓ = ' + fmt(v.ax, 2) + ' ' + t.unit, clamp((ox + tx) / 2, ox + 0.7, ox + 3.2), oy - 0.42, 0, 0.25);
    setLabel(lab, parts.labelAy, 'a_y = ' + fmt(v.ay, 2) + ' ' + t.unit, ox - 1.05, clamp((oy + ty) / 2, oy + 0.5, oy + 3.6), 0, 0.25);
    void lx; void ly;
  }

  function drawGraph(ctx, w, h, c) {
    var v = vals(), L = state.len, u = unit();
    var lim = Math.max(1, Math.ceil(L / 5) * 5);
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 180, xStep: 30, yMin: -lim, yMax: lim,
      xLabel: 'угол α, °', yLabel: 'проекция, ' + u,
      xFmt: function (val) { return fmt(val, 0) + '°'; }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    var rad = function (deg) { return deg * Math.PI / 180; };
    curve(ctx, g, 0, 180, function (deg) { return L * Math.cos(rad(deg)); }, '#10b981', 2.5);
    curve(ctx, g, 0, 180, function (deg) { return L * Math.sin(rad(deg)); }, '#f59e0b', 2.5);
    // Нулевая линия
    ctx.strokeStyle = c.strong; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(g.padL, g.yOf(0)); ctx.lineTo(g.padL + g.plotW, g.yOf(0)); ctx.stroke();
    var sx = g.xOf(state.angle);
    ctx.strokeStyle = c.accent; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, g.padT); ctx.lineTo(sx, g.padT + g.plotH); ctx.stroke(); ctx.setLineDash([]);
    point(ctx, g, sx, g.yOf(v.ax), 'aₓ = ' + fmt(v.ax, 2) + ' ' + u, '#10b981');
    point(ctx, g, sx, g.yOf(v.ay), 'a_y = ' + fmt(v.ay, 2) + ' ' + u, '#f59e0b');
    formula(ctx, g, 'aₓ = a·cos α   a_y = a·sin α', c.accent);
  }

  function init() {
    graph = makeGraph('graphMain', drawGraph);
    buildScene();
    range('lenRange', function (v) { state.len = v; update(); });
    range('angleRange', function (v) { state.angle = v; update(); });
    chosen('typeSelect', function (v) { state.type = v; update(); });
    solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
