/* Физика 9 — §1–2 Относительность движения. v = Vп + Vт, график x(t). */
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
  function chosen(id, fn) { var el = $(id); if (el) el.addEventListener('change', function () { fn(el.value); }); }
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
  var state = { vp: 10, vc: 4, frame: 'ground', running: true, t: 0 };
  var lab = null, parts = { platform: null, cart: null, wheel1: null, wheel2: null, labelP: {}, labelC: {}, labelFrame: {} };
  var graph = null, SCALE = 0.02, CYCLE = 8;

  function velocities() {
    // Скорости в выбранной системе отсчёта (м/с)
    if (state.frame === 'platform') return { p: 0, c: state.vc };
    if (state.frame === 'cart') return { p: -state.vc, c: 0 };
    return { p: state.vp, c: state.vp + state.vc };
  }
  function frameName() {
    if (state.frame === 'platform') return 'СО «Платформа»';
    if (state.frame === 'cart') return 'СО «Тележка»';
    return 'СО «Стол / пол»';
  }
  function frameSpeeds() { return velocities(); }

  function update() {
    var o = $('vpOut'); if (o) o.textContent = fmt(state.vp, 0) + ' м/с';
    o = $('vcOut'); if (o) o.textContent = fmt(state.vc, 0) + ' м/с';
    var v = frameSpeeds();
    $('f1').textContent = fmt(v.p, 1) + ' м/с';
    $('f2').textContent = fmt(v.c, 1) + ' м/с';
    $('f3').textContent = 'x = ' + fmt(v.c, 1) + ' · 5 = ' + fmt(v.c * 5, 1) + ' м';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.38, phi: 1.12, target: [0, 1.4, 0], fov: 45 });
    if (!lab) return;
    parts.platform = lab.addBox({ width: 10, height: 0.35, depth: 3.2, color: 0x64748b, x: 0, y: 0.45, z: 0, metalness: 0.25, roughness: 0.6 });
    lab.addBox({ width: 10.1, height: 0.08, depth: 0.18, color: 0xf59e0b, x: 0, y: 0.66, z: 1.55 });
    lab.addBox({ width: 10.1, height: 0.08, depth: 0.18, color: 0xf59e0b, x: 0, y: 0.66, z: -1.55 });
    parts.cart = lab.addBox({ width: 1.7, height: 0.8, depth: 1.3, color: 0x4f46e5, x: 0, y: 1.12, z: 0, metalness: 0.2, roughness: 0.45 });
    lab.addBox({ width: 0.9, height: 0.55, depth: 1.1, color: 0x818cf8, x: 0, y: 1.75, z: 0, parent: parts.cart });
    parts.wheel1 = lab.addCylinder({ radius: 0.27, height: 1.42, color: 0x1e293b, x: -0.5, y: 0.8, z: 0, rx: Math.PI / 2, parent: parts.cart });
    parts.wheel2 = lab.addCylinder({ radius: 0.27, height: 1.42, color: 0x1e293b, x: 0.5, y: 0.8, z: 0, rx: Math.PI / 2, parent: parts.cart });
    // Стрелки направлений на платформе
    lab.addLine([[3.2, 0.75, 1.1], [4.4, 0.75, 1.1]], { color: 0xf59e0b });
    lab.addLine([[4.4, 0.75, 1.1], [4.05, 0.95, 1.1]], { color: 0xf59e0b });
    lab.addLine([[4.4, 0.75, 1.1], [4.05, 0.55, 1.1]], { color: 0xf59e0b });
    parts.t = 0;
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.t += dt;
      if (state.t >= CYCLE) state.t = 0;
      animTime(state.t);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var t = state.t, v = frameSpeeds();
    var platformX, cartX;
    if (state.frame === 'ground') {
      platformX = SCALE * state.vp * t;
      cartX = platformX + SCALE * (-200 + state.vc * t);
    } else if (state.frame === 'platform') {
      platformX = 0;
      cartX = SCALE * (-200 + state.vc * t);
    } else {
      cartX = 0;
      platformX = -SCALE * (-200 + state.vc * t);
    }
    parts.platform.position.x = platformX;
    parts.cart.position.x = cartX;
    var spin = t * state.vc * 0.25;
    if (parts.wheel1) parts.wheel1.rotation.z = spin;
    if (parts.wheel2) parts.wheel2.rotation.z = spin;
    // Стрелки-векторы скоростей
    var arrowP = parts.arrowP || (parts.arrowP = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xf59e0b }));
    drawSpeedArrow(arrowP, platformX, 2.3, v.p, 0xf59e0b);
    var arrowC = parts.arrowC || (parts.arrowC = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x4f46e5 }));
    drawSpeedArrow(arrowC, cartX, 2.75, v.c, 0x4f46e5);
  }

  function drawSpeedArrow(line, x, y, speed, color) {
    if (!line) return;
    var len = clamp(Math.abs(speed) * 0.12, 0.15, 3.2);
    var dir = speed >= 0 ? 1 : -1;
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints([
      new lab.THREE.Vector3(x, y, 0),
      new lab.THREE.Vector3(x + dir * len, y, 0),
      new lab.THREE.Vector3(x + dir * len, y, 0),
      new lab.THREE.Vector3(x + dir * (len - 0.28), y + 0.22, 0),
      new lab.THREE.Vector3(x + dir * len, y, 0),
      new lab.THREE.Vector3(x + dir * (len - 0.28), y - 0.22, 0)
    ]);
    if (line.material) line.material.color.setHex(color);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var v = frameSpeeds();
    setLabel(lab, parts.labelFrame, frameName(), 0, 4.0, 0, 0.32);
    setLabel(lab, parts.labelP, 'Платформа: v = ' + fmt(v.p, 1) + ' м/с', 0, 3.45, 0, 0.27);
    setLabel(lab, parts.labelC, 'Тележка: v = ' + fmt(v.c, 1) + ' м/с', 0, 3.0, 0, 0.27);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var v = frameSpeeds();
    var vMin = Math.min(0, v.p, v.c), vMax = Math.max(0, v.p, v.c);
    var yMin = Math.floor(vMin * CYCLE / 10) * 10;
    var yMax = Math.max(yMin + 10, Math.ceil(vMax * CYCLE / 10) * 10);
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: CYCLE, yMin: yMin, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'x, м',
      yFmt: function (val) { return fmt(val, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    var red = '#ef4444', purple = '#4f46e5';
    curve(ctx, g, 0, CYCLE, function (t) { return v.p * t; }, red, 2.5);
    curve(ctx, g, 0, CYCLE, function (t) { return v.c * t; }, purple, 2.5);
    // Подписи линий у правого края
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = red; ctx.fillText('платформа: ' + fmt(v.p, 1) + ' м/с', g.xOf(CYCLE) - 4, clamp(g.yOf(v.p * CYCLE) - 7, g.padT + 14, g.padT + g.plotH - 4));
    ctx.fillStyle = purple; ctx.fillText('тележка: ' + fmt(v.c, 1) + ' м/с', g.xOf(CYCLE) - 4, clamp(g.yOf(v.c * CYCLE) - 7, g.padT + 30, g.padT + g.plotH - 4));
    formula(ctx, g, 'x = v · t  (' + frameName() + ')', c.accent);
  }

  function init() {
    graph = makeGraph('graphMain', drawGraph);
    buildScene();
    range('vpRange', function (v) { state.vp = v; update(); });
    range('vcRange', function (v) { state.vc = v; update(); });
    chosen('frameSelect', function (v) { state.frame = v; state.t = 0; update(); });
    pause(state);
    solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
