/* Физика 9 — §15 Первый закон Ньютона. Резкая остановка тележки, инерция. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var TMAX = 10, T0 = 3.5, CYCLE = TMAX, state = { F: 10, ftr: 2, running: true, animT: 0 };
  var lab = null, parts = { cart: null, block: null, label: {}, wheel1: null, wheel2: null };
  var graph = null, START_X = -4.6, STOP_X = 0.2;

  function v0() { return state.F; }
  function accel() { return state.ftr; }
  function stopTime() { return v0() / accel(); }
  function slide() { return v0() * v0() / (2 * accel()); }

  function update() {
    var o = $('forceOut'); if (o) o.textContent = fmt(state.F, 0) + ' Н';
    o = $('frictionOut'); if (o) o.textContent = fmt(state.ftr, 1) + ' Н';
    $('f1').textContent = 'v₀ = ' + fmt(state.F, 0) + ' · 1 / 1 = ' + fmt(v0(), 1) + ' м/с';
    $('f2').textContent = 'a = ' + fmt(state.ftr, 1) + ' / 1 = ' + fmt(accel(), 1) + ' м/с²';
    $('f3').textContent = 't = ' + fmt(v0(), 1) + ' / ' + fmt(accel(), 1) + ' = ' + fmt(stopTime(), 2) + ' с';
    $('f4').textContent = 's = ' + fmt(v0(), 1) + '² / (2·' + fmt(accel(), 1) + ') = ' + fmt(slide(), 2) + ' м';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.4, phi: 1.12, target: [0, 1.0, 0], fov: 45 });
    if (!lab) return;
    // Дорожка и упор
    lab.addBox({ width: 10.6, height: 0.08, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.6 });
    lab.addBox({ width: 0.22, height: 0.42, depth: 1.7, color: 0xf59e0b, x: 1.55, y: 0.25, z: 0 });
    lab.addLabel('Упор', { x: 1.55, y: 0.85, z: 0.9, height: 0.22 });
    // Тележка
    parts.cart = lab.addBox({ width: 2.2, height: 0.42, depth: 1.2, color: 0x4f46e5, x: START_X, y: 0.62, z: 0, metalness: 0.2, roughness: 0.45 });
    lab.addBox({ width: 2.3, height: 0.08, depth: 1.3, color: 0x3730a3, x: 0, y: 0.25, z: 0, parent: parts.cart });
    parts.wheel1 = lab.addCylinder({ radius: 0.24, height: 1.28, color: 0x1e293b, x: -0.68, y: -0.3, z: 0, rx: Math.PI / 2, parent: parts.cart });
    parts.wheel2 = lab.addCylinder({ radius: 0.24, height: 1.28, color: 0x1e293b, x: 0.68, y: -0.3, z: 0, rx: Math.PI / 2, parent: parts.cart });
    // Брусок на тележке
    parts.block = lab.addBox({ width: 0.72, height: 0.52, depth: 0.85, color: 0xef4444, x: START_X, y: 1.13, z: 0, metalness: 0.15, roughness: 0.5 });
    lab.addLabel('Брусок', { x: 0, y: 0.46, z: 0, height: 0.22, parent: parts.block });
    lab.addLabel('Тележка', { x: 0, y: -0.36, z: 0.72, height: 0.22, parent: parts.cart });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      if (state.animT >= CYCLE) state.animT = 0;
      P.animTime(state.animT);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var t = state.animT;
    var cartX;
    if (t < T0) cartX = START_X + (STOP_X - START_X) * (t / T0);
    else cartX = STOP_X;
    parts.cart.position.x = cartX;
    var dt = Math.max(0, t - T0);
    var vVis = 0.42 + v0() * 0.022;
    var aVis = 0.28 + state.ftr * 0.055;
    var d = P.clamp(vVis * dt - 0.5 * aVis * dt * dt, 0, 1.0);
    parts.block.position.x = STOP_X + d;
    parts.block.position.y = 1.13 + (d > 0 ? 0.015 * Math.sin(dt * 12) * Math.exp(-dt * 2) : 0);
    if (parts.wheel1) { parts.wheel1.rotation.z = -(cartX - START_X) * 1.8; parts.wheel2.rotation.z = -(cartX - START_X) * 1.8; }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'v₀ = ' + fmt(v0(), 1) + ' м/с; a = ' + fmt(accel(), 1) + ' м/с²; брусок скользит по инерции', 0, 2.55, 0, 0.3);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var v = v0(), a = accel();
    var yMax = Math.max(5, Math.ceil(v * 1.15 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'v, м/с'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    // Тележка: постоянная скорость до упора, затем мгновенная остановка
    P.seg(ctx, g, 0, v, T0, v, '#3b82f6', 2.5);
    P.seg(ctx, g, T0, v, T0, 0, '#3b82f6', 2.5);
    P.seg(ctx, g, T0, 0, TMAX, 0, '#3b82f6', 2.5);
    // Брусок: после упора скорость уменьшается линейно
    var tb = T0 + stopTime();
    var tEnd = Math.min(TMAX, tb);
    P.seg(ctx, g, 0, v, T0, v, '#ef4444', 2.5);
    P.seg(ctx, g, T0, v, tEnd, v - a * (tEnd - T0), '#ef4444', 2.5);
    if (tb < TMAX) P.seg(ctx, g, tb, 0, TMAX, 0, '#ef4444', 2.5);
    // Вертикальная линия удара об упор
    ctx.strokeStyle = c.text; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(g.xOf(T0), g.padT); ctx.lineTo(g.xOf(T0), g.padT + g.plotH); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#3b82f6'; ctx.fillText('тележка: остановка у упора', g.padL + 10, g.padT + 24);
    ctx.fillStyle = '#ef4444'; ctx.fillText('брусок: движение по инерции', g.padL + 10, g.padT + 42);
    P.formula(ctx, g, 'v(t): резкая остановка и инерция', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('forceRange', function (v) { state.F = v; state.animT = 0; update(); });
    P.range('frictionRange', function (v) { state.ftr = v; state.animT = 0; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
