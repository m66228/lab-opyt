/* Физика 9 — §9–10 Средняя скорость и сложение скоростей. */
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
  var state = { v1: 10, v2: 4, t1: 2, t2: 3, mode: 'average', running: true, animT: 0 };
  var lab = null, parts = { carGroup: null, boatGroup: null, car: null, boat: null, arrow1: null, arrow2: null, arrowR: null, label: {} };
  var graphV = null, graphS = null;

  function calc() {
    var s1 = state.v1 * state.t1, s2 = state.v2 * state.t2;
    var s = s1 + s2, t = state.t1 + state.t2;
    return { s1: s1, s2: s2, s: s, t: t, avg: t > 0 ? s / t : 0, along: state.v1 + state.v2, against: state.v1 - state.v2 };
  }

  function update() {
    var c = calc();
    var o = $('v1Out'); if (o) o.textContent = fmt(state.v1, 0) + ' м/с';
    o = $('v2Out'); if (o) o.textContent = fmt(state.v2, 0) + ' м/с';
    o = $('t1Out'); if (o) o.textContent = fmt(state.t1, 1) + ' с';
    o = $('t2Out'); if (o) o.textContent = fmt(state.t2, 1) + ' с';
    if (state.mode === 'average') {
      $('l1').textContent = 'Средняя скорость: vср = (v₁t₁ + v₂t₂)/(t₁ + t₂)';
      $('f1').textContent = '(' + fmt(state.v1, 0) + '·' + fmt(state.t1, 1) + ' + ' + fmt(state.v2, 0) + '·' + fmt(state.t2, 1) + ') / ' + fmt(c.t, 1) + ' = ' + fmt(c.avg, 2) + ' м/с';
      $('l2').textContent = 'Пути на участках: s₁ = v₁t₁, s₂ = v₂t₂';
      $('f2').textContent = 's₁ = ' + fmt(c.s1, 1) + ' м; s₂ = ' + fmt(c.s2, 1) + ' м';
      $('l3').textContent = 'Весь путь и всё время';
      $('f3').textContent = 's = ' + fmt(c.s, 1) + ' м; t = ' + fmt(c.t, 1) + ' с';
      $('l4').textContent = 'Проверка: vср = s / t';
      $('f4').textContent = fmt(c.s, 1) + ' / ' + fmt(c.t, 1) + ' = ' + fmt(c.avg, 2) + ' м/с';
    } else {
      $('l1').textContent = 'Скорости: v₁ — лодка относительно воды, v₂ — течение';
      $('f1').textContent = 'v₁ = ' + fmt(state.v1, 0) + ' м/с; v₂ = ' + fmt(state.v2, 0) + ' м/с';
      $('l2').textContent = 'Скорость по течению: v = v₁ + v₂';
      $('f2').textContent = fmt(state.v1, 0) + ' + ' + fmt(state.v2, 0) + ' = ' + fmt(c.along, 0) + ' м/с';
      $('l3').textContent = 'Скорость против течения: v = v₁ − v₂';
      $('f3').textContent = fmt(state.v1, 0) + ' − ' + fmt(state.v2, 0) + ' = ' + fmt(c.against, 0) + ' м/с';
      $('l4').textContent = 'Модуль скорости по течению';
      $('f4').textContent = '|v| = ' + fmt(Math.abs(c.along), 0) + ' м/с';
    }
    updateScene();
    if (graphV) graphV.redraw();
    if (graphS) graphS.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.4, phi: 1.13, target: [0, 1.3, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    // Группа «автомобиль на двух участках»
    parts.carGroup = new THREE.Group();
    lab.scene.add(parts.carGroup);
    lab.addBox({ width: 10.4, height: 0.08, depth: 1.9, color: 0x94a3b8, x: 0, y: 0.03, z: 0, parent: parts.carGroup, opacity: 0.6 });
    lab.addBox({ width: 0.1, height: 0.1, depth: 1.9, color: 0xf59e0b, x: -0.2, y: 0.08, z: 0, parent: parts.carGroup });
    parts.car = lab.addBox({ width: 1.2, height: 0.42, depth: 0.85, color: 0xef4444, x: -4.3, y: 0.6, z: 0, parent: parts.carGroup, metalness: 0.25, roughness: 0.4 });
    lab.addBox({ width: 0.65, height: 0.34, depth: 0.75, color: 0xb91c1c, x: -0.05, y: 0.34, z: 0, parent: parts.car });
    lab.addCylinder({ radius: 0.22, height: 0.9, color: 0x1e293b, x: -0.35, y: -0.28, z: 0, rx: Math.PI / 2, parent: parts.car });
    lab.addCylinder({ radius: 0.22, height: 0.9, color: 0x1e293b, x: 0.35, y: -0.28, z: 0, rx: Math.PI / 2, parent: parts.car });
    lab.addLabel('Участок 1: v₁, t₁', { x: -2.7, y: 1.65, z: 0, height: 0.25 });
    lab.addLabel('Участок 2: v₂, t₂', { x: 2.7, y: 1.65, z: 0, height: 0.25 });
    // Группа «лодка на реке»
    parts.boatGroup = new THREE.Group();
    lab.scene.add(parts.boatGroup);
    lab.addBox({ width: 10.4, height: 0.08, depth: 3.2, color: 0x38bdf8, x: 0, y: 0.03, z: 0, parent: parts.boatGroup, opacity: 0.55, roughness: 0.25 });
    lab.addBox({ width: 10.4, height: 0.22, depth: 0.35, color: 0x22c55e, x: 0, y: 0.1, z: 1.85, parent: parts.boatGroup });
    lab.addBox({ width: 10.4, height: 0.22, depth: 0.35, color: 0x22c55e, x: 0, y: 0.1, z: -1.85, parent: parts.boatGroup });
    parts.boat = lab.addBox({ width: 0.55, height: 0.95, depth: 1.3, color: 0x1d4ed8, x: -4, y: 0.62, z: 0, parent: parts.boatGroup, roughness: 0.45 });
    lab.addBox({ width: 0.35, height: 0.5, depth: 0.7, color: 0xf8fafc, x: 0, y: 0.45, z: 0, parent: parts.boat });
    parts.arrow1 = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x10b981, parent: parts.boatGroup });
    parts.arrow2 = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x3b82f6, parent: parts.boatGroup });
    parts.arrowR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xf59e0b, parent: parts.boatGroup });
    lab.addLabel('v₁ — лодка', { x: -3.4, y: 2.25, z: 0.8, height: 0.23 });
    lab.addLabel('v₂ — течение', { x: -3.4, y: 2.25, z: 1.45, height: 0.23 });
    lab.addLabel('v = v₁ + v₂', { x: -3.4, y: 2.25, z: -1.5, height: 0.23 });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      var tau = state.mode === 'average' ? state.animT % (state.t1 + state.t2) : state.animT % 6;
      animTime(tau);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var c = calc(), T = state.t1 + state.t2;
    if (state.mode === 'average') {
      var tau = state.animT % T;
      var dist;
      if (tau <= state.t1) dist = state.v1 * tau;
      else dist = c.s1 + state.v2 * (tau - state.t1);
      var frac = c.s > 0 ? clamp(dist / c.s, 0, 1) : 0;
      parts.car.position.x = -4.3 + 8.6 * frac;
    } else {
      var rate = 0.07 + (state.v1 + state.v2) * 0.011;
      var f = (state.animT * rate) % 1;
      parts.boat.position.x = -4 + 8 * f;
      // Векторная диаграмма: v₁, v₂ и равнодействующая
      var x0 = -4.2, a1 = state.v1 * 0.06, a2 = state.v2 * 0.06;
      setArrow(parts.arrow1, x0, x0 + Math.max(0.08, a1), 2.85, 0);
      setArrow(parts.arrow2, x0, x0 + Math.max(0.08, a2), 2.45, 0);
      setArrow(parts.arrowR, x0, x0 + Math.max(0.08, a1 + a2), 2.05, 0);
    }
  }

  function setArrow(line, x0, x1, y, z) {
    if (!line) return;
    var dir = x1 >= x0 ? 1 : -1;
    var len = Math.abs(x1 - x0);
    var pts = [
      new lab.THREE.Vector3(x0, y, z), new lab.THREE.Vector3(x1, y, z),
      new lab.THREE.Vector3(x1, y, z), new lab.THREE.Vector3(x1 - dir * Math.min(0.25, len), y + 0.12, z),
      new lab.THREE.Vector3(x1, y, z), new lab.THREE.Vector3(x1 - dir * Math.min(0.25, len), y - 0.12, z)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var c = calc();
    var isAvg = state.mode === 'average';
    parts.carGroup.visible = isAvg;
    parts.boatGroup.visible = !isAvg;
    if (isAvg) {
      setLabel(lab, parts.label, 'v₁ = ' + fmt(state.v1, 0) + ' м/с; v₂ = ' + fmt(state.v2, 0) + ' м/с; vср = ' + fmt(c.avg, 2) + ' м/с', 0, 3.55, 0, 0.3);
    } else {
      setLabel(lab, parts.label, 'v₁ = ' + fmt(state.v1, 0) + ' м/с; v₂ = ' + fmt(state.v2, 0) + ' м/с; по течению v = ' + fmt(c.along, 0) + ' м/с', 0, 3.55, 0, 0.3);
    }
    animate();
  }

  function drawV(ctx, w, h, c) {
    var T = state.t1 + state.t2;
    var yMax = Math.max(5, Math.ceil(Math.max(state.v1, state.v2) * 1.25 / 5) * 5);
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: T, xStep: T / Math.max(2, Math.ceil(T / 2)), yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'v, м/с',
      xFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(state.v1));
    ctx.lineTo(g.xOf(state.t1), g.yOf(state.v1));
    ctx.lineTo(g.xOf(state.t1), g.yOf(state.v2));
    ctx.lineTo(g.xOf(T), g.yOf(state.v2));
    ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.strokeStyle = '#ef4444';
    ctx.beginPath(); ctx.moveTo(g.xOf(state.t1), g.padT); ctx.lineTo(g.xOf(state.t1), g.padT + g.plotH); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = c.accent; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText('v₁ = ' + fmt(state.v1, 0), g.xOf(0) + 6, g.yOf(state.v1) - 5);
    ctx.fillText('v₂ = ' + fmt(state.v2, 0), g.xOf(state.t1) + 6, g.yOf(state.v2) - 5);
    formula(ctx, g, 'v(t): два участка', c.accent);
  }

  function drawS(ctx, w, h, c) {
    var cc = calc(), T = cc.t;
    var yMax = Math.max(10, Math.ceil(cc.s * 1.15 / 10) * 10);
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: T, xStep: T / Math.max(2, Math.ceil(T / 2)), yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 's, м',
      xFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(state.t1), g.yOf(cc.s1));
    ctx.lineTo(g.xOf(T), g.yOf(cc.s));
    ctx.stroke();
    point(ctx, g, g.xOf(T), g.yOf(cc.s), 's = ' + fmt(cc.s, 1) + ' м', '#10b981');
    formula(ctx, g, 's(t): наклон = скорость участка', '#10b981');
  }

  function init() {
    graphV = makeGraph('graphV', drawV);
    graphS = makeGraph('graphS', drawS);
    buildScene();
    range('v1Range', function (v) { state.v1 = v; update(); });
    range('v2Range', function (v) { state.v2 = v; update(); });
    range('t1Range', function (v) { state.t1 = v; state.animT = 0; update(); });
    range('t2Range', function (v) { state.t2 = v; state.animT = 0; update(); });
    chosen('modeSelect', function (v) { state.mode = v; state.animT = 0; update(); });
    pause(state);
    solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
